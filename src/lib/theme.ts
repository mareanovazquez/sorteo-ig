export type ThemePref = 'system' | 'light' | 'dark'
export type Theme = 'light' | 'dark'

/** Misma clave que lee el script de index.html (evita el destello del tema equivocado al cargar). */
export const THEME_KEY = 'sorteo-ig:tema'

export const resolveTheme = (pref: ThemePref, systemDark: boolean): Theme =>
  pref === 'system' ? (systemDark ? 'dark' : 'light') : pref

export const isThemePref = (value: unknown): value is ThemePref =>
  value === 'system' || value === 'light' || value === 'dark'

export function readThemePref(): ThemePref {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    return isThemePref(stored) ? stored : 'system'
  } catch {
    return 'system'
  }
}

export function saveThemePref(pref: ThemePref) {
  try {
    if (pref === 'system') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, pref)
  } catch {
    // Sin almacenamiento (modo privado estricto): el tema vale solo para esta visita.
  }
}
