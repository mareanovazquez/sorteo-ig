import { describe, expect, it } from 'vitest'
import { buildReel } from './reel'

const names = ['a', 'b', 'c', 'd', 'e']

describe('buildReel', () => {
  it('el ítem objetivo es el ganador', () => {
    for (const w of names) {
      const { items, targetIndex } = buildReel(names, w)
      expect(items[targetIndex]).toBe(w)
    }
  })

  it('tiene la longitud pedida y solo nombres de la lista', () => {
    const { items } = buildReel(names, 'c', 30, 25)
    expect(items).toHaveLength(30)
    expect(items.every((n) => names.includes(n))).toBe(true)
  })

  it('funciona con 2 participantes', () => {
    const { items, targetIndex } = buildReel(['x', 'y'], 'y')
    expect(items[targetIndex]).toBe('y')
  })

  it('falla sin participantes', () => {
    expect(() => buildReel([], 'a')).toThrow()
  })
})
