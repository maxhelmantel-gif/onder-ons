import { ArrowLeft } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Building3D } from '../components/Building3D'
import { RoomPicker } from '../components/RoomPicker'
import { Button, Choice, Field, FormError, LangSwitch, Wordmark } from '../components/ui'
import type { RoomId } from '../data/building'
import { DEMO_CODE } from '../data/localStore'
import { store } from '../data/store'
import { go, useData, useText } from '../lib/hooks'

const setLang = (lang: 'nl' | 'en') => void store.updateSettings({ lang })

export function Welcome({ onNewcomer }: { onNewcomer: () => void }) {
  const data = useData()
  const { t } = useText()
  const known = data.residents.find((r) => r.id === data.meId)
  const [fresh, setFresh] = useState(false)
  const [step, setStep] = useState<'code' | 'room'>('code')
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [codeError, setCodeError] = useState(false)
  const [nameError, setNameError] = useState(false)

  async function next() {
    const ok = await store.checkCode(code)
    setCodeError(!ok)
    setNameError(!name.trim())
    if (ok && name.trim()) {
      setStep('room')
      window.scrollTo(0, 0)
    }
  }

  if (step === 'room') return <RoomStep name={name.trim()} code={code} onBack={() => setStep('code')} onNewcomer={onNewcomer} />

  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <Night>
        <div className="flex items-center justify-between lg:hidden"><Wordmark /><LangSwitch onChange={setLang} /></div>
      </Night>
      <main className="flex flex-1 flex-col px-5 pt-7 pb-6 md:mx-auto md:w-full md:max-w-lg lg:order-first lg:max-w-none lg:px-16 lg:pt-8 xl:px-24">
        <div className="hidden items-center justify-between lg:flex"><Wordmark /><LangSwitch onChange={setLang} /></div>
        <div className="my-auto w-full max-w-md lg:py-10">
          <h1 className="text-[2.125rem] leading-[1.12] lg:text-[3rem]">{t.welcome.title}</h1>
          <p className="mt-3 text-lead text-soft">{t.welcome.text}</p>
          {known && !fresh ? (
            <div className="mt-8 flex flex-col gap-3">
              <Button className="min-h-13" onClick={() => void store.resume().then(() => go('/'))}>{t.welcome.again(known.name)}</Button>
              <Button kind="quiet" onClick={() => setFresh(true)}>{t.welcome.other}</Button>
            </div>
          ) : (
            <form className="mt-7 space-y-4" noValidate onSubmit={(e) => { e.preventDefault(); void next() }}>
              <div>
                <Field label={t.welcome.code} error={codeError ? t.welcome.wrongCode : null}>
                  {(p) => <input {...p} className="field uppercase" value={code} autoComplete="off" autoCapitalize="characters" spellCheck={false} onChange={(e) => { setCode(e.target.value); setCodeError(false) }} />}
                </Field>
                <p className="flex flex-wrap items-center gap-x-1.5 text-[0.9375rem] text-soft">
                  {t.welcome.codeHint} <strong className="font-semibold text-navy">{DEMO_CODE}</strong>
                  <button type="button" className="min-h-11 px-1.5 font-semibold text-navy underline decoration-edge underline-offset-4" onClick={() => { setCode(DEMO_CODE); setCodeError(false) }}>{t.welcome.fill}</button>
                </p>
              </div>
              <Field label={t.welcome.name} error={nameError ? t.welcome.noName : null}>
                {(p) => <input {...p} className="field" value={name} maxLength={16} autoComplete="given-name" onChange={(e) => { setName(e.target.value); setNameError(false) }} />}
              </Field>
              <Button type="submit" className="min-h-13 w-full">{t.welcome.next}</Button>
              {known && <p className="text-small text-soft">{t.welcome.replace}</p>}
            </form>
          )}
        </div>
        <p className="mt-6 text-small text-soft">{t.disclaimer}</p>
      </main>
    </div>
  )
}

/** De flat 's avonds: de lichten gaan één voor één aan. */
function Night({ children }: { children: ReactNode }) {
  return (
    <div className="night relative h-[17.5rem] bg-navy text-white md:h-[26rem] lg:h-auto">
      <Building3D intro className="absolute inset-0" />
      <div className="relative px-5 pt-4">{children}</div>
    </div>
  )
}

function RoomStep({ name, code, onBack, onNewcomer }: { name: string; code: string; onBack: () => void; onNewcomer: () => void }) {
  const { t } = useText()
  const [room, setRoom] = useState<RoomId | null>(null)
  const [fresh, setFresh] = useState<'yes' | 'no'>('no')
  const [error, setError] = useState(false)

  async function enter() {
    if (!room) return setError(true)
    await store.signUp({ code, name, room, isNew: fresh === 'yes' })
    if (fresh === 'yes') onNewcomer()
    go('/')
    window.scrollTo(0, 0)
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-4 pb-10 md:px-8 md:pt-8">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onBack} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 font-medium hover:bg-sky"><ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />{t.back}</button>
        <LangSwitch onChange={setLang} />
      </div>
      <main className="mt-5 md:mt-10">
        <h1 className="text-title">{t.welcome.roomTitle(name)}</h1>
        <p className="mt-2 mb-6 text-soft">{t.welcome.roomText}</p>
        <RoomPicker value={room} onChange={(r) => { setRoom(r); setError(false) }} />
        <p className="mt-3 min-h-7 text-lead" aria-live="polite">{room && <strong className="font-semibold">{t.building.room(room)}</strong>}</p>
        <div className="mt-5">
          <Choice label={t.welcome.isNew} value={fresh} onChange={setFresh} options={[{ value: 'yes', label: t.welcome.yes }, { value: 'no', label: t.welcome.no }]} />
          <p className="mt-2 text-[0.9375rem] text-soft">{t.welcome.isNewText}</p>
        </div>
        {error && <FormError>{t.welcome.noRoom}</FormError>}
        <Button className="mt-7 min-h-13 w-full md:w-auto md:px-10" onClick={() => void enter()}>{t.welcome.enter}</Button>
      </main>
    </div>
  )
}
