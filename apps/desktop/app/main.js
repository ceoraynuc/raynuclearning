// Raynuc Learning for Windows: a desktop window around the live Raynuc site,
// opening with the live scribble logo and showing it again whenever you're offline.
const { app, BrowserWindow, shell, Menu, nativeTheme } = require("electron");
const path = require("path");

const SITE = process.env.RAYNUC_SITE || "https://raynuclearning.vercel.app";
const SITE_HOST = new URL(SITE).host;
const splash = (extra = "") => `file://${path.join(__dirname, "index.html")}?site=${encodeURIComponent(SITE)}${extra}`;

if (!app.requestSingleInstanceLock()) app.quit();

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 380,
    minHeight: 560,
    title: "Raynuc Learning",
    backgroundColor: nativeTheme.shouldUseDarkColors ? "#111614" : "#f3f4ef",
    icon: path.join(__dirname, "icon.png"),
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  win.once("ready-to-show", () => win.show());
  win.loadURL(splash());

  // Raynuc pages stay in the app; every other link opens in the normal browser.
  const inApp = (url) => url.startsWith("file://") || (() => { try { return new URL(url).host === SITE_HOST; } catch { return false; } })();
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (!inApp(url)) shell.openExternal(url);
    return { action: inApp(url) ? "allow" : "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!inApp(url)) { e.preventDefault(); shell.openExternal(url); }
  });
  // Lost connection mid-session: show the logo screen, which retries on its own.
  win.webContents.on("did-fail-load", (_e, code, _desc, url, isMain) => {
    if (isMain && code !== -3 && !url.startsWith("file://")) win.loadURL(splash());
  });
}

app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
