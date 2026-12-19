import { useEffect, useMemo, useRef, useState } from 'react'
import type { DrawResult } from '../lib/draw'
import { launchConfetti } from '../lib/confetti'
import { buildReel } from '../lib/reel'
import './Stage.css'

type Phase = 'idle' | 'spinning' | 'revealed'

interface Props {
  draw: DrawResult
  /** Usuarios de todos los participantes válidos (para la tragamonedas). */
  names: string[]
  raffleName: string
  logoUrl: string | null
}

const SPIN_MS = 5500
const REEL_LENGTH = 50
const SUBSTITUTE_DELAY_MS = 2200

/** Tamaño de fuente (en cqi) para que un @usuario largo entre en el ancho. */
const fontSizeFor = (text: string, max: number) =>
  `${Math.max(4.5, Math.min(max, 84 / ((text.length + 1) * 0.56)))}cqi`

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function StagePanel({ draw, names, raffleName, logoUrl }: Props) {
  const winner = draw.winner
  const [phase, setPhase] = useState<Phase>('idle')
  const [showSubstitute, setShowSubstitute] = useState(false)
  const [videoMode, setVideoMode] = useState(false)

  const wrapRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLUListElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<Animation | null>(null)
  const stopConfettiRef = useRef<(() => void) | null>(null)
  const timerRef = useRef<number | undefined>(undefined)

  const reel = useMemo(
    () => (winner ? buildReel(names, winner.user, REEL_LENGTH) : null),
    [names, winner],
  )

  const clearRunning = () => {
    animationRef.current?.cancel()
    animationRef.current = null
    stopConfettiRef.current?.()
    stopConfettiRef.current = null
    window.clearTimeout(timerRef.current)
  }

  // Al desmontar se frena todo lo que esté corriendo.
  useEffect(() => clearRunning, [])

  const reveal = () => {
    animationRef.current = null
    setPhase('revealed')
    if (prefersReducedMotion()) {
      setShowSubstitute(true)
      return
    }
    if (canvasRef.current) stopConfettiRef.current = launchConfetti(canvasRef.current)
    timerRef.current = window.setTimeout(() => setShowSubstitute(true), SUBSTITUTE_DELAY_MS)
  }

  const play = () => {
    if (!winner || !reel || phase === 'spinning') return
    clearRunning()
    setShowSubstitute(false)

    const strip = stripRef.current
    if (prefersReducedMotion() || !strip) {
      reveal()
      return
    }

    setPhase('spinning')
    // El ítem objetivo queda en la fila del medio de una ventana de 3 filas.
    const offset = ((reel.targetIndex - 1) / reel.items.length) * 100
    const animation = strip.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(-${offset}%)` }],
      { duration: SPIN_MS, easing: 'cubic-bezier(0.12, 0.6, 0.08, 1)', fill: 'forwards' },
    )
    animationRef.current = animation
    animation.finished.then(reveal, () => {})
  }

  const skip = () => animationRef.current?.finish()

  const enterVideoMode = () => {
    setVideoMode(true)
    wrapRef.current?.requestFullscreen?.().catch(() => {})
  }

  const exitVideoMode = () => {
    setVideoMode(false)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
  }

  // Atajos del modo video: Espacio/Enter reproduce, Esc sale.
  useEffect(() => {
    if (!videoMode) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exitVideoMode()
      else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        if (phase !== 'spinning') play()
      }
    }
    // Si el navegador sale de pantalla completa (Esc), salimos del modo video.
    const onFullscreen = () => {
      if (!document.fullscreenElement) setVideoMode(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFullscreen)
    }
  })

  return (
    <section className="panel">
      <h2>6. Escenario</h2>
      <p className="hint">
        Pensado para grabar la pantalla. En modo video, <kbd>Espacio</kbd> inicia la animación y{' '}
        <kbd>Esc</kbd> sale.
      </p>

      <div className={`stage-wrap${videoMode ? ' video-mode' : ''}`} ref={wrapRef}>
        <div className="stage" data-phase={phase}>
          <header className="stage-head">
            {logoUrl && <img className="stage-logo" src={logoUrl} alt="" />}
            {raffleName && <h3>{raffleName}</h3>}
          </header>

          <div className="stage-main">
            <div className="reel-window" aria-hidden="true">
              <ul className="reel-strip" ref={stripRef}>
                {reel?.items.map((name, i) => (
                  <li key={i} style={{ fontSize: fontSizeFor(name, 9) }}>
                    @{name}
                  </li>
                ))}
              </ul>
              <div className="reel-marker" />
            </div>

            {winner && (
              <div className="result" role="status">
                {phase === 'revealed' && (
                  <>
                    <small>Ganador/a</small>
                    <strong style={{ fontSize: fontSizeFor(winner.user, 11) }}>@{winner.user}</strong>
                  </>
                )}
              </div>
            )}
          </div>

          <footer className="stage-foot">
            {phase === 'revealed' && showSubstitute && draw.substitute && (
              <p className="substitute">
                <small>Suplente</small>
                <span>@{draw.substitute.user}</span>
              </p>
            )}
          </footer>

          <canvas className="confetti" ref={canvasRef} aria-hidden="true" />
        </div>

        <div className="stage-controls">
          {phase === 'spinning' ? (
            <button type="button" onClick={skip}>Saltar animación</button>
          ) : (
            <button type="button" onClick={play} disabled={!winner}>
              {phase === 'idle' ? 'Reproducir animación' : 'Repetir animación'}
            </button>
          )}
          {videoMode ? (
            <button type="button" onClick={exitVideoMode}>Salir</button>
          ) : (
            <button type="button" onClick={enterVideoMode}>Modo video</button>
          )}
        </div>
      </div>
    </section>
  )
}
