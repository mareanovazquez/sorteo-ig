import { describe, expect, it } from 'vitest'
import { applyRules } from './rules'
import { buildReport, reportFilename } from './report'
import type { DrawResult } from './draw'

const comments = [
  { user: 'ana', text: '@bruno' },
  { user: 'bruno', text: '@ana' },
  { user: 'cami', text: 'quiero ganar' },
  { user: 'ana', text: '@cami' },
]
const rules = applyRules(comments, 'cliente', [])
const [ana, bruno] = rules.participants
const draw: DrawResult = { winner: ana, substitute: bruno, disqualified: [] }
const base = {
  drawnAt: new Date(2026, 11, 19, 10, 15, 30),
  raffleName: 'Sorteo de Verano',
  clientAccount: '@Cliente',
  excluded: ['socio'],
  rules,
  draw,
  checks: { ana: { like: true, follow: false } },
}

describe('buildReport', () => {
  const text = buildReport(base)

  it('incluye los datos del sorteo', () => {
    expect(text).toContain('Sorteo: Sorteo de Verano')
    expect(text).toContain('Cuenta del cliente: @cliente')
    expect(text).toContain('Cuentas excluidas: @socio')
    expect(text).toMatch(/Fecha y hora: .*2026.*10:15:30/)
  })

  it('incluye las reglas y los contadores', () => {
    expect(text).toContain('REGLAS APLICADAS')
    expect(text).toContain('Comentarios leídos: 4')
    expect(text).toContain('Participantes válidos: 2')
    expect(text).toContain('Descartados: 2')
  })

  it('muestra ganador, suplente y casillas', () => {
    expect(text).toContain('@ana — dio like: sí — sigue la cuenta: no')
    expect(text).toContain('@bruno — dio like: no — sigue la cuenta: no')
  })

  it('lista todos los descartados con su motivo', () => {
    expect(text).toContain('DESCARTADOS (2)')
    expect(text).toContain('@cami — Sin mención a otra persona')
    expect(text).toContain('@ana — Usuario repetido')
  })

  it('sin cuentas excluidas ni nombre', () => {
    const t = buildReport({ ...base, excluded: [], raffleName: '  ' })
    expect(t).toContain('Cuentas excluidas: ninguna')
    expect(t).toContain('Sorteo: (sin nombre)')
  })

  it('con descalificados y sin ganador', () => {
    const t = buildReport({
      ...base,
      draw: { winner: null, substitute: null, disqualified: [ana, bruno] },
    })
    expect(t).toContain('Sin ganador')
    expect(t).toContain('DESCALIFICADOS')
    expect(t).toContain('Ninguno.')
  })
})

describe('reportFilename', () => {
  const date = new Date(2026, 11, 5)
  it('arma un nombre seguro', () => {
    expect(reportFilename('Sorteo de Verano ¡Ñandú!', date)).toBe('constancia-sorteo-sorteo-de-verano-nandu-2026-12-05.txt')
  })
  it('sin nombre', () => {
    expect(reportFilename('', date)).toBe('constancia-sorteo-2026-12-05.txt')
  })
})
