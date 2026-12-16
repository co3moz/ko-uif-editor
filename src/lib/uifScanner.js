const fs = require('fs');
const path = require('path');

const IGNORED_DIRS = new Set(['.git', 'node_modules']);

function globToRegExp(pattern) {
  const normalized = String(pattern || '**/*.uif')
    .replace(/\\/g, '/')
    .replace(/^\.\//, '');

  let re = '^';
  let i = 0;

  while (i < normalized.length) {
    const ch = normalized[i];

    if (ch === '*') {
      if (normalized[i + 1] === '*') {
        if (normalized[i + 2] === '/') {
          re += '(?:.*/)?';
          i += 3;
        } else {
          re += '.*';
          i += 2;
        }
      } else {
        re += '[^/]*';
        i += 1;
      }
    } else if (ch === '?') {
      re += '[^/]';
      i += 1;
    } else if (ch === '{') {
      const end = normalized.indexOf('}', i + 1);
      if (end !== -1) {
        const parts = normalized
          .slice(i + 1, end)
          .split(',')
          .map((part) => part.replace(/[.+^$|()[\]\\]/g, '\\$&'));
        re += '(?:' + parts.join('|') + ')';
        i = end + 1;
      } else {
        re += '\\{';
        i += 1;
      }
    } else if (/[.+^$|()[\]\\]/.test(ch)) {
      re += '\\' + ch;
      i += 1;
    } else {
      re += ch;
      i += 1;
    }
  }

  re += '$';
  return new RegExp(re, 'i');
}

async function scanUifFiles(rootDir, pattern = '**/*.uif') {
  const resolvedRoot = path.resolve(rootDir);
  let rootStat;
  try {
    rootStat = await fs.promises.stat(resolvedRoot);
  } catch (err) {
    if (err.code === 'ENOENT' || err.code === 'ENOTDIR') {
      return [];
    }
    throw err;
  }

  if (!rootStat.isDirectory()) {
    return [];
  }

  const matcher = globToRegExp(pattern);
  const results = [];

  async function walk(currentDir, relPrefix) {
    let entries;
    try {
      entries = await fs.promises.readdir(currentDir, { withFileTypes: true });
    } catch (err) {
      return;
    }

    for (const entry of entries) {
      const name = entry.name;
      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(name.toLowerCase())) continue;
        const nextPrefix = relPrefix ? relPrefix + '/' + name : name;
        await walk(path.join(currentDir, name), nextPrefix);
      } else if (entry.isFile()) {
        const relPath = relPrefix ? relPrefix + '/' + name : name;
        if (relPath.toLowerCase().endsWith('.uif') && matcher.test(relPath)) {
          results.push(relPath);
        }
      }
    }
  }

  await walk(resolvedRoot, '');

  results.sort((a, b) => {
    const pa = a.split('/');
    const pb = b.split('/');
    const len = Math.min(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
      const cmp = pa[i].localeCompare(pb[i], undefined, { numeric: true, sensitivity: 'base' });
      if (cmp !== 0) return cmp;
    }
    return pa.length - pb.length;
  });

  return results;
}

module.exports = {
  globToRegExp,
  scanUifFiles
};
