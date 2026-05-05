const { app, BrowserWindow, protocol, dialog, ipcMain } = require('electron');
const path = require('path');
const { initDatabase, closeDatabase } = require('./database');
const { registerIpcHandlers } = require('./ipcHandlers');
const APIServer = require('./apiServer');

let mainWindow;
let apiServer;
let canQuit = false;

function createWindow() {
  // 创建窗口时就禁用开发者工具
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
      devTools: false, // 完全禁用开发者工具
      preload: path.join(__dirname, 'preload.js'),
    },
    title: 'DBL出租房管理系统 V1.1',
    autoHideMenuBar: true,
  });

  // 窗口创建后自动最大化
  mainWindow.maximize();

  // 强制禁用开发者工具 - 多重防护
  mainWindow.webContents.on('devtools-opened', () => {
    console.log('DevTools opened, closing it...');
    mainWindow.webContents.closeDevTools();
  });
  
  // 禁止通过快捷键打开开发者工具
  mainWindow.webContents.on('before-input-event', (event, input) => {
    // 检测 Ctrl+Shift+I 或 Cmd+Shift+I
    const isDevToolsShortcut = (
      (input.control || input.meta) &&
      input.shift &&
      input.key === 'I'
    );
    // 检测 F12
    const isF12 = input.key === 'F12';
    // 检测 Ctrl+Shift+J 或 Cmd+Shift+J
    const isConsoleShortcut = (
      (input.control || input.meta) &&
      input.shift &&
      input.key === 'J'
    );
    
    if (isDevToolsShortcut || isF12 || isConsoleShortcut) {
      event.preventDefault();
      console.log('DevTools shortcut blocked');
    }
  });
  
  // 禁止通过菜单打开开发者工具
  mainWindow.setMenu(null); // 移除默认菜单
  
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    // 在开发模式下也不自动打开开发者工具
    // mainWindow.webContents.openDevTools();
  } else {
    const indexPath = path.join(__dirname, '../dist', 'index.html');
    mainWindow.loadFile(indexPath);
  }

  // 添加关闭窗口时的确认对话框
  const handleClose = async function (event) {
    if (canQuit) {
      return;
    }
    
    // 阻止默认关闭行为
    event.preventDefault();
    
    // 显示确认对话框
    const response = dialog.showMessageBoxSync(mainWindow, {
      type: 'question',
      title: '确认关闭',
      message: '确定要关闭程序吗？',
      buttons: ['取消', '确定'],
      defaultId: 0,
      cancelId: 0
    });
    
    // 如果用户点击确定（索引1），则关闭窗口
    if (response === 1) {
      console.log('[Main] User confirmed quit, requesting save...');
      // 通知前端保存数据
      mainWindow.webContents.send('app:will-quit');
      // 等待2秒确保数据保存
      setTimeout(() => {
        console.log('[Main] Saving complete, closing...');
        canQuit = true;
        // 关闭数据库
        closeDatabase();
        // 关闭窗口
        mainWindow.close();
      }, 2000);
    }
    // 如果用户点击取消（索引0），不做任何操作，窗口保持打开
  };
  
  mainWindow.on('close', handleClose);

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  initDatabase();
  registerIpcHandlers();
  createWindow();
  
  // 启动API服务器
  try {
    const dbPath = path.join(app.getPath('userData'), 'rental.db');
    apiServer = new APIServer(dbPath);
    const serverInfo = await apiServer.start(3777);
    console.log('[Main] API Server started:', serverInfo);
    
    // 通知前端API服务器地址
    if (mainWindow) {
      mainWindow.webContents.on('did-finish-load', () => {
        mainWindow.webContents.send('api-server:started', serverInfo);
      });
    }
  } catch (error) {
    console.error('[Main] Failed to start API server:', error);
  }
});

let isQuitting = false;

app.on('window-all-closed', function () {
  closeDatabase();
  if (apiServer) {
    apiServer.stop();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('activate', function () {
  if (mainWindow === null) {
    createWindow();
  }
});
