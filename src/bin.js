#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const pkg = require('../package.json');
const { createApp } = require('./app');
const { scanUifFiles } = require('./lib/uifScanner');

function printHelp() {
  console.log(`
${pkg.name} v${pkg.version}
Read-only Knight Online UIF viewer & API server with on-the-fly DXT -> PNG conversion.

Usage:
  npx ${pkg.name} [dir] [options]

Options:
  -d, --dir <path>      Knight Online client directory (default: current directory)
  --hd <path>           Optional HD textures directory (searched first when HD flag is enabled)
  -p, --port <port>     Port to listen on (default: $PORT or 3000)
  -H, --host <host>     Host to bind (default: 0.0.0.0)
  -g, --glob <pattern>  Glob pattern for UIF files (default: **/*.uif)
  --no-open             Do not open the browser automatically
  -v, --version         Show version
  -h, --help            Show help

Examples:
  npx ${pkg.name}
  npx ${pkg.name} "C:\\NTTGame\\KnightOnlineEn" -p 8080
  npx ${pkg.name} --hd "C:\\projects\\knight\\ko-rust\\clients\\output_dxt"
  npx ${pkg.name} --glob "{ui,ui_us}/**/*.uif"
`.trim());
}

function parseArgs(argv) {
  const opts = {
    dir: process.cwd(),
    hd: process.env.HD_DIR ? path.resolve(process.env.HD_DIR) : null,
    port: Number(process.env.PORT) || 3000,
    host: process.env.HOST || '0.0.0.0',
    glob: '**/*.uif',
    open: true,
    help: false,
    version: false
  };

  let positionalDirSet = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '-v' || arg === '--version') {
      opts.version = true;
    } else if (arg === '-d' || arg === '--dir') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for ' + arg);
      opts.dir = path.resolve(val);
    } else if (arg === '--hd') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for ' + arg);
      opts.hd = path.resolve(val);
    } else if (arg === '-p' || arg === '--port') {
      const val = argv[++i];
      const port = Number(val);
      if (!val || !Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('Invalid port: ' + val);
      }
      opts.port = port;
    } else if (arg === '-H' || arg === '--host') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for ' + arg);
      opts.host = val;
    } else if (arg === '-g' || arg === '--glob') {
      const val = argv[++i];
      if (!val) throw new Error('Missing value for ' + arg);
      opts.glob = val;
    } else if (arg === '--no-open') {
      opts.open = false;
    } else if (arg.startsWith('-')) {
      throw new Error('Unknown option: ' + arg);
    } else if (!positionalDirSet) {
      opts.dir = path.resolve(arg);
      positionalDirSet = true;
    } else {
      throw new Error('Unexpected argument: ' + arg);
    }
  }

  return opts;
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error('Error:', err.message);
    console.error('Run with --help for usage.');
    process.exit(1);
  }

  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  if (opts.version) {
    console.log(pkg.version);
    process.exit(0);
  }

  let stat;
  try {
    stat = await fs.promises.stat(opts.dir);
  } catch (err) {
    console.error('Error: Directory does not exist:', opts.dir);
    process.exit(1);
  }

  if (!stat.isDirectory()) {
    console.error('Error: Target path is not a directory:', opts.dir);
    process.exit(1);
  }

  if (opts.hd) {
    let hdStat;
    try {
      hdStat = await fs.promises.stat(opts.hd);
    } catch (err) {
      console.error('Error: HD directory does not exist:', opts.hd);
      process.exit(1);
    }
    if (!hdStat.isDirectory()) {
      console.error('Error: HD path is not a directory:', opts.hd);
      process.exit(1);
    }
  }

  const files = await scanUifFiles(opts.dir, opts.glob);
  const app = createApp({
    resourceDir: opts.dir,
    hdDir: opts.hd,
    uifGlob: opts.glob,
    readonly: true
  });

  const server = app.listen(opts.port, opts.host, () => {
    const displayHost = opts.host === '0.0.0.0' ? 'localhost' : opts.host;
    const url = `http://${displayHost}:${opts.port}`;
    console.log(`${pkg.name} v${pkg.version} (readonly mode)`);
    console.log(`URL:       ${url}`);
    console.log(`Directory: ${opts.dir}`);
    if (opts.hd) {
      console.log(`HD dir:    ${opts.hd}`);
    }
    console.log(`UIF glob:  ${opts.glob} (${files.length} files found)`);
    console.log('Textures:  on-the-fly DXT -> PNG (no files written to client directory)');

    if (opts.open) {
      import('open')
        .then((mod) => {
          const open = mod.default || mod;
          return open(url);
        })
        .catch((err) => {
          console.warn('Could not open browser automatically:', err.message);
        });
    }
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Error: Port ${opts.port} is already in use. Try: npx ${pkg.name} -p ${opts.port + 1}`);
    } else if (err.code === 'EACCES') {
      console.error(`Error: Permission denied to bind port ${opts.port}. Try a higher port like -p 3000`);
    } else {
      console.error('Server error:', err.message);
    }
    process.exit(1);
  });
}

main();
