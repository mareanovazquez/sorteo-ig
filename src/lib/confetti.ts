// Escala del acento del cliente más blanco: sobre el fondo oscuro del escenario se ven todos.
const COLORS = ['#67beb0', '#8dcec3', '#b2ded6', '#d8eee9', '#538e85', '#fefefc']

interface Piece {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  vr: number
  color: string
  round: boolean
}

/** Lanza confeti sobre un canvas. Devuelve una función para cancelarlo. */
export function launchConfetti(canvas: HTMLCanvasElement, durationMs = 4500): () => void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  const dpr = window.devicePixelRatio || 1
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  ctx.scale(dpr, dpr)

  const unit = w / 100
  const pieces: Piece[] = Array.from({ length: 170 }, (_, i) => {
    const burst = i < 70 // los primeros salen en abanico desde el centro
    return {
      x: burst ? w / 2 : Math.random() * w,
      y: burst ? h * 0.45 : -Math.random() * h * 0.4,
      vx: burst ? (Math.random() - 0.5) * 70 * unit : (Math.random() - 0.5) * 12 * unit,
      vy: burst ? -(25 + Math.random() * 45) * unit : (8 + Math.random() * 14) * unit,
      size: (1.2 + Math.random() * 2.2) * unit,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 12,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      round: Math.random() < 0.25,
    }
  })

  let raf = 0
  let last = performance.now()
  const start = last

  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    const elapsed = now - start
    ctx.clearRect(0, 0, w, h)
    let alive = false

    for (const p of pieces) {
      p.vy += 55 * unit * dt // gravedad
      p.vx *= 1 - 0.6 * dt // rozamiento del aire
      p.vy *= 1 - 0.25 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.rot += p.vr * dt
      if (p.y > h + 20) continue
      alive = true
      ctx.save()
      ctx.globalAlpha = Math.max(0, Math.min(1, (durationMs - elapsed) / 800))
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.fillStyle = p.color
      if (p.round) {
        ctx.beginPath()
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      }
      ctx.restore()
    }

    if (alive && elapsed < durationMs) raf = requestAnimationFrame(frame)
    else ctx.clearRect(0, 0, w, h)
  }

  raf = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(raf)
    ctx.clearRect(0, 0, w, h)
  }
}
