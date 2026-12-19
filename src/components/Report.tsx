import { useEffect, useRef, useState } from 'react'
import { reportFilename } from '../lib/report'

interface Props {
  text: string
  raffleName: string
  drawnAt: Date
}

export function Report({ text, raffleName, drawnAt }: Props) {
  const [status, setStatus] = useState('')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const flash = (message: string) => {
    setStatus(message)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus(''), 3000)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      flash('¡Copiada al portapapeles!')
    } catch {
      flash('No pude copiar. Seleccioná el texto y copialo con Ctrl+C.')
    }
  }

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = reportFilename(raffleName, drawnAt)
    link.click()
    URL.revokeObjectURL(url)
    flash('Descargada.')
  }

  return (
    <section className="panel">
      <h2>8. Constancia</h2>
      <p className="hint">
        Se actualiza sola con las casillas de like y follow. Copiala o descargala cuando esté todo
        revisado.
      </p>
      <textarea className="report" readOnly rows={18} value={text} aria-label="Constancia del sorteo" />
      <div className="row">
        <button type="button" onClick={copy}>Copiar</button>
        <button type="button" onClick={download}>Descargar .txt</button>
        <span className="hint" role="status">{status}</span>
      </div>
    </section>
  )
}
