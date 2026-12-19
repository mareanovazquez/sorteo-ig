import type { ParseResult } from '../lib/parseComments'

const SAMPLE_ROWS = 8

export function Preview({ result }: { result: ParseResult }) {
  const { comments, format } = result
  if (format === 'empty') return null

  const formatLabel = format === 'instagram' ? 'copiado de Instagram' : 'formato simple'
  const withoutText = comments.filter((c) => c.text === '').length

  return (
    <section className="panel">
      <h2>3. Vista previa</h2>
      <p className="hint">
        Detecté <strong>{comments.length}</strong> comentarios ({formatLabel}).
        {withoutText > 0 && ` ${withoutText} sin texto.`} Revisá que se vea bien antes de sortear.
      </p>
      {comments.length === 0 ? (
        <p className="warn">No pude leer ningún comentario. Revisá el formato del texto.</p>
      ) : (
        <table className="preview">
          <thead>
            <tr><th>#</th><th>Usuario</th><th>Comentario</th></tr>
          </thead>
          <tbody>
            {comments.slice(0, SAMPLE_ROWS).map((c, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>@{c.user}</td>
                <td>{c.text || <em>(sin texto)</em>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {comments.length > SAMPLE_ROWS && (
        <p className="hint">…y {comments.length - SAMPLE_ROWS} más.</p>
      )}
    </section>
  )
}
