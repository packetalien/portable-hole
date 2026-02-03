const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  dbRun: (sql, params) => ipcRenderer.invoke('db:run', sql, params),
  dbGetAll: (sql, params) => ipcRenderer.invoke('db:getAll', sql, params),
  dbGet: (sql, params) => ipcRenderer.invoke('db:get', sql, params),
  dbPath: () => ipcRenderer.invoke('db:path'),
});
