// Journey : l'appli de bureau
// Elle vit en continu : fermer la fenêtre la cache dans la barre des tâches, elle ne s'arrête pas.
// Sa mémoire est un fichier dans %APPDATA%\Journey, hors du dépôt : les mises à jour n'y touchent jamais.
const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

app.setName('Journey');
// Une seule Journey à la fois : si elle tourne déjà (cachée dans la barre des tâches), cette copie s'arrête
// tout de suite et la première rouvre sa fenêtre (événement second-instance).
const seule = app.requestSingleInstanceLock();
if (!seule) app.exit(0);

const DIR = app.getPath('userData');
const MEM = path.join(DIR, 'memoire.json');
const BACKUPS = path.join(DIR, 'sauvegardes');
let win = null, tray = null, quitting = false;

function createWindow() {
  win = new BrowserWindow({
    width: 1320, height: 920, title: 'Journey', icon: path.join(__dirname, 'icon.png'), backgroundColor: '#0d1416', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false }   // elle continue de vivre fenêtre cachée
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  win.once('ready-to-show', () => { if (!process.argv.includes('--cachee')) win.show(); });
  win.on('close', e => { if (!quitting) { e.preventDefault(); win.hide(); } });
}

function show() { if (!win) return; win.show(); win.focus(); }

function buildTray() {
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'tray.png')));
  tray.setToolTip('Journey');
  tray.on('click', show);
  refreshMenu();
}
function refreshMenu() {
  const atLogin = app.getLoginItemSettings({ path: process.execPath, args: loginArgs() }).openAtLogin;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Ouvrir Journey', click: show },
    { label: 'Chercher une mise à jour', click: update },
    { type: 'separator' },
    { label: 'Lancer Journey au démarrage de Windows', type: 'checkbox', checked: atLogin, click: m => { app.setLoginItemSettings({ openAtLogin: m.checked, path: process.execPath, args: loginArgs() }); } },
    { label: 'Ouvrir le dossier de sa mémoire', click: () => shell.openPath(DIR) },
    { type: 'separator' },
    { label: 'Quitter (elle s’endort jusqu’à ton retour)', click: quit }
  ]));
}
// au démarrage de Windows : on lance ce dossier, fenêtre cachée
const loginArgs = () => [path.resolve(__dirname), '--cachee'];

/* ---------- sa mémoire ---------- */
ipcMain.handle('load', () => { try { return fs.readFileSync(MEM, 'utf8'); } catch { return null; } });
ipcMain.handle('save', (_e, json) => {
  JSON.parse(json);   // on n'écrit jamais un fichier abîmé
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(MEM + '.tmp', json); fs.renameSync(MEM + '.tmp', MEM);
  // une copie de sécurité par jour, les 14 dernières sont gardées
  fs.mkdirSync(BACKUPS, { recursive: true });
  const today = path.join(BACKUPS, 'memoire-' + new Date().toISOString().slice(0, 10) + '.json');
  if (!fs.existsSync(today)) {
    fs.copyFileSync(MEM, today);
    const all = fs.readdirSync(BACKUPS).filter(f => f.startsWith('memoire-')).sort();
    for (const f of all.slice(0, Math.max(0, all.length - 14))) fs.unlinkSync(path.join(BACKUPS, f));
  }
  return true;
});

async function saveNow() {
  if (!win || win.isDestroyed()) return;
  try { await win.webContents.executeJavaScript('window.__journey ? window.__journey().save() : null', true); } catch {}
}

/* ---------- mises à jour depuis GitHub (dépôt privé : on passe par ton git, qui connaît déjà tes identifiants) ---------- */
function update() {
  execFile('git', ['pull', '--ff-only'], { cwd: __dirname, windowsHide: true }, async (err, out, errOut) => {
    if (err) { dialog.showMessageBox({ type: 'warning', title: 'Journey', message: 'La mise à jour a échoué.', detail: String(errOut || err.message).slice(0, 800) }); return; }
    if (/Already up to date|Déjà à jour/i.test(out)) { dialog.showMessageBox({ type: 'info', title: 'Journey', message: 'Journey est déjà à jour.' }); return; }
    await saveNow();
    const needRestart = /main\.js|preload\.js|package\.json/.test(out);
    if (needRestart) { dialog.showMessageBox({ type: 'info', title: 'Journey', message: 'Mise à jour installée.', detail: 'Cette mise à jour touche l’appli elle-même : quitte Journey et relance-la pour en profiter. La mémoire de Blip est intacte.' }); }
    else { win.reload(); dialog.showMessageBox({ type: 'info', title: 'Journey', message: 'Mise à jour installée.', detail: 'Journey a été rechargé, Blip a gardé ses souvenirs.' }); }
  });
}

async function quit() { quitting = true; await saveNow(); setTimeout(() => app.exit(0), 600); }

app.on('second-instance', show);
if (seule) app.whenReady().then(() => { createWindow(); buildTray(); });
app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', e => e.preventDefault());
