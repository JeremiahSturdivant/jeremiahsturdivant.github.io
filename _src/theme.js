// Run in the head before paint, including on the static article and upload pages.
(() => {
  const system = matchMedia('(prefers-color-scheme: dark)')
  const key = 'portfolio-theme'
  let preference
  try { preference = localStorage.getItem(key) } catch { /* Storage may be disabled. */ }
  function apply() {
    const theme = preference === 'light' || preference === 'dark'
      ? preference : system.matches ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#ebf4ff' : '#081425'
    window.dispatchEvent(new Event('themechange'))
  }
  system.addEventListener('change', apply)
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      preference = event.newValue
      apply()
    }
  })
  window.addEventListener('settheme', event => {
    preference = event.detail
    try { localStorage.setItem(key, preference) } catch { /* Keep the change in this tab. */ }
    apply()
  })
  apply()
})()
