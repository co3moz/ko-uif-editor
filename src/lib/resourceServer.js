const fs = require('fs');
const path = require('path');
const { dxtToPngBuffer } = require('ko-dxt-to-png');

const MAX_CACHE_ENTRIES = 250;
const MAX_CACHE_BYTES = 128 * 1024 * 1024; // 128 MB

function sanitizeRelativeSegments(rawPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch (err) {
    return null;
  }

  if (decoded.indexOf('\0') !== -1) {
    return null;
  }

  const normalized = decoded.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!normalized) {
    return null;
  }

  const segments = normalized.split('/').filter(Boolean);
  if (!segments.length) {
    return null;
  }

  for (const seg of segments) {
    if (seg === '.' || seg === '..') {
      return null;
    }
  }

  return segments;
}

async function resolveFileCaseInsensitive(rootDir, segments) {
  const directPath = path.resolve(rootDir, ...segments);
  if (!directPath.startsWith(rootDir + path.sep)) {
    return null;
  }

  try {
    const stat = await fs.promises.stat(directPath);
    if (stat.isFile()) {
      return { fullPath: directPath, stat };
    }
  } catch (err) {
    // Fall back to case-insensitive segment lookup (e.g. Linux/macOS)
  }

  let current = rootDir;
  for (let i = 0; i < segments.length; i++) {
    const targetLower = segments[i].toLowerCase();
    let entries;
    try {
      entries = await fs.promises.readdir(current);
    } catch (err) {
      return null;
    }

    const match = entries.find((entry) => entry.toLowerCase() === targetLower);
    if (!match) {
      return null;
    }

    current = path.join(current, match);
  }

  if (!current.startsWith(rootDir + path.sep)) {
    return null;
  }

  try {
    const stat = await fs.promises.stat(current);
    if (stat.isFile()) {
      return { fullPath: current, stat };
    }
  } catch (err) {
    return null;
  }

  return null;
}

function createResourceMiddleware(resourceDir, options) {
  const opts = options || {};
  const resolvedRoot = path.resolve(resourceDir);
  const resolvedHdRoot = opts.hdDir ? path.resolve(opts.hdDir) : null;
  const pngCache = new Map();
  const inFlight = new Map();
  let cacheBytes = 0;

  function cacheGet(key) {
    if (!pngCache.has(key)) return null;
    const buf = pngCache.get(key);
    pngCache.delete(key);
    pngCache.set(key, buf);
    return buf;
  }

  function cacheSet(key, buf) {
    if (buf.length > MAX_CACHE_BYTES) return;
    if (pngCache.has(key)) {
      cacheBytes -= pngCache.get(key).length;
      pngCache.delete(key);
    }
    pngCache.set(key, buf);
    cacheBytes += buf.length;

    while (pngCache.size > MAX_CACHE_ENTRIES || cacheBytes > MAX_CACHE_BYTES) {
      const oldestKey = pngCache.keys().next().value;
      const oldestBuf = pngCache.get(oldestKey);
      pngCache.delete(oldestKey);
      cacheBytes -= oldestBuf.length;
    }
  }

  async function convertDxtToPngBuffer(dxtPath, stat) {
    if (stat.size < 4) {
      throw new Error('DXT file is too small: ' + dxtPath);
    }

    const cacheKey = `${dxtPath}:${stat.mtimeMs}:${stat.size}`;
    const cached = cacheGet(cacheKey);
    if (cached) {
      return cached;
    }

    if (inFlight.has(cacheKey)) {
      return inFlight.get(cacheKey);
    }

    const promise = (async () => {
      const { buffer: pngBuf } = await dxtToPngBuffer(dxtPath);
      cacheSet(cacheKey, pngBuf);
      return pngBuf;
    })();

    inFlight.set(cacheKey, promise);
    try {
      return await promise;
    } finally {
      inFlight.delete(cacheKey);
    }
  }

  async function resolveResourceInDir(rootDir, segments) {
    const exact = await resolveFileCaseInsensitive(rootDir, segments);
    if (exact) {
      return { kind: 'file', fullPath: exact.fullPath, stat: exact.stat };
    }

    const last = segments[segments.length - 1];
    if (/\.png$/i.test(last)) {
      const dxtSegments = segments.slice(0, -1).concat(last.replace(/\.png$/i, '.dxt'));
      const dxtMatch = await resolveFileCaseInsensitive(rootDir, dxtSegments);
      if (dxtMatch) {
        return { kind: 'dxt', fullPath: dxtMatch.fullPath, stat: dxtMatch.stat };
      }
    }

    return null;
  }

  return async function resourceMiddleware(req, res, next) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return next();
    }

    const segments = sanitizeRelativeSegments(req.path);
    if (!segments) {
      return next();
    }

    const wantHd = !!(
      resolvedHdRoot &&
      (req.query.hd === '1' || req.query.hd === 'true')
    );

    try {
      let resolved = null;
      let source = 'original';

      if (wantHd) {
        resolved = await resolveResourceInDir(resolvedHdRoot, segments);
        if (resolved) {
          source = 'hd';
        }
      }

      if (!resolved) {
        resolved = await resolveResourceInDir(resolvedRoot, segments);
      }

      if (!resolved) {
        return next();
      }

      res.setHeader('X-Texture-Source', source);

      if (resolved.kind === 'file') {
        return res.sendFile(resolved.fullPath, { maxAge: '1h' });
      }

      const pngBuf = await convertDxtToPngBuffer(resolved.fullPath, resolved.stat);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      if (req.method === 'HEAD') {
        res.setHeader('Content-Length', pngBuf.length);
        return res.status(200).end();
      }
      return res.send(pngBuf);
    } catch (err) {
      console.error('resource serve error (%s): %s', req.path, err.message);
      return res.status(500).send({ err: err.message });
    }
  };
}

module.exports = {
  createResourceMiddleware,
  resolveFileCaseInsensitive,
  sanitizeRelativeSegments
};
