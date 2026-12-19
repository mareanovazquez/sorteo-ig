import type { ChangeEvent } from 'react'

interface Props {
  text: string
  onChange: (text: string) => void
}

export function CommentInput({ text, onChange }: Props) {
  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    onChange(await file.text())
    e.target.value = ''
  }

  return (
    <section className="panel">
      <h2>2. Comentarios</h2>
      <p className="hint">
        Pegá los comentarios copiados de Instagram, o cargá un archivo <code>.txt</code>.
      </p>
      <textarea
        className="comments"
        rows={12}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Pegá acá los comentarios…"
      />
      <div className="row">
        <label className="file-btn">
          Cargar .txt
          <input type="file" accept=".txt,text/plain" onChange={onFile} hidden />
        </label>
        {text && <button type="button" onClick={() => onChange('')}>Vaciar</button>}
        <span className="count">{text.length.toLocaleString('es-AR')} caracteres</span>
      </div>
    </section>
  )
}
