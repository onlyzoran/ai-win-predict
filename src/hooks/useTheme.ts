import { useCallback, useEffect, useState } from 'react'

export type ColorScheme = 'auto' | 'light' | 'dark'

const STORAGE_KEY = 'vueuse-color-scheme'

function readPreference(): ColorScheme {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return 'auto'
    const parsed = JSON.parse(raw) as unknown
    if (parsed === 'auto' || parsed === 'light' || parsed === 'dark') {
      return parsed
    }
  } catch {
    /* ignore */
  }
  return 'auto'
}

function resolveDark(preference: ColorScheme): boolean {
  if (preference === 'dark') return true
  if (preference === 'light') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function applyDark(isDark: boolean) {
  document.documentElement.classList.toggle('dark', isDark)
  // Unovis dark tokens key off data-theme / dark-theme, not Tailwind's `.dark`
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
}

export function useTheme() {
  const [preference, setPreference] = useState<ColorScheme>(() => readPreference())
  const [isDark, setIsDark] = useState(() => resolveDark(readPreference()))

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preference))
    const dark = resolveDark(preference)
    applyDark(dark)
    setIsDark(dark)

    if (preference !== 'auto') {
      return
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      const next = resolveDark('auto')
      applyDark(next)
      setIsDark(next)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [preference])

  const toggleTheme = useCallback(() => {
    setPreference((prev) => {
      const currentlyDark = resolveDark(prev)
      return currentlyDark ? 'light' : 'dark'
    })
  }, [])

  return { preference, isDark, toggleTheme, setPreference }
}
