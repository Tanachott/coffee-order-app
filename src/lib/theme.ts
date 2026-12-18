import { useEffect, useState } from 'react'

// ธีมสว่าง / มืด / ตามระบบ (เก็บไว้ในเครื่อง)
export type ThemePref = 'light' | 'dark' | 'system'
const KEY = 'mellow-theme'
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

export function applyTheme(pref: ThemePref = (localStorage.getItem(KEY) as ThemePref) || 'system') {
  const dark = pref === 'dark' || (pref === 'system' && media().matches)
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#15110e' : '#f2ece2')
  return dark
}

export function useTheme() {
  const [pref, setPref] = useState<ThemePref>(() => (localStorage.getItem(KEY) as ThemePref) || 'system')
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    localStorage.setItem(KEY, pref)
    setDark(applyTheme(pref))
    const m = media()
    const on = () => pref === 'system' && setDark(applyTheme(pref))
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [pref])
  return { pref, setPref, dark, toggle: () => setPref(dark ? 'light' : 'dark') }
}
