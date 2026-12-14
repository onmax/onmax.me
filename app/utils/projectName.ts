const names: Record<string, string> = {
  'vitehub': 'ViteHub', 'comark-ui': 'Comark UI', 'vite-doctor': 'Vite Doctor', 'drop': 'Drop', 'everyplace': 'Everyplace'
}

export function projectName(slug: string) {
  return names[slug] ?? slug
}
