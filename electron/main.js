const { app, BrowserWindow, protocol } = require('electron');
const path = require('path');

let mainWindow;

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
    },
    title: 'DBL出租房管理系统V1.0',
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

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', function () {
  if (mainWindow === null) {
    createWindow();
  }
});
