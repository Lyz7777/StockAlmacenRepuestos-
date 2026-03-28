const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopApi', {
  getBackupStatus: () => ipcRenderer.invoke('backup:status'),
  onBackupEvent: (cb) => ipcRenderer.on('backup:event', (_event, payload) => cb(payload))
});
