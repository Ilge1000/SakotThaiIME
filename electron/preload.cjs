const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  copyAndPaste: (text) => ipcRenderer.invoke("copy-and-paste", text),
  isElectron: true,
});
