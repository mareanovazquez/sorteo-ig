import { checkKey, type Checks, type DrawResult } from './draw'
import { REASON_LABELS, normalizeUser, type RulesResult } from './rules'
import type { Participant } from './rules'

export interface ReportInput {
  /** Momento en que se hizo el sorteo. */
  drawnAt: Date
  raffleName: string
  clientAccount: string
  /** Cuentas excluidas ya normalizadas (sin @, en minúsculas). */
  excluded: string[]
  rules: RulesResult
  draw: DrawResult
  checks: Record<string, Checks>
}

const yesNo = (value: boolean) => (value ? 'sí' : 'no')

function personLine(person: Participant, checks: Record<string, Checks>): string {
  const state = checks[checkKey(person.user)] ?? { like: false, follow: false }
  return `@${person.user} — dio like: ${yesNo(state.like)} — sigue la cuenta: ${yesNo(state.follow)}`
}

export function buildReport(input: ReportInput): string {
  const { drawnAt, raffleName, clientAccount, excluded, rules, draw, checks } = input
  const when = new Intl.DateTimeFormat('es-AR', { dateStyle: 'long', timeStyle: 'medium' }).format(drawnAt)
  const client = `@${normalizeUser(clientAccount)}`

  const lines: string[] = [
    'CONSTANCIA DE SORTEO',
    '====================',
    `Fecha y hora: ${when}`,
    `Sorteo: ${raffleName.trim() || '(sin nombre)'}`,
    `Cuenta del cliente: ${client}`,
    `Cuentas excluidas: ${excluded.length > 0 ? excluded.map((u) => `@${u}`).join(', ') : 'ninguna'}`,
    '',
    'REGLAS APLICADAS',
    '1. Un usuario, una chance: se compara sin distinguir mayúsculas ni "@". Si comentó varias veces, participa si al menos un comentario es válido.',
    '2. El comentario tiene que mencionar a otra persona con @usuario.',
    '3. No cuenta la mención al propio autor, a la cuenta del cliente ni a una cuenta excluida.',
    '4. La cuenta del cliente y las cuentas excluidas no participan.',
    '5. El ganador y el suplente se eligieron al azar entre los participantes válidos (crypto.getRandomValues).',
    '6. Like y follow no se pueden verificar desde los comentarios: se revisaron a mano.',
    '',
    'RESULTADO DEL FILTRADO',
    `Comentarios leídos: ${rules.stats.read}`,
    `Participantes válidos: ${rules.stats.valid}`,
    `Descartados: ${rules.stats.discarded}`,
    '',
    'GANADOR',
    draw.winner ? personLine(draw.winner, checks) : 'Sin ganador: se descalificó a todas las personas sorteadas.',
    '',
    'SUPLENTE',
    draw.substitute ? personLine(draw.substitute, checks) : 'Ninguno.',
  ]

  if (draw.disqualified.length > 0) {
    lines.push('', 'DESCALIFICADOS (no cumplían las condiciones de like o follow)')
    for (const person of draw.disqualified) lines.push(personLine(person, checks))
  }

  lines.push('', `DESCARTADOS (${rules.discarded.length})`)
  if (rules.discarded.length === 0) {
    lines.push('Ninguno.')
  } else {
    for (const d of rules.discarded) lines.push(`@${d.user.replace(/^@/, '')} — ${REASON_LABELS[d.reason]}`)
  }

  return lines.join('\n') + '\n'
}

/** Nombre de archivo seguro: constancia-sorteo-<nombre>-<aaaa-mm-dd>.txt */
export function reportFilename(raffleName: string, date: Date): string {
  const slug = raffleName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  const pad = (n: number) => String(n).padStart(2, '0')
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  return `constancia-sorteo-${slug ? `${slug}-` : ''}${day}.txt`
}
