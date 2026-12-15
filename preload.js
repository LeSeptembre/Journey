// Ce que la page de Journey a le droit de demander à l'appli : lire et écrire sa mémoire, rien d'autre.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('journeyHost', {
  load: () => ipcRenderer.invoke('load'),
  save: json => ipcRenderer.invoke('save', json)
});
