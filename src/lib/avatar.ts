/** Inicial para el avatar: primer caracter alfanumérico del usuario, en mayúscula. */
export function avatarInitial(user: string): string {
  const match = user.match(/[A-Za-z0-9]/)
  return (match ? match[0] : '?').toUpperCase()
}

/** Color estable derivado del nombre de usuario (sin distinguir mayúsculas). */
export function avatarColor(user: string): string {
  let hash = 0
  for (const ch of user.toLowerCase()) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return `hsl(${hash % 360} 62% 38%)`
}
