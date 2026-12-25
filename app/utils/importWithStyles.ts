// Vite still resolves a dynamic import when only its stylesheet fails to load and reports that as vite:preloadError.
export async function importWithStyles<T>(load: () => Promise<T>) {
  let failure: Error | undefined
  const note = (event: Event & { payload?: Error }) => {
    failure ??= event.payload ?? new Error('Stylesheet failed to load')
  }
  window.addEventListener('vite:preloadError', note)
  try {
    const module = await load()
    if (failure) throw failure
    return module
  } finally {
    window.removeEventListener('vite:preloadError', note)
  }
}
