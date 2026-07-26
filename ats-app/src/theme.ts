// Keeps the app's dark/light styling in sync with an embedding host's
// `data-theme` toggle (e.g. when published as a Claude Artifact), falling
// back to the OS-level preference when no explicit theme is set.
function prefersDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function computeDark(): boolean {
  const explicit = document.documentElement.getAttribute('data-theme')
  if (explicit === 'dark') return true
  if (explicit === 'light') return false
  return prefersDark()
}

function applyTheme() {
  document.documentElement.classList.toggle('dark', computeDark())
}

applyTheme()

new MutationObserver(applyTheme).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-theme'],
})

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme)
