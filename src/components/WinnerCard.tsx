import './WinnerCard.css'
import { useRef, useState, type ClipboardEvent, type DragEvent } from 'react'
import { avatarColor, avatarInitial } from '../lib/avatar'

interface Props {
  role: string
  user: string
  photoUrl: string | null
  onPhoto: (file: File | null) => void
}

const firstImage = (files: FileList | null | undefined) =>
  Array.from(files ?? []).find((f) => f.type.startsWith('image/')) ?? null

export function WinnerCard({ role, user, photoUrl, onPhoto }: Props) {
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const profile = `instagram.com/${user}`

  const accept = (file: File | null, hadFiles: boolean) => {
    if (file) {
      setError('')
      onPhoto(file)
    } else if (hadFiles) {
      setError('Eso no parece una imagen.')
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    accept(firstImage(e.dataTransfer.files), e.dataTransfer.files.length > 0)
  }

  const onPaste = (e: ClipboardEvent) => {
    const files = Array.from(e.clipboardData.items)
      .filter((item) => item.kind === 'file')
      .map((item) => item.getAsFile())
      .filter((f): f is File => f !== null)
    if (files.length === 0) return
    e.preventDefault()
    accept(files.find((f) => f.type.startsWith('image/')) ?? null, true)
  }

  return (
    <article className="wcard">
      <div
        className={`wcard-photo${dragging ? ' dragging' : ''}`}
        style={photoUrl ? undefined : { background: avatarColor(user) }}
        tabIndex={0}
        role="group"
        aria-label={`Foto de @${user}. Arrastrá una imagen acá o pegala con Ctrl+V.`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onPaste={onPaste}
      >
        {photoUrl ? (
          <img src={photoUrl} alt={`Foto de @${user}`} />
        ) : (
          <span aria-hidden="true">{avatarInitial(user)}</span>
        )}
      </div>

      <div className="wcard-body">
        <small>{role}</small>
        <strong>@{user}</strong>
        <a href={`https://${profile}`} target="_blank" rel="noopener noreferrer">
          {profile}
        </a>
        <div className="row wcard-actions">
          <button type="button" onClick={() => fileInput.current?.click()}>
            {photoUrl ? 'Cambiar foto' : 'Elegir foto'}
          </button>
          {photoUrl && (
            <button type="button" className="ghost" onClick={() => onPhoto(null)}>
              Quitar
            </button>
          )}
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const files = e.target.files
              accept(firstImage(files), (files?.length ?? 0) > 0)
              e.target.value = ''
            }}
          />
        </div>
        {error && <p className="warn" role="alert">{error}</p>}
      </div>
    </article>
  )
}
