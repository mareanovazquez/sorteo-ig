import { useMemo, useState } from 'react'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Config } from './components/Config'
import { CommentInput } from './components/CommentInput'
import { Preview } from './components/Preview'
import { Participants } from './components/Participants'
import { StagePanel } from './components/StagePanel'
import { ThemeSwitch } from './components/ThemeSwitch'
import { Report } from './components/Report'
import { WinnerCards } from './components/WinnerCards'
import { Winners } from './components/Winners'
import { checkKey, disqualifyWinner, drawWinners, type Checks, type DrawResult } from './lib/draw'
import { parseComments } from './lib/parseComments'
import { buildReport } from './lib/report'
import { applyRules, normalizeUser, parseAccountList } from './lib/rules'
import type { RaffleConfig } from './types'
import './App.css'

interface StoredDraw {
  result: DrawResult
  /** Lista de participantes con la que se sorteó, para invalidar si cambia. */
  signature: string
  /** Cambia en cada sorteo nuevo (reinicia el escenario). */
  id: number
  /** Momento del sorteo, para la constancia. */
  drawnAt: Date
}

function App() {
  const [config, setConfig] = useState<RaffleConfig>({
    raffleName: '',
    clientAccount: '',
    excludedRaw: '',
    logoUrl: null,
  })
  const [rawText, setRawText] = useState('')
  const [stored, setStored] = useState<StoredDraw | null>(null)
  const [checks, setChecks] = useState<Record<string, Checks>>({})
  const [confirmRedraw, setConfirmRedraw] = useState(false)

  const parsed = useMemo(() => parseComments(rawText), [rawText])
  const rules = useMemo(
    () =>
      config.clientAccount.trim() === ''
        ? null
        : applyRules(parsed.comments, config.clientAccount, parseAccountList(config.excludedRaw)),
    [parsed, config.clientAccount, config.excludedRaw],
  )

  const signature = useMemo(
    () => (rules ? rules.participants.map((p) => p.user.toLowerCase()).join('|') : ''),
    [rules],
  )
  // Si cambian los participantes, el sorteo anterior deja de valer.
  const draw = stored && stored.signature === signature ? stored.result : null

  const names = useMemo(() => (rules ? rules.participants.map((p) => p.user) : []), [rules])

  const reportText = (drawnAt: Date, current: DrawResult) =>
    rules
      ? buildReport({
          drawnAt,
          raffleName: config.raffleName,
          clientAccount: config.clientAccount,
          excluded: parseAccountList(config.excludedRaw).filter((u) => u !== normalizeUser(config.clientAccount)),
          rules,
          draw: current,
          checks,
        })
      : ''

  const runDraw = () => {
    if (!rules) return
    setStored({ result: drawWinners(rules.participants), signature, id: (stored?.id ?? 0) + 1, drawnAt: new Date() })
    setChecks({})
  }

  // Si ya hay un resultado, sortear de nuevo lo reemplaza: se pide confirmación.
  const handleDraw = () => (draw ? setConfirmRedraw(true) : runDraw())

  const handleToggle = (user: string, key: keyof Checks) =>
    setChecks((prev) => {
      const k = checkKey(user)
      const current = prev[k] ?? { like: false, follow: false }
      return { ...prev, [k]: { ...current, [key]: !current[key] } }
    })

  const handleDisqualify = () => {
    if (!draw) return
    if (stored) setStored({ ...stored, result: disqualifyWinner(draw) })
  }

  return (
    <main className="app">
      <header className="app-head">
        <div>
          <h1>Sorteos IG</h1>
          <p>Todo se procesa en tu navegador. Ningún dato sale de esta compu.</p>
        </div>
        <ThemeSwitch />
      </header>
      <Config config={config} onChange={setConfig} />
      <CommentInput text={rawText} onChange={setRawText} />
      <Preview result={parsed} />
      {parsed.comments.length > 0 &&
        (rules ? (
          <>
            <Participants result={rules} />
            <Winners
              participantCount={rules.participants.length}
              draw={draw}
              checks={checks}
              onDraw={handleDraw}
              onToggle={handleToggle}
              onDisqualify={handleDisqualify}
            />
            {draw?.winner && stored && (
              <StagePanel
                key={`${stored.id}-${draw.disqualified.length}`}
                draw={draw}
                names={names}
                raffleName={config.raffleName.trim()}
                logoUrl={config.logoUrl}
              />
            )}
            {draw?.winner && <WinnerCards draw={draw} />}
            {draw && stored && (
              <Report
                text={reportText(stored.drawnAt, draw)}
                raffleName={config.raffleName}
                drawnAt={stored.drawnAt}
              />
            )}
          </>
        ) : (
          <p className="warn">Completá la cuenta del cliente para ver los participantes.</p>
        ))}
      <ConfirmDialog
        open={confirmRedraw}
        title="¿Sortear de nuevo?"
        message="Esto reemplaza el ganador y el suplente actuales, y borra las casillas de like y follow."
        confirmLabel="Sí, sortear de nuevo"
        onConfirm={() => {
          setConfirmRedraw(false)
          runDraw()
        }}
        onCancel={() => setConfirmRedraw(false)}
      />
    </main>
  )
}

export default App
