import { afterEach, describe, expect, it, vi } from 'vitest'
import { disqualifyWinner, drawWinners, secureRandomInt } from './draw'

const people = ['a', 'b', 'c', 'd', 'e'].map((user) => ({ user, text: '@x' }))

afterEach(() => vi.restoreAllMocks())

describe('secureRandomInt', () => {
  it('queda dentro del rango', () => {
    for (let i = 0; i < 500; i++) {
      const n = secureRandomInt(7)
      expect(n).toBeGreaterThanOrEqual(0)
      expect(n).toBeLessThan(7)
    }
  })

  it('rechaza los valores que sesgarían el resultado', () => {
    const values = [0xffffffff, 4]
    vi.spyOn(crypto, 'getRandomValues').mockImplementation(((arr: Uint32Array) => {
      arr[0] = values.shift()!
      return arr
    }) as typeof crypto.getRandomValues)
    // Con max=3, 0xFFFFFFFF cae en la zona rechazada; 4 % 3 = 1.
    expect(secureRandomInt(3)).toBe(1)
    expect(values).toHaveLength(0)
  })

  it('valida max', () => {
    expect(() => secureRandomInt(0)).toThrow(RangeError)
  })
})

describe('drawWinners', () => {
  it('ganador y suplente son distintos y de la lista', () => {
    for (let i = 0; i < 200; i++) {
      const { winner, substitute } = drawWinners(people)
      expect(winner).not.toBe(substitute)
      expect(people).toContain(winner)
      expect(people).toContain(substitute)
    }
  })

  it('con 2 participantes salen los dos', () => {
    const { winner, substitute } = drawWinners(people.slice(0, 2))
    expect([winner!.user, substitute!.user].sort()).toEqual(['a', 'b'])
  })

  it('el segundo índice salta al ganador', () => {
    // winner = índice 2; el segundo sorteo da 2 → se corre a 3.
    const picks = [2, 2]
    const r = drawWinners(people, () => picks.shift()!)
    expect(r.winner!.user).toBe('c')
    expect(r.substitute!.user).toBe('d')
  })

  it('falla con menos de 2 participantes', () => {
    expect(() => drawWinners(people.slice(0, 1))).toThrow(/al menos 2/)
    expect(() => drawWinners([])).toThrow()
  })
})

describe('disqualifyWinner', () => {
  it('el suplente pasa a ganador y queda sin suplente', () => {
    const first = drawWinners(people)
    const next = disqualifyWinner(first)
    expect(next.winner).toBe(first.substitute)
    expect(next.substitute).toBeNull()
    expect(next.disqualified).toEqual([first.winner])
  })

  it('si ya no hay suplente, no queda ganador', () => {
    const next = disqualifyWinner(disqualifyWinner(drawWinners(people)))
    expect(next.winner).toBeNull()
    expect(next.disqualified).toHaveLength(2)
  })
})
