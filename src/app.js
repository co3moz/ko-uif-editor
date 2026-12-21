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

function createApp(options) {
  const opts = options || {};
  const resourceDir = path.resolve(
    opts.resourceDir || path.resolve(__dirname, '../resource')
  );
  const hdDir = opts.hdDir ? path.resolve(opts.hdDir) : null;
  const uifGlob = opts.uifGlob || '**/*.uif';
  const readonly = !!opts.readonly;

  const app = express();
  app.set('x-powered-by', false);
  app.set('etag', false);

  app.use(express.static(path.resolve(__dirname, './public'), { etag: false }));
  app.use('/resource', createResourceMiddleware(resourceDir, { hdDir }));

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
      const files = await scanUifFiles(resourceDir, uifGlob);
      res.send({
        available: files.length > 0,
        readonly,
        hdAvailable: !!hdDir,
        files
      });
    } catch (err) {
      res.status(500).send({
        available: false,
        hdAvailable: !!hdDir,
        err: err.message
      });
    }
  });

  async function handleUifJsonRequest(rawFile, req, res) {
    const segments = sanitizeRelativeSegments(rawFile || '');
    if (!segments || !segments[segments.length - 1].toLowerCase().endsWith('.uif')) {
      res.status(400);
      return res.send({ err: 'invalid file name' });
    }

    try {
      let match = await resolveFileCaseInsensitive(resourceDir, segments);
      if (!match && segments.length === 1) {
        match = await resolveFileCaseInsensitive(resourceDir, ['uif', segments[0]]);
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
      console.log('uif-json request (%s, %s). took: %sms size: %d', segments.join('/'), encoding, time, buffer.length);
      res.send(json);
    } catch (err) {
      res.status(400);
      res.send({ err: err.message });
    }
  }

  app.get('/uif-json', (req, res) => {
    handleUifJsonRequest(req.query.file, req, res);
  });

  app.get('/uif-json/:name', (req, res) => {
    handleUifJsonRequest(req.params.name, req, res);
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

module.exports = { createApp };
