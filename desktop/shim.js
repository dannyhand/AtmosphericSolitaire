// Between the game and its desktop app (Windows, macOS and Linux). It's only in that app's page, before the game's own
// scripts (tools/app-files.mjs puts it there). js/native.js finds window.AtmosphericDesktop here, and knows by that where
// it is. The app does three things that a page can't: it opens a link in the browser, saves a file, and switches full screen
// (desktop/src-tauri/src/main.rs).
(() => {
  const { core } = window.__TAURI__ ?? {};
  if (!core) return;
  const { userAgent } = navigator;
  window.AtmosphericDesktop = {
    platform: /Windows/.test(userAgent) ? 'windows' : /Mac/.test(userAgent) ? 'macos' : 'linux',
    /** Ask the player where to save a text, with a name for it, and do that. False: they closed the window. */
    saveFile: (name, text) => core.invoke('save_file', { name, text }),
  };

  // Links to other sites open in the browser: in the app's own window, the site would be in the place of the game
  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest?.('a[href]');
      if (!link || !/^https?:/.test(link.href) || new URL(link.href).origin === location.origin) return;
      e.preventDefault();
      core.invoke('open_url', { url: link.href }).catch(() => {});
    },
    true
  );
  // (a middle click would open a second window, without the app around it)
  document.addEventListener('auxclick', (e) => {
    if (e.button === 1 && e.target.closest?.('a[href]')) e.preventDefault();
  });
  // F11: full screen, and back. (A Mac keeps that key for itself, and has a button on the window)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'F11') return;
    e.preventDefault();
    core.invoke('switch_fullscreen').catch(() => {});
  });
  // no menu with "Reload" and the like on a right click
  document.addEventListener('contextmenu', (e) => e.preventDefault());
})();
