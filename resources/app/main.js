/**
 * THE POCKET INFO - SALES OS (desktop shell)
 *
 * Electron main process. Boots the bundled Next.js standalone CRM server
 * with Electron's embedded Node runtime (ELECTRON_RUN_AS_NODE) and shows it
 * in a native desktop window. All CRM data lives in one SQLite file under
 * %APPDATA%\PocketInfoSalesOS\custom.db (seeded with demo data on first run).
 */
const { app, BrowserWindow, dialog, shell, Menu } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const net = require('net');
const http = require('http');

const APP_DIR_NAME = 'PocketInfoSalesOS';
const FALLBACK_PORTS = [49510, 53421, 58121, 60210, 62871];

let serverProc = null;
let mainWindow = null;
let serverPort = 0;

/* ---------- helpers ---------- */

function dataDir() {
  return path.join(app.getPath('appData'), APP_DIR_NAME);
}

function databasePath() {
  return path.join(dataDir(), 'custom.db');
}

function ensureDatabase() {
  const dir = dataDir();
  fs.mkdirSync(dir, { recursive: true });
  const dbPath = databasePath();
  const pendingRestore = `${dbPath}.restore`;
  if (fs.existsSync(pendingRestore)) {
    try {
      fs.copyFileSync(pendingRestore, dbPath);
      fs.unlinkSync(pendingRestore);
    } catch (err) {
      dialog.showErrorBox(
        'Sales OS - restore problem',
        'Could not apply pending database restore:\n' + String(err)
      );
    }
  }
  if (!fs.existsSync(dbPath)) {
    const demo = path.join(__dirname, 'server', 'db', 'custom.db');
    try {
      fs.copyFileSync(demo, dbPath);
    } catch (err) {
      dialog.showErrorBox(
        'Sales OS - first run problem',
        'Could not create the demo database:\n' + String(err)
      );
    }
  }
  return dbPath;
}

function pickPort() {
  return new Promise((resolve) => {
    const tryPort = (candidates) => {
      if (!candidates.length) return resolve(FALLBACK_PORTS[0]);
      const candidate = candidates[0];
      const srv = net.createServer();
      srv.once('error', () => tryPort(candidates.slice(1)));
      srv.once('listening', () => srv.close(() => resolve(candidate)));
      srv.listen(candidate, '127.0.0.1');
    };
    tryPort(FALLBACK_PORTS);
  });
}

function serverLogStream() {
  const logPath = path.join(dataDir(), 'server.log');
  try {
    return fs.openSync(logPath, 'w');
  } catch {
    return 'ignore';
  }
}

function startServer(dbPath, port) {
  const serverDir = path.join(__dirname, 'server');
  const logFd = serverLogStream();
  serverProc = spawn(process.execPath, ['server.js'], {
    cwd: serverDir,
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: '1',
      NODE_ENV: 'production',
      ELECTRON_NO_ATTACH_CONSOLE: '1',
      PORT: String(port),
      HOSTNAME: '127.0.0.1',
      DATABASE_URL: 'file:' + dbPath.split(path.sep).join('/'),
      // Deterministic query engine location (this app ships the Windows engine
      // inside node_modules/.prisma/client).
      PRISMA_QUERY_ENGINE_LIBRARY: path.join(
        serverDir,
        'node_modules',
        '.prisma',
        'client',
        'query_engine-windows.dll.node'
      ),
    },
    stdio: ['ignore', logFd, logFd],
    windowsHide: true,
  });
  serverProc.on('exit', () => {
    serverProc = null;
  });
}

function waitForServer(port, retries = 240) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const attempt = () => {
      attempts += 1;
      if (attempts > retries) {
        reject(new Error('timeout waiting for local server'));
        return;
      }
      const req = http.get(
        { host: '127.0.0.1', port, path: '/api/settings', timeout: 1500 },
        (res) => {
          res.resume();
          resolve();
        }
      );
      req.on('error', () => setTimeout(attempt, 250));
      req.on('timeout', () => {
        req.destroy();
        setTimeout(attempt, 250);
      });
    };
    attempt();
  });
}

/* ---------- window ---------- */

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1480,
    height: 920,
    minWidth: 1080,
    minHeight: 680,
    title: 'Sales OS - The Pocket Info',
    backgroundColor: '#fafafa',
    icon: path.join(__dirname, 'icon.ico'),
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  Menu.setApplicationMenu(null);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const inside = `http://127.0.0.1:${serverPort}`;
    if (!url.startsWith(inside)) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  mainWindow.loadURL(`http://127.0.0.1:${serverPort}/`);
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function stopServer() {
  if (serverProc) {
    try {
      serverProc.kill();
    } catch {
      /* already gone */
    }
    serverProc = null;
  }
}

/* ---------- lifecycle ---------- */

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    const dbPath = ensureDatabase();
    serverPort = await pickPort();
    startServer(dbPath, serverPort);
    try {
      await waitForServer(serverPort);
    } catch (err) {
      dialog.showErrorBox(
        'Sales OS could not start',
        'The local CRM server did not respond.\n\nDetails: ' +
          String(err) +
          '\n\nA log file is available at: ' +
          path.join(dataDir(), 'server.log')
      );
      app.exit(1);
      return;
    }
    createWindow();
  });

  app.on('window-all-closed', () => {
    app.quit();
  });

  app.on('before-quit', () => {
    stopServer();
  });

  app.on('quit', () => {
    stopServer();
  });
}
