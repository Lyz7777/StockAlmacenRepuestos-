const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const net = require('net');
const { spawn } = require('child_process');

let backendProcess = null;
let mainWindow = null;
let backupTimer = null;
let lastBackupAt = null;

const isDev = !app.isPackaged;
const rootDir = isDev ? path.join(__dirname, '..') : process.resourcesPath;
const configPath = isDev
  ? path.join(__dirname, 'config.json')
  : path.join(app.getPath('userData'), 'config.json');

function loadConfig() {
  const defaults = {
    backupPath: path.join(app.getPath('documents'), 'AlmacenBackups'),
    backupIntervalHours: 24,
    connectivityHost: '8.8.8.8'
  };

  try {
    if (!fs.existsSync(configPath)) {
      fs.writeFileSync(configPath, JSON.stringify(defaults, null, 2), 'utf8');
      return defaults;
    }

    return { ...defaults, ...JSON.parse(fs.readFileSync(configPath, 'utf8')) };
  } catch {
    return defaults;
  }
}

function getBackendJarPath() {
  if (isDev) {
    return path.join(rootDir, 'backend', 'target', 'inventario-motos-1.0.0.jar');
  }
  return path.join(process.resourcesPath, 'backend', 'inventario-motos.jar');
}

function startBackend() {
  const jarPath = getBackendJarPath();

  if (!fs.existsSync(jarPath)) {
    throw new Error(`No se encontro backend jar en: ${jarPath}`);
  }

  backendProcess = spawn('java', ['-jar', jarPath], {
    cwd: path.dirname(jarPath),
    stdio: 'pipe'
  });

  backendProcess.stdout.on('data', (data) => {
    console.log(`[backend] ${data}`);
  });

  backendProcess.stderr.on('data', (data) => {
    console.error(`[backend:error] ${data}`);
  });

  backendProcess.on('exit', (code) => {
    console.log(`[backend] proceso finalizado con codigo ${code}`);
    backendProcess = null;
  });
}

function stopBackend() {
  if (backendProcess) {
    backendProcess.kill('SIGTERM');
    backendProcess = null;
  }
}

function waitForHealth(timeoutMs = 90000) {
  const started = Date.now();

  return new Promise((resolve, reject) => {
    const check = () => {
      const req = require('http').request('http://localhost:8080/api/health', { method: 'GET' }, (res) => {
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
          resolve();
        } else {
          retry();
        }
      });

      req.on('error', retry);
      req.end();
    };

    const retry = () => {
      if (Date.now() - started >= timeoutMs) {
        reject(new Error('Timeout esperando /api/health'));
      } else {
        setTimeout(check, 1200);
      }
    };

    check();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1280,
    minHeight: 800,
    title: 'Almacen Repuestos',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  Menu.setApplicationMenu(null);

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    mainWindow.loadFile(path.join(rootDir, 'frontend', 'build', 'index.html'));
  }
}

function checkInternet(host) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const timeout = 2500;

    socket.setTimeout(timeout);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => resolve(false));
    socket.connect(53, host);
  });
}

function getDbPath() {
  if (isDev) {
    return path.join(rootDir, 'backend', 'inventario_motos.db');
  }
  return path.join(process.resourcesPath, 'backend', 'inventario_motos.db');
}

async function runBackupIfNeeded(config) {
  const online = await checkInternet(config.connectivityHost || '8.8.8.8');
  if (!online) {
    return;
  }

  const intervalMs = (config.backupIntervalHours || 24) * 60 * 60 * 1000;
  if (lastBackupAt && Date.now() - lastBackupAt < intervalMs) {
    return;
  }

  const dbPath = getDbPath();
  if (!fs.existsSync(dbPath)) {
    return;
  }

  fs.mkdirSync(config.backupPath, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = path.join(config.backupPath, `inventario_motos_${stamp}.db`);
  fs.copyFileSync(dbPath, dest);
  lastBackupAt = Date.now();

  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('backup:event', {
      ok: true,
      path: dest,
      timestamp: new Date(lastBackupAt).toISOString()
    });
  }
}

function setupBackupScheduler() {
  const config = loadConfig();
  backupTimer = setInterval(() => {
    runBackupIfNeeded(config).catch((err) => {
      console.error('Error backup:', err.message);
    });
  }, 60 * 1000);

  runBackupIfNeeded(config).catch(() => {});
}

ipcMain.handle('backup:status', async () => ({
  lastBackupAt,
  config: loadConfig()
}));

app.whenReady().then(async () => {
  try {
    startBackend();
    await waitForHealth();
    createWindow();
    setupBackupScheduler();
  } catch (err) {
    console.error(err.message);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (backupTimer) {
    clearInterval(backupTimer);
    backupTimer = null;
  }
  stopBackend();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (backupTimer) {
    clearInterval(backupTimer);
    backupTimer = null;
  }
  stopBackend();
});
