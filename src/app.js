const express = require('express');
const fs = require('fs');
const multer = require('multer');
const path = require('path');
const bodyParser = require('body-parser');
const compression = require('compression');
const uif2json = require('./lib/uif2json');
const json2uif = require('./lib/json2uif');
const { scanUifFiles } = require('./lib/uifScanner');
const {
  createResourceMiddleware,
  resolveFileCaseInsensitive,
  sanitizeRelativeSegments
} = require('./lib/resourceServer');

function buildClientLabels(rawClients) {
  const items = rawClients.map((entry, index) => {
    if (typeof entry === 'string') {
      const dir = path.resolve(entry);
      return { id: index, dir, label: path.basename(dir) || `client-${index + 1}` };
    }
    const dir = path.resolve(entry.dir);
    const label = entry.label || path.basename(dir) || `client-${index + 1}`;
    return { id: index, dir, label };
  });

  const labelCounts = new Map();
  for (const item of items) {
    const key = item.label.toLowerCase();
    labelCounts.set(key, (labelCounts.get(key) || 0) + 1);
  }

  for (const item of items) {
    if (labelCounts.get(item.label.toLowerCase()) > 1) {
      const parentName = path.basename(path.dirname(item.dir));
      item.label = parentName
        ? `${parentName}/${item.label}`
        : `${item.label} #${item.id + 1}`;
    }
  }

  // Final disambiguation if parent/base also collided
  const seen = new Map();
  for (const item of items) {
    const key = item.label.toLowerCase();
    const count = (seen.get(key) || 0) + 1;
    seen.set(key, count);
    if (count > 1) {
      item.label = `${item.label} #${count}`;
    }
  }

  return items;
}

function createApp(options) {
  const opts = options || {};
  const rawClients =
    Array.isArray(opts.clients) && opts.clients.length > 0
      ? opts.clients
      : [opts.resourceDir || path.resolve(__dirname, '../resource')];
  const clients = buildClientLabels(rawClients);
  const primaryDir = clients[0].dir;
  const hdDir = opts.hdDir ? path.resolve(opts.hdDir) : null;
  const uifGlob = opts.uifGlob || '**/*.uif';
  const readonly = !!opts.readonly;

  const app = express();
  app.set('x-powered-by', false);
  app.set('etag', false);

  app.use(express.static(path.resolve(__dirname, './public'), { etag: false }));

  const clientMiddlewares = clients.map((client) =>
    createResourceMiddleware(client.dir, { hdDir })
  );
  for (let i = 0; i < clients.length; i++) {
    app.use('/client/' + i + '/resource', clientMiddlewares[i]);
  }
  app.use('/resource', clientMiddlewares[0]);

  const uifUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 256 * 1024,
      files: 1,
      fields: 1,
      fieldSize: 256 * 1024
    }
  }).single('uif');
  const jsonUpload = bodyParser.json({ limit: '1mb' });

  app.use(compression({}));

  app.post('/uif2json', (req, res) => {
    uifUpload(req, res, err => {
      if (err) {
        res.status(400);

        return res.send({
          err: err.message
        });
      }

      try {
        if (!req.file || !req.file.buffer) {
          throw new Error('no file');
        }

        let encoding = req.query.encoding === 'euc-kr' ? 'euc-kr' : 'ascii';
        let begin = process.hrtime();
        let json = uif2json(req.file.buffer, { encoding });
        let time = process.hrtime(begin).reduce((n, x, i) => i == 0 ? x * 1000 : n + x / 1e6, 0);
        console.log('uif2json request (%s). took: %sms size: %d', encoding, time, req.file.buffer.length);
        res.send(json);
      } catch (err) {
        res.status(400);
        res.send({
          err: err.message
        });
      }
    });
  });

  app.post('/json2uif', jsonUpload, (req, res) => {
    try {
      if (!req.body) {
        throw new Error('no json');
      }

      let encoding = req.query.encoding === 'euc-kr' ? 'euc-kr' : 'ascii';
      let begin = process.hrtime();
      let data = json2uif(req.body, { encoding });
      let time = process.hrtime(begin).reduce((n, x, i) => i == 0 ? x * 1000 : n + x / 1e6, 0);
      console.log('json2uif request (%s). took: %sms size: %s', encoding, time, data.length);
      res.send(data);
    } catch (err) {
      res.status(400);
      res.send({
        err: err.message
      });
    }
  });

  app.get('/uif-list', async (req, res) => {
    try {
      const clientLists = await Promise.all(
        clients.map(async (client) => ({
          id: client.id,
          label: client.label,
          dir: client.dir,
          files: await scanUifFiles(client.dir, uifGlob)
        }))
      );
      const primaryFiles = clientLists[0] ? clientLists[0].files : [];
      const anyAvailable = clientLists.some((c) => c.files.length > 0);

      res.send({
        available: anyAvailable,
        readonly,
        hdAvailable: !!hdDir,
        files: primaryFiles,
        clients: clientLists
      });
    } catch (err) {
      res.status(500).send({
        available: false,
        hdAvailable: !!hdDir,
        err: err.message
      });
    }
  });

  async function handleUifJsonRequest(rawFile, clientIdxRaw, req, res) {
    let clientIdx = 0;
    if (clientIdxRaw !== undefined && clientIdxRaw !== '') {
      const parsedIdx = Number(clientIdxRaw);
      if (!Number.isInteger(parsedIdx) || parsedIdx < 0 || parsedIdx >= clients.length) {
        res.status(400);
        return res.send({ err: 'invalid client index' });
      }
      clientIdx = parsedIdx;
    }

    const targetDir = clients[clientIdx].dir;
    const segments = sanitizeRelativeSegments(rawFile || '');
    if (!segments || !segments[segments.length - 1].toLowerCase().endsWith('.uif')) {
      res.status(400);
      return res.send({ err: 'invalid file name' });
    }

    try {
      let match = await resolveFileCaseInsensitive(targetDir, segments);
      if (!match && segments.length === 1) {
        match = await resolveFileCaseInsensitive(targetDir, ['uif', segments[0]]);
      }

      if (!match) {
        res.status(404);
        return res.send({ err: 'file not found' });
      }

      const buffer = await fs.promises.readFile(match.fullPath);
      const encoding = req.query.encoding === 'euc-kr' ? 'euc-kr' : 'ascii';
      const begin = process.hrtime();
      const json = uif2json(buffer, { encoding });
      const time = process.hrtime(begin).reduce((n, x, i) => i == 0 ? x * 1000 : n + x / 1e6, 0);
      console.log(
        'uif-json request (client=%d, %s, %s). took: %sms size: %d',
        clientIdx,
        segments.join('/'),
        encoding,
        time,
        buffer.length
      );
      res.send(json);
    } catch (err) {
      res.status(400);
      res.send({ err: err.message });
    }
  }

  app.get('/uif-json', (req, res) => {
    handleUifJsonRequest(req.query.file, req.query.client, req, res);
  });

  app.get('/uif-json/:name', (req, res) => {
    handleUifJsonRequest(req.params.name, req.query.client, req, res);
  });

  app.get('/client/:clientId/uif-json', (req, res) => {
    handleUifJsonRequest(req.query.file, req.params.clientId, req, res);
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 80;
  const host = process.env.HOST || '0.0.0.0';
  const app = createApp();
  app.listen(port, host, () => {
    console.log('server started!');
  });
}

module.exports = { createApp, buildClientLabels };
