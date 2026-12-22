import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { FestusScene } from '../components/FestusScene'
import { RequestBadge } from '../components/RequestBadge'
import { Button, Field, FormError, Sheet } from '../components/ui'
import { DAY, clash, isoDate, slot } from '../data/rules'
import { store } from '../data/store'
import type { FestusRequest } from '../data/types'
import { useData, useLights, useMe, useNow, useText, useUi } from '../lib/hooks'
import { datePart, longDate } from '../lib/i18n'

export function Festus() {
  const data = useData()
  const me = useMe()
  const now = useNow()
  const lights = useLights().filter((l) => l.status.kind === 'festus')
  const { t, say } = useText()
  const ui = useUi()
  const [asking, setAsking] = useState(false)
  const here = lights.filter((l) => !l.status.coming)
  const coming = lights.filter((l) => l.status.coming)
  const mine = lights.find((l) => l.resident.id === me.id)
  const planned = data.requests.filter((r) => r.status === 'approved' && slot(r)[1] > now).sort((a, b) => slot(a)[0] - slot(b)[0])
  const yours = data.requests.filter((r) => r.residentId === me.id)
  const presence = (comingNow: boolean) => void store.setStatus({ kind: 'festus', minutes: 120, coming: comingNow }).then(() => ui.toast(t.light.toastOn))

  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:gap-x-20">
      <div>
        <h1 className="text-title md:text-[2.5rem]">{t.festus.title}</h1>
        <div className="mt-5"><FestusScene people={here.map((l) => l.resident)} /></div>
        <div className="mt-5 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
          <div aria-live="polite">
            <h2 className="text-head">{t.festus.here(here.length)}</h2>
            {here.length ? null : <p className="text-soft">{t.festus.empty}</p>}
            <ul className="mt-2">
              {[...here, ...coming].map(({ resident, status }) => (
                <li key={resident.id}>
                  <button type="button" onClick={() => ui.openRoom(resident.room)} className="flex min-h-13 items-center gap-3.5 rounded-xl py-1 pr-3 text-left">
                    <Avatar resident={resident} className="size-10" />
                    <span className="leading-snug">
                      <span className="font-semibold">{resident.id === me.id ? t.building.you : resident.name}</span>
                      <span className="block text-small text-soft">{status.coming ? t.comingShort : t.time.left(status.expiresAt - now)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {mine ? (
              <>
                <p className="mr-2 font-semibold">{mine.status.coming ? t.festus.youreComing : t.festus.youreHere}</p>
                {mine.status.coming && <Button kind="light" onClick={() => presence(false)}>{t.festus.imHere}</Button>}
                <Button kind="outline" onClick={() => void store.clearStatus().then(() => ui.toast(t.light.toastOff))}>{t.festus.leave}</Button>
              </>
            ) : (
              <>
                <Button kind="light" onClick={() => presence(false)}>{t.festus.imHere}</Button>
                <Button kind="outline" onClick={() => presence(true)}>{t.festus.imComing}</Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-10 lg:pt-[4.25rem]">
        <section>
          <h2 className="text-head">{t.festus.planned}</h2>
          {planned.length === 0 && <p className="mt-2 text-soft">{t.festus.nothingPlanned}</p>}
          <ol className="mt-2 divide-y divide-line">
            {planned.map((r) => {
              const host = data.residents.find((x) => x.id === r.residentId)
              return (
                <li key={r.id} className="flex items-center gap-5 py-3.5">
                  <DateBlock iso={r.date} />
                  <div className="min-w-0">
                    <p className="font-semibold break-words">{say(r.title)}</p>
                    <p className="text-[0.9375rem] text-soft">{t.festus.until(r.from, r.to)}{host && `, ${t.festus.by(host.name)}`}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        <section>
          <h2 className="text-head">{t.festus.yours}</h2>
          {yours.length === 0 && <p className="mt-1.5 text-soft">{t.festus.noRequests}</p>}
          <ul className="divide-y divide-line">
            {yours.map((r) => (
              <li key={r.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold break-words">{say(r.title)}</p><RequestBadge status={r.status} /></div>
                <p className="mt-1 text-[0.9375rem]">{longDate(r.date, data.settings.lang)}, {t.festus.until(r.from, r.to)}, {t.festus.guests(r.guests)}</p>
                <p className="mt-1 text-[0.9375rem] text-soft">{t.festus.statusText[r.status]}{r.reason && <span className="block text-navy">“{say(r.reason)}”</span>}</p>
                {r.status === 'pending' && <Button kind="quiet" className="mt-1 px-0!" onClick={() => void store.withdrawRequest(r.id).then(() => ui.toast(t.festus.withdrawn))}>{t.festus.withdraw}</Button>}
                {r.status === 'rejected' && <Button kind="quiet" className="mt-1 px-0!" onClick={() => setAsking(true)}>{t.festus.retry}</Button>}
              </li>
            ))}
          </ul>
          <Button className="mt-4 w-full sm:w-auto" onClick={() => setAsking(true)}>{t.festus.request}</Button>
          <p className="mt-2 text-small text-soft">{t.festus.requestText}</p>
        </section>
      </div>
      {asking && <RequestSheet onClose={() => setAsking(false)} />}
    </div>
  )
}

function DateBlock({ iso }: { iso: string }) {
  const { lang } = useText()
  return (
    <div className="w-12 shrink-0 text-center leading-none">
      <span className="block text-small text-soft">{datePart(iso, lang, 'weekday')}</span>
      <span className="my-1 block font-round text-[1.625rem] font-bold">{Number(iso.slice(8))}</span>
      <span className="block text-small text-soft">{datePart(iso, lang, 'month')}</span>
    </div>
  )
}

const TIMES = Array.from({ length: 34 }, (_, i) => {
  const m = 9 * 60 + i * 30
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${m % 60 ? '30' : '00'}`
})
const plusHours = (time: string, hours: number) => TIMES[Math.min(TIMES.indexOf(time) + hours * 2, TIMES.length - 1)]

function RequestSheet({ onClose }: { onClose: () => void }) {
  const data = useData()
  const now = useNow()
  const { t, say, lang } = useText()
  const ui = useUi()
  const [date, setDate] = useState<string | null>(null)
  const [from, setFrom] = useState('19:00')
  const [to, setTo] = useState('22:00')
  const [title, setTitle] = useState('')
  const [guests, setGuests] = useState(8)
  const [tried, setTried] = useState(false)

  const today = isoDate(now)
  const monday = new Date(now)
  monday.setHours(12, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  const days = Array.from({ length: 28 }, (_, i) => isoDate(monday.getTime() + i * DAY))
  const plannedOn = (iso: string) => data.requests.some((r) => r.status === 'approved' && r.date === iso)

  const taken: FestusRequest | undefined = date ? clash(data.requests, { date, from, to }) : undefined
  const past = !!date && slot({ date, from, to })[0] < now

  async function send() {
    setTried(true)
    if (!date || !title.trim() || taken || past) return
    await store.requestFestus({ date, from, to, title, guests })
    ui.toast(t.festus.sent)
    onClose()
  }

  const select = (label: string, value: string, options: string[], onChange: (v: string) => void) => (
    <Field label={label}>
      {(p) => <select {...p} className="field" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select>}
    </Field>
  )

  return (
    <Sheet title={t.festus.request} onClose={onClose}>
      <form className="mt-4 space-y-6" noValidate onSubmit={(e) => { e.preventDefault(); void send() }}>
        <div role="group" aria-labelledby="dag">
          <p id="dag" className="mb-2 font-semibold">{t.festus.day}</p>
          <div className="grid grid-cols-7 gap-0.5 text-center md:gap-1">
            {days.slice(0, 7).map((d) => <span key={d} className="pb-1 text-small text-soft" aria-hidden="true">{datePart(d, lang, 'weekday')}</span>)}
            {days.map((d) => {
              const busy = plannedOn(d)
              return (
                <button
                  key={d}
                  type="button"
                  disabled={d < today}
                  aria-pressed={d === date}
                  aria-label={`${longDate(d, lang)}${busy ? `, ${t.festus.partly}` : ''}`}
                  onClick={() => setDate(d)}
                  className={`relative min-h-11 rounded-lg font-medium transition-colors duration-200 disabled:text-[#9aa6c8] ${d === date ? 'bg-navy text-white' : 'enabled:bg-sky enabled:hover:bg-sky-2'} ${d === today && d !== date ? 'ring-[1.5px] ring-navy ring-inset' : ''}`}
                >
                  {Number(d.slice(8))}
                  {busy && <span className={`absolute bottom-1.5 left-1/2 h-[3px] w-4 -translate-x-1/2 rounded-full ${d === date ? 'bg-white' : 'bg-navy'}`} />}
                </button>
              )
            })}
          </div>
          <p className="mt-2 flex items-center gap-2 text-small text-soft"><span className="h-[3px] w-4 rounded-full bg-navy" aria-hidden="true" />{t.festus.partly}</p>
          {tried && !date && <FormError>{t.festus.needDay}</FormError>}
        </div>
        <div>
          <div className="grid grid-cols-2 gap-3">
            {select(t.festus.from, from, TIMES.slice(0, -1), (v) => { setFrom(v); if (TIMES.indexOf(to) <= TIMES.indexOf(v)) setTo(plusHours(v, 2)) })}
            {select(t.festus.to, to, TIMES.slice(TIMES.indexOf(from) + 1), setTo)}
          </div>
          {taken && <FormError>{t.festus.clash(say(taken.title), taken.from, taken.to)}</FormError>}
          {past && <FormError>{t.festus.past}</FormError>}
        </div>
        <Field label={t.festus.what} error={tried && !title.trim() ? t.festus.needWhat : null}>
          {(p) => <input {...p} className="field" value={title} maxLength={40} placeholder={t.festus.whatPlaceholder} onChange={(e) => setTitle(e.target.value)} />}
        </Field>
        <div className="flex items-center justify-between gap-4" role="group" aria-label={t.festus.howMany}>
          <p className="font-semibold">{t.festus.howMany}</p>
          <div className="flex items-center gap-1">
            <button type="button" aria-label={t.festus.fewer} disabled={guests <= 2} onClick={() => setGuests(guests - 1)} className="grid size-11 place-items-center rounded-full bg-sky enabled:hover:bg-sky-2 disabled:opacity-40"><Minus size={20} strokeWidth={1.75} /></button>
            <output className="w-10 text-center font-round text-head font-bold">{guests}</output>
            <button type="button" aria-label={t.festus.moreGuests} disabled={guests >= 40} onClick={() => setGuests(guests + 1)} className="grid size-11 place-items-center rounded-full bg-sky enabled:hover:bg-sky-2 disabled:opacity-40"><Plus size={20} strokeWidth={1.75} /></button>
          </div>
        </div>
        <Button type="submit" className="min-h-13 w-full">{t.festus.send}</Button>
      </form>
    </Sheet>
  )
}
