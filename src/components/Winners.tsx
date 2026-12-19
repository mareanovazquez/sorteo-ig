import { checkKey, type Checks, type DrawResult } from '../lib/draw'
import type { Participant } from '../lib/rules'


interface Props {
  participantCount: number
  draw: DrawResult | null
  checks: Record<string, Checks>
  onDraw: () => void
  onToggle: (user: string, key: keyof Checks) => void
  onDisqualify: () => void
}


function Person({
  role,
  person,
  checks,
  onToggle,
}: {
  role: string
  person: Participant
  checks: Record<string, Checks>
  onToggle: Props['onToggle']
}) {
  const state = checks[checkKey(person.user)] ?? { like: false, follow: false }
  return (
    <div className="person">
      <div>
        <small>{role}</small>
        <strong className="handle">@{person.user}</strong>
      </div>
      <div className="row">
        <label>
          <input type="checkbox" checked={state.like} onChange={() => onToggle(person.user, 'like')} />
          Dio like
        </label>
        <label>
          <input type="checkbox" checked={state.follow} onChange={() => onToggle(person.user, 'follow')} />
          Sigue la cuenta
        </label>
        <a
          className="btn"
          href={`https://instagram.com/${encodeURIComponent(person.user)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Abrir perfil
        </a>
      </div>
    </div>
  )
}

export function Winners({ participantCount, draw, checks, onDraw, onToggle, onDisqualify }: Props) {
  const canDraw = participantCount >= 2

  return (
    <section className="panel">
      <h2>5. Sorteo</h2>

      {!canDraw && (
        <p className="warn">
          Hacen falta al menos 2 participantes válidos para sortear un ganador y un suplente
          (hay {participantCount}).
        </p>
      )}

      <div className="row">
        <button type="button" onClick={onDraw} disabled={!canDraw}>
          {draw ? 'Sortear de nuevo' : 'Sortear'}
        </button>
      </div>

      {draw && (
        <>
          {draw.winner ? (
            <Person role="Ganador/a" person={draw.winner} checks={checks} onToggle={onToggle} />
          ) : (
            <p className="warn">
              Se descalificó a todos los elegidos y ya no queda ganador. Hay que sortear de nuevo.
            </p>
          )}

          {draw.substitute && (
            <Person role="Suplente" person={draw.substitute} checks={checks} onToggle={onToggle} />
          )}

          {draw.winner && draw.substitute && (
            <div className="row">
              <button type="button" onClick={onDisqualify}>
                Descalificar y pasar al suplente
              </button>
              <span className="hint">Usalo si el ganador no cumple las condiciones.</span>
            </div>
          )}

          {draw.winner && !draw.substitute && draw.disqualified.length > 0 && (
            <p className="warn">
              Ya no hay suplente. Si este ganador tampoco cumple, hay que sortear de nuevo.
            </p>
          )}
          {draw.winner && !draw.substitute && draw.disqualified.length > 0 && (
            <div className="row">
              <button type="button" onClick={onDisqualify}>Descalificar también a este ganador</button>
            </div>
          )}

          {draw.disqualified.length > 0 && (
            <p className="hint">
              Descalificados: {draw.disqualified.map((p) => `@${p.user}`).join(', ')}
            </p>
          )}
        </>
      )}
    </section>
  )
}
