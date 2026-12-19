import { describe, expect, it } from 'vitest'
import { avatarColor, avatarInitial } from './avatar'

describe('avatarInitial', () => {
  it('usa la primera letra o número en mayúscula', () => {
    expect(avatarInitial('lilagianelloni')).toBe('L')
    expect(avatarInitial('_.pablo')).toBe('P')
    expect(avatarInitial('9lives')).toBe('9')
  })
  it('devuelve ? si no hay caracteres válidos', () => {
    expect(avatarInitial('..__')).toBe('?')
  })
})

describe('avatarColor', () => {
  it('es estable y no distingue mayúsculas', () => {
    expect(avatarColor('Ana')).toBe(avatarColor('ana'))
    expect(avatarColor('ana')).toBe(avatarColor('ana'))
  })
  it('cambia según el usuario', () => {
    expect(avatarColor('ana')).not.toBe(avatarColor('bruno'))
  })
  it('es un color hsl válido', () => {
    expect(avatarColor('ana')).toMatch(/^hsl\(\d{1,3} 62% 38%\)$/)
  })
})
