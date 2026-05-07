import { createContext, useContext } from 'react'

const THEME_STORAGE_KEY = 'barbershop_theme'

function getSystemTheme() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light'
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readThemePreference() {
  if (typeof window === 'undefined') {
    return 'light'
  }

  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme
  }

  return getSystemTheme()
}

function applyTheme(theme) {
  if (typeof document === 'undefined') {
    return
  }

  document.documentElement.dataset.theme = theme
}

function saveThemePreference(theme) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(THEME_STORAGE_KEY, theme)
}

const ThemeContext = createContext({
  theme: 'light',
  setTheme: () => {},
})

function useTheme() {
  return useContext(ThemeContext)
}

export { ThemeContext, applyTheme, readThemePreference, saveThemePreference, useTheme }
