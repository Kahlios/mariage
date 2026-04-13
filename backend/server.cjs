const http = require('http');
const next = require('next');
const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, 'debug.log');

function logToFile(...args) {
  const line =
    `[${new Date().toISOString()}] ` +
    args.map((arg) => {
      if (arg instanceof Error) {
        return `${arg.stack || arg.message}`;
      }
      if (typeof arg === 'object') {
        try {
          return JSON.stringify(arg);
        } catch {
          return String(arg);
        }
      }
      return String(arg);
    }).join(' ') +
    '\n';

  fs.appendFileSync(LOG_FILE, line, 'utf8');
  console.log(line.trim());
}

logToFile('BOOT 1: server.cjs loaded');
logToFile('PORT =', process.env.PORT);
logToFile('NODE_ENV =', process.env.NODE_ENV);
logToFile('DATABASE_URI exists =', !!process.env.DATABASE_URI);
logToFile('PAYLOAD_SECRET exists =', !!process.env.PAYLOAD_SECRET);

process.on('uncaughtException', (err) => {
  logToFile('❌ uncaughtException:', err);
});

process.on('unhandledRejection', (reason) => {
  logToFile('❌ unhandledRejection:', reason);
});

const port = Number(process.env.PORT || 3000);
const host = '0.0.0.0';

const app = next({ dev: false });
const handle = app.getRequestHandler();

logToFile('BOOT 2: next app instance created');

app.prepare()
  .then(() => {
    logToFile('BOOT 3: app.prepare resolved');

    const server = http.createServer(async (req, res) => {
      logToFile(`REQ START ${req.method} ${req.url}`);

      try {
        await handle(req, res);
        logToFile(`REQ END ${req.method} ${req.url} status=${res.statusCode}`);
      } catch (err) {
        logToFile(`❌ HANDLE ERROR ${req.method} ${req.url}:`, err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end('Server error');
        }
      }
    });

    server.on('error', (err) => {
      logToFile('❌ HTTP SERVER ERROR:', err);
    });

    logToFile('BOOT 4: before listen');

    server.listen(port, host, () => {
      logToFile(`BOOT 5: listening on ${host}:${port}`);
    });
  })
  .catch((err) => {
    logToFile('❌ app.prepare failed:', err);
    process.exit(1);
  });