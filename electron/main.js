const { app, BrowserWindow, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { initDatabase, getDatabase } = require('./database');
const { registerIpcHandlers } = require('./ipcHandlers');
const APIServer = require('./apiServer');

let mainWindow = null;
let apiServer = null;
let canQuit = false;

process.on('uncaughtException', (error) => {
  console.error('[Main] Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[Main] Unhandled Rejection at:', promise, 'reason:', reason);
});

function resolveDistPath() {
  try {
    const asarPath = path.join(path.dirname(__dirname), 'dist');
    if (fs.existsSync(asarPath)) {
      return asarPath;
    }
    const sameDir = path.join(__dirname, 'dist');
    if (fs.existsSync(sameDir)) {
      return sameDir;
    }
    const parentDir = path.resolve(__dirname, '..', '..', 'dist');
    if (fs.existsSync(parentDir)) {
      return parentDir;
    }
  } catch (e) {
    console.warn('[Main] dist path detection error:', e);
  }
  return path.join(__dirname, '..', 'dist');
}

// 读取 package.json 版本号（用于 IPC 获取版本号）
let APP_VERSION = '1.3.0';
try {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'));
  APP_VERSION = pkg.version || '1.3.0';
} catch (e) {
  console.log('[Main] 无法读取 package.json:', e.message);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
      devTools: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    title: 'DBL出租房管理系统',
    autoHideMenuBar: true,
  });

  mainWindow.maximize();

  mainWindow.setMenu(null);

  // 始终加载 dist 目录中的已构建文件进行测试
  const distPath = resolveDistPath();
  const indexPath = path.join(distPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    mainWindow.loadFile(indexPath);
  } else {
    console.error('[Main] index.html not found at:', indexPath);
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('[Main] Renderer load failed:', errorCode, errorDescription);
  });

  mainWindow.webContents.on('crashed', (event, killed) => {
    console.error('[Main] Renderer crashed, killed:', killed);
  });

  const handleClose = async function (event) {
    if (canQuit) return;
    event.preventDefault();

    const response = dialog.showMessageBoxSync(mainWindow, {
      type: 'question',
      title: '确认关闭',
      message: '确定要关闭程序吗？',
      buttons: ['取消', '确定'],
      defaultId: 0,
      cancelId: 0
    });

    if (response === 1) {
      console.log('[Main] User confirmed quit');
      // 先通知渲染进程保存数据
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('app:will-quit');
      }
      // 等待渲染进程保存数据
      await new Promise(resolve => setTimeout(resolve, 1500));
      canQuit = true;
      try {
        const { closeDatabase } = require('./database');
        closeDatabase();
      } catch (e) {
        console.error('[Main] Close database error:', e);
      }
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.close();
      }
    }
  };

  mainWindow.on('close', handleClose);

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  console.log('[Main] App starting...');

  try {
    initDatabase();
    console.log('[Main] Database initialized');
  } catch (dbError) {
    console.error('[Main] Database init error:', dbError);
  }

  try {
    registerIpcHandlers();
    console.log('[Main] IPC handlers registered');
  } catch (ipcError) {
    console.error('[Main] IPC handlers error:', ipcError);
  }

  try {
    createWindow();
    console.log('[Main] Window created');
  } catch (winError) {
    console.error('[Main] Window creation error:', winError);
  }

  try {
    const dbPath = path.join(app.getPath('userData'), 'rental.db');
    apiServer = new APIServer(dbPath);
    const serverInfo = await apiServer.start(3777);
    console.log('[Main] API Server started:', serverInfo);

    if (mainWindow) {
      mainWindow.webContents.on('did-finish-load', () => {
        mainWindow.webContents.send('api-server:started', serverInfo);
      });
    }
  } catch (error) {
    console.error('[Main] Failed to start API server (non-fatal):', error);
  }

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', function () {
  try {
    const { closeDatabase } = require('./database');
    closeDatabase();
  } catch (e) {
    console.error('[Main] Close database on all-closed:', e);
  }
  if (apiServer) {
    try {
      apiServer.stop();
    } catch (e) {
      console.error('[Main] API server stop error:', e);
    }
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  canQuit = true;
});
