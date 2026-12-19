import { useEffect, useRef } from 'react'
import './ConfirmDialog.css'

interface Props {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

/** Confirmación modal con el <dialog> nativo (foco, Esc y fondo inerte los resuelve el navegador). */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  const onClose = () => {
    const dialog = ref.current
    if (!dialog) return
    // Esc y clic afuera no dejan valor: se tratan como "cancelar".
    const confirmed = dialog.returnValue === 'confirm'
    dialog.returnValue = ''
    if (confirmed) onConfirm()
    else onCancel()
  }

  return (
    <dialog
      ref={ref}
      className="confirm"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      onClose={onClose}
      {...({ closedby: 'any' } as object)}
    >
      <h1 id="confirm-title">{title}</h1>
      <p id="confirm-message">{message}</p>
      <form method="dialog">
        <button type="submit" value="cancel" className="ghost" autoFocus>
          {cancelLabel}
        </button>
        <button type="submit" value="confirm">{confirmLabel}</button>
      </form>
    </dialog>
  )
}
