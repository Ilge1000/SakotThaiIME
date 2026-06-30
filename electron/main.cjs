const { app, BrowserWindow, ipcMain, clipboard, Tray, Menu, nativeImage, globalShortcut } = require("electron");
const path = require("path");

const DEV = process.env.VITE_DEV_SERVER_URL;
let win, tray, prevWindowHandle = null;
const { execSync, exec } = require("child_process");

function getForegroundWindow() {
  try {
    return execSync(
      `powershell -NoProfile -Command "Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public class W{[DllImport(\\"user32.dll\\")]public static extern IntPtr GetForegroundWindow();}';[W]::GetForegroundWindow().ToInt64()"`,
      { encoding: "utf8", timeout: 2000 }
    ).trim();
  } catch { return null; }
}

function createWindow() {
  win = new BrowserWindow({
    width: 440,
    height: 260,
    minWidth: 360,
    minHeight: 200,
    alwaysOnTop: true,
    frame: false,
    resizable: true,
    skipTaskbar: true,
    title: "สะกด · Thai IME",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (DEV) {
    win.loadURL(DEV);
  } else {
    win.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  win.on("close", (e) => {
    e.preventDefault();
    win.hide();
  });
}

function createTray() {
  const icon = nativeImage.createFromDataURL(
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAOLSURBVFhHzVdfSBRBHPaxx6CXHnuKJaqL4Kg80+rMzNKdKxSNOO0PJEaWQagQJUFp1BXicZZRloJXXnh5uyb0IhHRUxnV2wlK3d6pCGdQGBVNfOON7M7euXtm0Qcfezvzm+/73W9mdnZzcv4XTKnlq8W2vwmTHxriChnVIjIxdCwzEoq8Az4xVd4k9uUkVE/n5GAFjatk5NOgZ6vY/yeAoaaQ4ZR+WOxnQBACfty5TpMP61hgYlheI8ZlA1bZIdINPehCf9Eqw/RLbyOlgQD92eXjidw0zZkFxsPyyviQpzUZrPsOHehBF+UXYw1AdsjyV6efDeKJzAZPftUUuWV8pHqFOEYP9GuKfAbx3BiEHnRjEVIrjjEBWfIq6MlKGK6a1iIHJHEMgOmafnJoDHHiWOhpCklY/QEGZKmvAgRn++o/Tw5UtPGpwCLFitYT7Sj9VLiqJdlXP8MT4f8eFRS90mK+jCSR7K+lM6Ej72OqXIP2uOopjqskGFdJMq4SrA0jFTKHNRRTPJWIx3UmdOw1dNCX1TqCGd+KfCWbDBchthzfQZgynlTWwHRk/MdWVMicFiFNoqZtYM5MokvhEOkWtS2BkolCT9uLGCfCZWYTi5isKoGVjEXIB0Osct9m6vV6qcPhoEX5Dhp9bDSwjFHInO2nKp5gevHQ1ULa3NxMAZ/PRyVJoh2NBYYE7MRgB4leaaGpZFw/8N7FndTpdFK/30/dbjcT953dbhC3E4MqWD6IcCAJWdMPwf0017meiYIbN6yjL7r2Zh0DLnoQAQgQB3GD1vo8xnTCdmNwToieBqT2vWngcjHj47jMJXnLcqWG8zXOnmfthRR8eXsPfdtTwigKLQj2l5vaOPlY6HDNKye2qPCBnyEB4pRWkTxp7aNLBYd58EDbLtp7oYDxxqltjPjNDT4GqunY8SZ25W1iLAgdrhm55m6AD/wMCXBglY7eL/kmZq4XY2bhgzTadpReLs1nV9yjXZ90ukpmPJBQFtklBcCOhtw3YuZcIBoqZUYTAzIN1Lno8/bd7Ip7tKOfx4qVvHXOFeUe8BNzWEC6ragnN3/3YH5t4KpPIjM9xaJXRuA90Cwwz7un8xbMOXGPdjFWx/RvwpmQeikZTiOUPRUyivNF9LBE6lD60yRe2T6EMgFzpz8dbTLJX+WWBZgSnJI2EkniC2tJJbcL9pkVIU14rOq53J9z/wS/Ac4f4cwS6tEwAAAAAElFTkSuQmCC"
  );
  tray = new Tray(icon);
  tray.setToolTip("สะกด · Thai IME");
  tray.on("click", () => {
    if (win.isVisible()) { win.hide(); } else { win.show(); win.focus(); }
  });
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "Show / Hide", click: () => win.isVisible() ? win.hide() : win.show() },
    { type: "separator" },
    { label: "Quit", click: () => { app.exit(0); } },
  ]));
}

app.whenReady().then(() => {
  createWindow();
  createTray();

  globalShortcut.register("Ctrl+Alt+T", () => {
    if (win.isVisible() && win.isFocused()) {
      win.hide();
    } else {
      prevWindowHandle = getForegroundWindow();
      win.show();
      win.focus();
    }
  });
});

app.on("will-quit", () => globalShortcut.unregisterAll());

app.on("window-all-closed", () => { /* keep running in tray */ });

ipcMain.handle("copy-and-paste", async (_, text) => {
  clipboard.writeText(text);
  win.hide();
  await new Promise(r => setTimeout(r, 180));
  if (prevWindowHandle) {
    const h = prevWindowHandle;
    exec(
      `powershell -NoProfile -Command "` +
      `Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;` +
      `public class W{` +
      `[DllImport(\\"user32.dll\\")]public static extern bool SetForegroundWindow(IntPtr h);` +
      `[DllImport(\\"user32.dll\\")]public static extern bool AllowSetForegroundWindow(int pid);` +
      `[DllImport(\\"user32.dll\\")]public static extern IntPtr SetActiveWindow(IntPtr h);` +
      `}';` +
      `[W]::AllowSetForegroundWindow(-1);` +
      `[W]::SetForegroundWindow([IntPtr]${h});` +
      `[W]::SetActiveWindow([IntPtr]${h});` +
      `Start-Sleep -Milliseconds 250;` +
      `(New-Object -ComObject wscript.shell).SendKeys('^v')"`
    );
  }
  return true;
});
