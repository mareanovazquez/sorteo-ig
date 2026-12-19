import type { ChangeEvent } from 'react'
import type { RaffleConfig } from '../types'

interface Props {
  config: RaffleConfig
  onChange: (config: RaffleConfig) => void
}

export function Config({ config, onChange }: Props) {
  const set = <K extends keyof RaffleConfig>(key: K, value: RaffleConfig[K]) =>
    onChange({ ...config, [key]: value })

  const onLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => set('logoUrl', String(reader.result))
    reader.readAsDataURL(file)
  }

  return (
    <section className="panel">
      <h2>1. Configuración</h2>

      <label className="field">
        <span>Nombre del sorteo <small>(opcional)</small></span>
        <input
          type="text"
          value={config.raffleName}
          onChange={(e) => set('raffleName', e.target.value)}
          placeholder="Sorteo de verano"
        />
      </label>

      <label className="field">
        <span>Cuenta del cliente <small>(obligatoria)</small></span>
        <input
          type="text"
          value={config.clientAccount}
          onChange={(e) => set('clientAccount', e.target.value)}
          placeholder="@micliente"
          aria-invalid={config.clientAccount.trim() === ''}
        />
      </label>

      <label className="field">
        <span>Cuentas excluidas <small>(opcional, separadas por coma o salto de línea)</small></span>
        <textarea
          rows={3}
          value={config.excludedRaw}
          onChange={(e) => set('excludedRaw', e.target.value)}
          placeholder="@otracuenta, @socio"
        />
      </label>

      <div className="field">
        <span>Logo del cliente <small>(opcional)</small></span>
        <div className="logo-row">
          {config.logoUrl && <img className="logo-thumb" src={config.logoUrl} alt="Logo del cliente" />}
          <input type="file" accept="image/*" onChange={onLogo} />
          {config.logoUrl && (
            <button type="button" onClick={() => set('logoUrl', null)}>Quitar</button>
          )}
        </div>
      </div>
    </section>
  )
}
