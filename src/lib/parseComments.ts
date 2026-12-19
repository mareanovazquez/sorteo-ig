export interface Comment {
  /** Usuario sin '@', con las mayúsculas originales. */
  user: string
  /** Texto del comentario (puede tener varias líneas). */
  text: string
}

export interface ParseResult {
  comments: Comment[]
  format: 'instagram' | 'simple' | 'empty'
}

/** Línea de tiempo transcurrido: "2 d", "3 sem", "5 min", "1 a"… */
const TIME_LINE = /^\d+\s*(s|seg|min|h|hs|d|sem|mes|meses|a|años?)$/i

/** Ruido de la interfaz de Instagram. */
const NOISE_LINES: RegExp[] = [
  /^([\d.,]+\s*(mil|k)?\s*)?Me gusta\s*(Responder)?$/i,
  /^Responder$/i,
  /^Ver (todas las )?respuestas?(\s*\(\d+\))?$/i,
  /^Ocultar respuestas?$/i,
  /^Ver traducci[oó]n$/i,
  /^(Editado|Fijado|Autor)$/i,
]

const SIMPLE_LINE = /^@?([A-Za-z0-9._]{1,30})\s*(?::|\t)\s*(.*)$/

const cleanUser = (raw: string) => raw.trim().replace(/^@/, '')

function parseInstagram(lines: string[]): Comment[] {
  const comments: Comment[] = []
  let buffer: string[] = []

  for (const line of lines) {
    if (TIME_LINE.test(line)) {
      // El bloque pendiente es: usuario + texto (una o más líneas).
      const [first, ...rest] = buffer
      if (first !== undefined) {
        comments.push({ user: cleanUser(first), text: rest.join('\n') })
      }
      buffer = []
    } else if (!NOISE_LINES.some((re) => re.test(line))) {
      buffer.push(line)
    }
  }
  return comments
}

function parseSimple(lines: string[]): Comment[] {
  const comments: Comment[] = []
  for (const line of lines) {
    const match = SIMPLE_LINE.exec(line)
    if (match) {
      comments.push({ user: match[1], text: match[2].trim() })
    } else if (comments.length > 0) {
      // Línea sin usuario: continuación del comentario anterior.
      const last = comments[comments.length - 1]
      last.text = last.text ? `${last.text}\n${line}` : line
    }
  }
  return comments
}

export function parseComments(raw: string): ParseResult {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l !== '')

  if (lines.length === 0) return { comments: [], format: 'empty' }

  if (lines.some((l) => TIME_LINE.test(l))) {
    return { comments: parseInstagram(lines), format: 'instagram' }
  }
  return { comments: parseSimple(lines), format: 'simple' }
}
