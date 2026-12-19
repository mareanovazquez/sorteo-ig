import { describe, expect, it } from 'vitest'
import { applyRules, extractMentions, parseAccountList } from './rules'

const c = (user: string, text: string) => ({ user, text })

describe('extractMentions', () => {
  it('detecta varias menciones', () => {
    expect(extractMentions('@ana y @Bruno_2 vengan')).toEqual(['ana', 'bruno_2'])
  })
  it('ignora el punto final pegado', () => {
    expect(extractMentions('vamos @amigo.')).toEqual(['amigo'])
    expect(extractMentions('@a.b.c.')).toEqual(['a.b.c'])
  })
  it('ignora menciones de más de 30 caracteres y emails', () => {
    expect(extractMentions(`@${'a'.repeat(31)}`)).toEqual([])
    expect(extractMentions('escribime a ana@mail.com')).toEqual([])
  })
  it('sin menciones', () => {
    expect(extractMentions('quiero ganar')).toEqual([])
  })
})

describe('parseAccountList', () => {
  it('separa por coma y salto de línea, sin @ ni mayúsculas', () => {
    expect(parseAccountList('@Uno, dos\n@TRES')).toEqual(['uno', 'dos', 'tres'])
    expect(parseAccountList('')).toEqual([])
  })
})

describe('applyRules', () => {
  it('mención válida', () => {
    const r = applyRules([c('ana', '@bruno')], 'cliente')
    expect(r.participants).toEqual([{ user: 'ana', text: '@bruno' }])
    expect(r.stats).toEqual({ read: 1, valid: 1, discarded: 0 })
  })

  it('sin mención', () => {
    const r = applyRules([c('ana', 'quiero ganar')], 'cliente')
    expect(r.discarded[0].reason).toBe('no-mention')
  })

  it('mención a uno mismo, sin distinguir mayúsculas', () => {
    const r = applyRules([c('Ana', '@ANA')], 'cliente')
    expect(r.discarded[0].reason).toBe('self-mention')
  })

  it('mención solo al cliente', () => {
    const r = applyRules([c('ana', '@Cliente')], '@cliente')
    expect(r.discarded[0].reason).toBe('client-mention')
  })

  it('mención al cliente y a otra persona es válida', () => {
    const r = applyRules([c('ana', '@cliente @bruno')], 'cliente')
    expect(r.participants).toHaveLength(1)
  })

  it('mención con punto final', () => {
    const r = applyRules([c('ana', 'vamos @bruno.')], 'cliente')
    expect(r.participants).toHaveLength(1)
  })

  it('mención solo a cuenta excluida', () => {
    const r = applyRules([c('ana', '@socio')], 'cliente', ['socio'])
    expect(r.discarded[0].reason).toBe('client-mention')
  })

  it('autor excluido o cliente no participa', () => {
    const r = applyRules([c('Socio', '@bruno'), c('cliente', '@bruno')], 'cliente', ['@socio'])
    expect(r.participants).toEqual([])
    expect(r.discarded.map((d) => d.reason)).toEqual(['excluded-account', 'excluded-account'])
  })

  it('usuario repetido: participa una vez, mayúsculas y @ en el usuario', () => {
    const r = applyRules([c('ana', '@bruno'), c('@Ana', '@carla')], 'cliente')
    expect(r.participants).toHaveLength(1)
    expect(r.discarded).toEqual([{ user: '@Ana', text: '@carla', reason: 'duplicate' }])
  })

  it('participa si al menos un comentario es válido, aunque el primero no lo sea', () => {
    const r = applyRules([c('ana', 'hola'), c('ana', '@bruno')], 'cliente')
    expect(r.participants).toEqual([{ user: 'ana', text: '@bruno' }])
    expect(r.discarded).toEqual([{ user: 'ana', text: 'hola', reason: 'duplicate' }])
  })

  it('contadores', () => {
    const r = applyRules(
      [c('ana', '@bruno'), c('beto', 'hola'), c('cami', '@cami')],
      'cliente',
    )
    expect(r.stats).toEqual({ read: 3, valid: 1, discarded: 2 })
  })
})
