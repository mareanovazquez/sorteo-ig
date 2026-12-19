import { REASON_LABELS, type RulesResult } from '../lib/rules'

export function Participants({ result }: { result: RulesResult }) {
  const { participants, discarded, stats } = result

  return (
    <section className="panel">
      <h2>4. Participantes</h2>
      <div className="stats">
        <div><strong>{stats.read}</strong><span>comentarios leídos</span></div>
        <div><strong>{stats.valid}</strong><span>participantes válidos</span></div>
        <div><strong>{stats.discarded}</strong><span>descartados</span></div>
      </div>

      <details>
        <summary>Participantes válidos ({participants.length})</summary>
        <table className="preview">
          <thead><tr><th>Usuario</th><th>Comentario</th></tr></thead>
          <tbody>
            {participants.map((p) => (
              <tr key={p.user.toLowerCase()}><td>@{p.user}</td><td>{p.text}</td></tr>
            ))}
          </tbody>
        </table>
      </details>

      <details>
        <summary>Descartados ({discarded.length})</summary>
        <table className="preview">
          <thead><tr><th>Usuario</th><th>Comentario</th><th>Motivo</th></tr></thead>
          <tbody>
            {discarded.map((d, i) => (
              <tr key={i}>
                <td>@{d.user.replace(/^@/, '')}</td>
                <td>{d.text || <em>(sin texto)</em>}</td>
                <td>{REASON_LABELS[d.reason]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}
