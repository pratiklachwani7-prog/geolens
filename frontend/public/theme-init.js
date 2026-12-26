// Run before the application module and stylesheet paint; no workspace is read.
(() => {
  let choice = 'system';
  try {
    const saved = JSON.parse(
      localStorage.getItem('geolens.preferences.v1') || '{}',
    );
    if (saved?.theme === 'light' || saved?.theme === 'dark')
      choice = saved.theme;
  } catch {
    // Preferences are optional when storage is blocked or malformed.
  }
  document.documentElement.dataset.theme =
    choice === 'system'
      ? matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : choice;
})();
