import type { Participant } from './rules'

export interface DrawResult {
  /** null cuando se descalificó al ganador y ya no quedaba suplente. */
  winner: Participant | null
  substitute: Participant | null
  /** Ganadores descalificados, en orden. */
  disqualified: Participant[]
}

/**
 * Entero aleatorio uniforme en [0, max) con crypto.getRandomValues.
 * Usa rechazo para evitar el sesgo del módulo.
 */
export function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max < 1 || max > 2 ** 32) {
    throw new RangeError('max tiene que ser un entero entre 1 y 2^32')
  }
  const range = 2 ** 32
  const limit = range - (range % max)
  const buffer = new Uint32Array(1)
  for (;;) {
    crypto.getRandomValues(buffer)
    if (buffer[0] < limit) return buffer[0] % max
  }
}

export function drawWinners(
  participants: Participant[],
  randomInt: (max: number) => number = secureRandomInt,
): DrawResult {
  if (participants.length < 2) {
    throw new Error('Hacen falta al menos 2 participantes válidos para sortear un ganador y un suplente.')
  }
  const winnerIndex = randomInt(participants.length)
  let substituteIndex = randomInt(participants.length - 1)
  if (substituteIndex >= winnerIndex) substituteIndex += 1
  return {
    winner: participants[winnerIndex],
    substitute: participants[substituteIndex],
    disqualified: [],
  }
}

/** Descalifica al ganador actual: el suplente pasa a ganador y no se sortea otro. */
export function disqualifyWinner(result: DrawResult): DrawResult {
  if (!result.winner) return result
  return {
    winner: result.substitute,
    substitute: null,
    disqualified: [...result.disqualified, result.winner],
  }
}

/** Verificación manual de like y follow. */
export interface Checks {
  like: boolean
  follow: boolean
}

/** Clave para guardar las casillas de un usuario (sin distinguir mayúsculas). */
export const checkKey = (user: string) => user.toLowerCase()
