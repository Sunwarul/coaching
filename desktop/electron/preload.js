import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', {
      invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args)
    })
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = {
    invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args)
  }
}