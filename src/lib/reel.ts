export interface Reel {
  /** Nombres que pasan por la tragamonedas, de arriba hacia abajo. */
  items: string[]
  /** Posición del ganador dentro de `items`. */
  targetIndex: number
}

const mod = (n: number, m: number) => ((n % m) + m) % m

/**
 * Arma la tira de la tragamonedas. Recorre la lista de participantes en
 * círculo y está alineada para que el ítem `targetIndex` sea exactamente el
 * ganador. Es solo presentación: el ganador ya se decidió antes.
 */
export function buildReel(names: string[], winner: string, length = 50, targetIndex = 46): Reel {
  if (names.length === 0) throw new Error('No hay participantes para la tira.')
  const winnerIndex = Math.max(0, names.indexOf(winner))
  const items = Array.from({ length }, (_, i) => names[mod(winnerIndex + i - targetIndex, names.length)])
  return { items, targetIndex }
}
