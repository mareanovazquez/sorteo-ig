import { useEffect, useState } from 'react'
import { readThemePref, resolveTheme, saveThemePref, type ThemePref } from '../lib/theme'

const OPTIONS: { value: ThemePref; label: string }[] = [
  { value: 'system', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]

/** Elige el tema: por defecto sigue al sistema; una elección manual se recuerda. */
export function ThemeSwitch() {
  const [pref, setPref] = useState<ThemePref>(readThemePref)

  useEffect(() => {
    saveThemePref(pref)
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      document.documentElement.dataset.theme = resolveTheme(pref, media.matches)
    }
    apply()
    // Con "Sistema", si el sistema cambia de tema mientras la página está abierta, la seguimos.
    if (pref !== 'system') return
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [pref])

  return (
    <fieldset className="theme-switch">
      <legend>Tema</legend>
      {OPTIONS.map((o) => (
        <label key={o.value}>
          <input
            type="radio"
            name="theme"
            value={o.value}
            checked={pref === o.value}
            onChange={() => setPref(o.value)}
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  )
}
