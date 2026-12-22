import { useState } from 'react'
import { HOUR } from '../data/rules'
import { store } from '../data/store'
import { STATUS_KINDS, type Place, type StatusKind } from '../data/types'
import { useMe, useNow, useText, useUi } from '../lib/hooks'
import { STATUS_EMOJI } from '../lib/i18n'
import { Button, Chip, Choice, Field, Sheet } from './ui'

type When = 'now' | 'hour' | 'evening' | 'tomorrow'

function eveningOf(now: number, days: number) {
  const d = new Date(now)
  d.setDate(d.getDate() + days)
  d.setHours(20, 0, 0, 0)
  return d.getTime()
}

/** Eén plek om iets te delen: je licht aandoen of iemand uitnodigen. */
export function ShareSheet({ start = 'light', onClose }: { start?: 'light' | 'invite'; onClose: () => void }) {
  const { t } = useText()
  const ui = useUi()
  const now = useNow()
  const me = useMe()
  const [tab, setTab] = useState(start)
  const [kind, setKind] = useState<StatusKind | null>(null)
  const [note, setNote] = useState('')
  const [minutes, setMinutes] = useState(120)
  const [text, setText] = useState('')
  const [place, setPlace] = useState<Place>('room')
  const [when, setWhen] = useState<When>('now')
  const [error, setError] = useState(false)
  const eveningLeft = eveningOf(now, 0) > now

  async function lightOn() {
    if (!kind) return
    await store.setStatus({ kind, minutes, note })
    ui.toast(t.light.toastOn)
    onClose()
  }
  async function post() {
    if (!text.trim()) return setError(true)
    const at = Date.now()
    const startsAt = { now: at, hour: at + HOUR, evening: eveningOf(at, 0), tomorrow: eveningOf(at, 1) }[when]
    await store.addInvite({ text, place, startsAt })
    ui.toast(t.invite.placed)
    onClose()
  }

  return (
    <Sheet title={t.share.title} onClose={onClose}>
      <div className="mt-3 grid grid-cols-2 border-b-2 border-line" role="group" aria-label={t.share.title}>
        {(['light', 'invite'] as const).map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={tab === x}
            onClick={() => setTab(x)}
            className={`-mb-0.5 min-h-12 border-b-[3px] px-1 text-[0.9375rem] font-semibold transition-colors duration-200 ${tab === x ? 'border-navy' : 'border-transparent text-soft hover:text-navy'}`}
          >
            {t.share[x]}
          </button>
        ))}
      </div>

      {tab === 'light' ? (
        <div className="mt-5 space-y-6">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t.share.light}>
            {STATUS_KINDS.map((k) => (
              <Chip key={k} on={kind === k} onClick={() => setKind(k)}><span aria-hidden="true">{STATUS_EMOJI[k]}</span>{t.status[k]}</Chip>
            ))}
          </div>
          <Choice label={t.share.howLong} value={minutes} onChange={setMinutes} options={[60, 120, 240].map((m) => ({ value: m, label: t.share.minutes[m] }))} />
          <Field label={t.share.note}>
            {(p) => <input {...p} className="field" value={note} maxLength={60} placeholder={t.share.notePlaceholder} onChange={(e) => setNote(e.target.value)} />}
          </Field>
          <Button kind="light" className="w-full" disabled={!kind} onClick={() => void lightOn()}>{t.share.turnOn}</Button>
        </div>
      ) : (
        <form className="mt-5 space-y-6" noValidate onSubmit={(e) => { e.preventDefault(); void post() }}>
          <Field label={t.share.question} error={error && !text.trim() ? t.share.needText : null}>
            {(p) => <textarea {...p} rows={2} className="field resize-none" value={text} maxLength={140} placeholder={t.share.placeholder} onChange={(e) => setText(e.target.value)} />}
          </Field>
          <Choice<Place> label={t.share.where} value={place} onChange={setPlace} options={[
            { value: 'room', label: `${t.place.room}, ${me.room}` },
            { value: 'festus', label: t.place.festus },
            { value: 'outside', label: t.place.outside },
          ]} />
          <Choice<When> label={t.share.when} value={when} onChange={setWhen} options={[
            { value: 'now', label: t.share.now },
            { value: 'hour', label: t.share.hour },
            ...(eveningLeft ? [{ value: 'evening' as const, label: t.share.evening }] : []),
            { value: 'tomorrow', label: t.share.tomorrow },
          ]} />
          <div>
            <Button type="submit" className="w-full">{t.share.post}</Button>
            <p className="mt-3 text-center text-small text-soft">{t.share.gone}</p>
          </div>
        </form>
      )}
    </Sheet>
  )
}
