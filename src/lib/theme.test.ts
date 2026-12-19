import { describe, expect, it } from 'vitest'
import { isThemePref, resolveTheme } from './theme'

describe('resolveTheme', () => {
  it('con "system" sigue al sistema', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })

  it('una elección manual gana sobre el sistema', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })
})

describe('isThemePref', () => {
  it('rechaza valores guardados que no son un tema', () => {
    expect(isThemePref('dark')).toBe(true)
    expect(isThemePref('sepia')).toBe(false)
    expect(isThemePref(null)).toBe(false)
  })
})
