import { useEffect, useRef, useState } from 'react'
import { checkKey, type DrawResult } from '../lib/draw'
import { WinnerCard } from './WinnerCard'

/** Tarjetas del ganador y del suplente. Las fotos viven solo en memoria. */
export function WinnerCards({ draw }: { draw: DrawResult }) {
  const [photos, setPhotos] = useState<Record<string, string>>({})
  const photosRef = useRef<Record<string, string>>({})

  const setPhoto = (user: string, file: File | null) => {
    const key = checkKey(user)
    const next = { ...photosRef.current }
    if (next[key]) URL.revokeObjectURL(next[key])
    if (file) next[key] = URL.createObjectURL(file)
    else delete next[key]
    photosRef.current = next
    setPhotos(next)
  }

  // Al salir de la pantalla se liberan todas las imágenes.
  useEffect(
    () => () => Object.values(photosRef.current).forEach((url) => URL.revokeObjectURL(url)),
    [],
  )

  return (
    <section className="panel">
      <h2>7. Tarjetas</h2>
      <p className="hint">
        Para sumar la foto real, arrastrá una imagen sobre el círculo, o hacé clic en el círculo y
        pegala con <kbd>Ctrl</kbd>+<kbd>V</kbd>. La foto no se guarda: se pierde al cerrar la página.
      </p>
      <div className="wcards">
        {draw.winner && (
          <WinnerCard
            role="Ganador/a"
            user={draw.winner.user}
            photoUrl={photos[checkKey(draw.winner.user)] ?? null}
            onPhoto={(f) => setPhoto(draw.winner!.user, f)}
          />
        )}
        {draw.substitute && (
          <WinnerCard
            role="Suplente"
            user={draw.substitute.user}
            photoUrl={photos[checkKey(draw.substitute.user)] ?? null}
            onPhoto={(f) => setPhoto(draw.substitute!.user, f)}
          />
        )}
      </div>
    </section>
  )
}
