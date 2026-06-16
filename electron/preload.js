const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronDB', {
  getAll: (table) => ipcRenderer.invoke('db:getAll', table),
  getById: (table, id) => ipcRenderer.invoke('db:getById', table, id),
  insert: (table, data) => ipcRenderer.invoke('db:insert', table, data),
  update: (table, id, data) => ipcRenderer.invoke('db:update', table, id, data),
  delete: (table, id) => ipcRenderer.invoke('db:delete', table, id),
  clear: (table) => ipcRenderer.invoke('db:clear', table),
  bulkInsert: (table, dataArray) => ipcRenderer.invoke('db:bulkInsert', table, dataArray),
  execute: (sql, params) => ipcRenderer.invoke('db:execute', sql, params),
  query: (sql, params) => ipcRenderer.invoke('db:query', sql, params),
  getSetting: (key) => ipcRenderer.invoke('db:getSetting', key),
  setSetting: (key, value) => ipcRenderer.invoke('db:setSetting', key, value),
  exportAll: () => ipcRenderer.invoke('db:exportAll'),
  importAll: (data) => ipcRenderer.invoke('db:importAll', data),
  onWillQuit: (callback) => ipcRenderer.on('app:will-quit', callback),
  
  // 智能表具通信API
  meterRead: (options) => ipcRenderer.invoke('meter:read', options),
  meterCheckConnection: (options) => ipcRenderer.invoke('meter:checkConnection', options),
  meterCloseAll: () => ipcRenderer.invoke('meter:closeAll'),
  warmupConnection: (host, port) => ipcRenderer.invoke('meter:warmup', host, port),
  
  // 应用信息API
  getVersion: () => ipcRenderer.invoke('app:getVersion'),

  // 自动备份API
  selectDirectory: () => ipcRenderer.invoke('backup:selectDirectory'),
  writeBackupFile: (directory, filename, content) => ipcRenderer.invoke('backup:writeFile', directory, filename, content),
  listBackupFiles: (directory) => ipcRenderer.invoke('backup:listFiles', directory),
  deleteBackupFile: (filePath) => ipcRenderer.invoke('backup:deleteFile', filePath),
});
