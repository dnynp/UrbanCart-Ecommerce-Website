import { useEffect } from 'react'
import { useThemeStore } from '@/context/themeStore'

const THEME_COLORS = { dark: '#09090b', light: '#f7f7f4' }

/**
 * Keeps the document element, color-scheme and theme-color meta tag in sync
 * with the persisted theme in the Zustand store.
 */
export default function ThemeSync() {
  const theme = useThemeStore((state) => state.theme)

  useEffect(() => {
    const root = document.documentElement
    const resolved = theme === 'light' ? 'light' : 'dark'
    root.setAttribute('data-theme', resolved)
    root.style.colorScheme = resolved
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', THEME_COLORS[resolved])
  }, [theme])

  return null
}
