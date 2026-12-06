// MARKETVERSE Desktop-App (Electron).
// Zeigt die fertig gebaute Web-Version (Ordner "web") in einem eigenen Fenster.
// Die Seite läuft unter der festen Adresse app://marketverse/, damit der Spielstand
// (localStorage) bei jedem Start erhalten bleibt.
const { app, BrowserWindow, protocol, net, shell } = require('electron')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const WEB_ROOT = path.join(__dirname, 'web')

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
])

// Nur eine Instanz: ein zweiter Doppelklick holt das offene Fenster nach vorn
if (!app.requestSingleInstanceLock()) app.quit()

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: '#0a0620',
    title: 'MARKETVERSE',
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true },
  })
  win.once('ready-to-show', () => {
    win.maximize()
    win.show()
  })
  // Links nach außen (z. B. TradingView) im normalen Browser öffnen
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url)
    return { action: 'deny' }
  })
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('app://')) {
      e.preventDefault()
      if (/^https?:/i.test(url)) shell.openExternal(url)
    }
  })
  win.loadURL('app://marketverse/index.html')
  return win
}

app.on('second-instance', () => {
  const [win] = BrowserWindow.getAllWindows()
  if (win) {
    if (win.isMinimized()) win.restore()
    win.focus()
  }
})

app.whenReady().then(() => {
  protocol.handle('app', (req) => {
    const { pathname } = new URL(req.url)
    let rel = decodeURIComponent(pathname)
    if (rel === '/' || rel === '') rel = '/index.html'
    const file = path.normalize(path.join(WEB_ROOT, rel))
    // Nur Dateien aus dem web-Ordner ausliefern
    if (!file.startsWith(WEB_ROOT)) return new Response('Not found', { status: 404 })
    return net.fetch(pathToFileURL(file).toString())
  })
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
