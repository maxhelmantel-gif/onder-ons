import { Check } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { RequestBadge } from '../components/RequestBadge'
import { Button, Field } from '../components/ui'
import { clash } from '../data/rules'
import { store } from '../data/store'
import type { FestusRequest } from '../data/types'
import { useData, useNow, useText, useUi } from '../lib/hooks'
import { longDate } from '../lib/i18n'

export function Admin() {
  const data = useData()
  const now = useNow()
  const { t, say, lang } = useText()
  const signups = [...data.signups].sort((a, b) => Number(a.delivered) - Number(b.delivered) || b.at - a.at)
  const pending = data.requests.filter((r) => r.status === 'pending')
  const handled = data.requests.filter((r) => r.status !== 'pending').sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div>
      <h1 className="text-title md:text-[2.5rem]">{t.admin.title}</h1>
      <p className="mt-1.5 text-soft">{t.admin.text}</p>
      <div className="mt-9 grid gap-x-16 gap-y-12 lg:grid-cols-2 xl:gap-x-24">
        <section>
          <h2 className="text-head">{t.admin.requests}</h2>
          {pending.length === 0 && <p className="mt-3 text-soft">{t.admin.noRequests}</p>}
          <ul className="divide-y divide-line">{pending.map((r) => <Pending key={r.id} request={r} />)}</ul>
          <h3 className="mt-8 text-lead">{t.admin.handled}</h3>
          <ul className="mt-1 divide-y divide-line">
            {handled.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-3.5">
                <span><span className="block font-medium break-words">{say(r.title)}</span><span className="text-small text-soft">{longDate(r.date, lang)}, {t.festus.until(r.from, r.to)}</span></span>
                <RequestBadge status={r.status} />
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-head">{t.admin.signups}</h2>
          {signups.length === 0 && <p className="mt-3 text-soft">{t.admin.noSignups}</p>}
          <ul className="mt-1 divide-y divide-line">
            {signups.map((s) => {
              const r = data.residents.find((x) => x.id === s.residentId)
              if (!r) return null
              return (
                <li key={s.residentId} className="flex items-center gap-4 py-4">
                  <Avatar resident={r} className="size-11" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{r.name} <span className="ml-1 font-normal text-soft">{r.room}</span></p>
                    <p className="text-small text-soft">{t.admin.signedUp(t.time.ago(now - s.at))}</p>
                    <p className="text-small">{t.admin.pack}: {s.delivered ? t.admin.delivered.toLowerCase() : t.admin.toDeliver.toLowerCase()}</p>
                  </div>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={s.delivered}
                    aria-label={`${t.admin.pack} ${r.name}, ${t.admin.delivered.toLowerCase()}`}
                    onClick={() => void store.setDelivered(s.residentId, !s.delivered)}
                    className="grid size-11 shrink-0 place-items-center rounded-full"
                  >
                    <span className={`grid size-7 place-items-center rounded-lg border-2 transition-colors duration-200 ${s.delivered ? 'border-navy bg-navy text-white' : 'border-edge'}`}>{s.delivered && <Check size={18} strokeWidth={2.5} />}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}

function Pending({ request: r }: { request: FestusRequest }) {
  const data = useData()
  const { t, say, lang } = useText()
  const ui = useUi()
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const host = data.residents.find((x) => x.id === r.residentId)
  const taken = clash(data.requests, r)
  return (
    <li className="py-5">
      <p className="text-lead font-semibold break-words">{say(r.title)}</p>
      <p className="mt-0.5">{longDate(r.date, lang)}, {t.festus.until(r.from, r.to)}</p>
      <p className="text-[0.9375rem] text-soft">{host && `${host.name}, ${host.room}, `}{t.festus.guests(r.guests)}</p>
      {taken && <p className="mt-2 w-fit rounded-lg bg-rose px-3 py-1.5 text-[0.9375rem] text-rose-ink">{t.admin.clash(say(taken.title))}</p>}
      {rejecting ? (
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); void store.decideRequest(r.id, 'rejected', reason).then(() => ui.toast(t.admin.rejectedToast)) }}>
          <Field label={t.admin.reason}>{(p) => <input {...p} className="field" autoFocus value={reason} maxLength={80} placeholder={t.admin.reasonPlaceholder} onChange={(e) => setReason(e.target.value)} />}</Field>
          <div className="flex flex-wrap gap-2"><Button type="submit">{t.admin.rejectSend}</Button><Button kind="outline" onClick={() => setRejecting(false)}>{t.cancel}</Button></div>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabled={!!taken} onClick={() => void store.decideRequest(r.id, 'approved').then(() => ui.toast(t.admin.approvedToast))}>{t.admin.approve}</Button>
          <Button kind="outline" onClick={() => setRejecting(true)}>{t.admin.reject}</Button>
        </div>
      )}
    </li>
  )
}
