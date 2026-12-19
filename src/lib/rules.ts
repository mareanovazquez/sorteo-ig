import type { Comment } from './parseComments'

export type DiscardReason =
  | 'excluded-account'
  | 'no-mention'
  | 'self-mention'
  | 'client-mention'
  | 'duplicate'

export const REASON_LABELS: Record<DiscardReason, string> = {
  'excluded-account': 'Cuenta del cliente o excluida',
  'no-mention': 'Sin mención a otra persona',
  'self-mention': 'Se mencionó a sí mismo',
  'client-mention': 'Solo mencionó a la cuenta del cliente o a una excluida',
  duplicate: 'Usuario repetido (ya participa por otro comentario)',
}

export interface Participant {
  user: string
  text: string
}

export interface Discarded extends Comment {
  reason: DiscardReason
}

export interface RulesResult {
  participants: Participant[]
  discarded: Discarded[]
  stats: { read: number; valid: number; discarded: number }
}

/** Minúsculas y sin '@'. */
export const normalizeUser = (user: string) => user.trim().replace(/^@/, '').toLowerCase()

/** Cuentas separadas por coma, punto y coma, espacios o saltos de línea. */
export function parseAccountList(raw: string): string[] {
  return raw
    .split(/[\s,;]+/)
    .map(normalizeUser)
    .filter((u) => u !== '')
}

/**
 * Menciones "@usuario" (letras, números, puntos y guiones bajos, hasta 30
 * caracteres). Se ignoran los puntos finales pegados ("@amigo." → "amigo")
 * y los '@' que son parte de otra palabra (como en un email).
 */
export function extractMentions(text: string): string[] {
  const mentions: string[] = []
  for (const match of text.matchAll(/(?<![A-Za-z0-9._])@([A-Za-z0-9._]+)/g)) {
    const user = match[1].replace(/\.+$/, '')
    if (user !== '' && user.length <= 30) mentions.push(user.toLowerCase())
  }
  return mentions
}

export function applyRules(
  comments: Comment[],
  clientAccount: string,
  excludedAccounts: string[] = [],
): RulesResult {
  const blocked = new Set(
    [normalizeUser(clientAccount), ...excludedAccounts.map(normalizeUser)].filter((u) => u !== ''),
  )

  // Primera pasada: motivo de descarte propio de cada comentario (null = válido).
  const ownReason = comments.map((c): DiscardReason | null => {
    const author = normalizeUser(c.user)
    if (blocked.has(author)) return 'excluded-account'

    const mentions = extractMentions(c.text)
    if (mentions.length === 0) return 'no-mention'
    if (mentions.some((m) => m !== author && !blocked.has(m))) return null
    return mentions.every((m) => m === author) ? 'self-mention' : 'client-mention'
  })

  // Segunda pasada: un usuario, una chance (el primer comentario válido).
  const participating = new Set<string>()
  comments.forEach((c, i) => {
    const author = normalizeUser(c.user)
    if (ownReason[i] === null && !participating.has(author)) participating.add(author)
  })

  const participants: Participant[] = []
  const discarded: Discarded[] = []
  const chosen = new Set<string>()

  comments.forEach((c, i) => {
    const author = normalizeUser(c.user)
    const reason = ownReason[i]
    if (reason === 'excluded-account') {
      discarded.push({ ...c, reason })
    } else if (participating.has(author)) {
      if (reason === null && !chosen.has(author)) {
        chosen.add(author)
        participants.push({ user: c.user.replace(/^@/, ''), text: c.text })
      } else {
        discarded.push({ ...c, reason: 'duplicate' })
      }
    } else {
      discarded.push({ ...c, reason: reason ?? 'no-mention' })
    }
  })

  return {
    participants,
    discarded,
    stats: { read: comments.length, valid: participants.length, discarded: discarded.length },
  }
}
