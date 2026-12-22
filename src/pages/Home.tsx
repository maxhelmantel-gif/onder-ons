import { ArrowRight } from 'lucide-react'
import { Fragment } from 'react'
import { Avatar } from '../components/Avatar'
import { Building3D } from '../components/Building3D'
import { InviteItem } from '../components/InviteItem'
import { MyLight } from '../components/MyLight'
import { RaamButton } from '../components/Raam'
import { Button } from '../components/ui'
import { isNew, isOpenInvite } from '../data/rules'
import { go, useData, useLights, useMe, useNow, useText, useUi } from '../lib/hooks'

export function Home() {
  const data = useData()
  const me = useMe()
  const now = useNow()
  const lights = useLights()
  const { t } = useText()
  const ui = useUi()
  const others = lights.filter((l) => l.resident.id !== me.id)
  const litIds = new Set(lights.map((l) => l.resident.id))
  const fresh = data.residents.filter((r) => isNew(r, now))
  const newDark = fresh.filter((r) => !litIds.has(r.id) && r.id !== me.id)
  const invites = data.invites.filter((i) => isOpenInvite(i, now)).sort((a, b) => a.startsAt - b.startsAt)

  return (
    <div className="grid gap-x-14 gap-y-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] xl:gap-x-20">
      <header className="night relative -mx-4 -mt-2 h-[21rem] text-white md:mx-0 md:h-[24rem] lg:col-span-2">
        <Building3D myRoom={me.room} onPick={(target) => (target === 'festus' ? go('/festus') : ui.openRoom(target))} className="absolute inset-0 md:rounded-3xl" />
        <div className="pointer-events-none relative p-5 md:p-8">
          <h1 className="text-title md:text-[2.5rem]">{t.home.lights(lights.length)}</h1>
          <p className="mt-1 max-w-[19rem] text-[#dfe6ff] md:max-w-none lg:max-w-[19rem]">{t.home.lightsText(lights.length, lights.length === 1 && !others.length)}</p>
        </div>
      </header>

      <section className="hidden lg:col-start-2 lg:row-span-2 lg:row-start-2 lg:block">{who()}</section>
      <MyLight />
      <section className="lg:hidden">{who()}</section>

      <section>
        <h2 className="text-head">{t.home.invites}</h2>
        {!me.tags.length && (
          <p className="mt-3 flex flex-wrap items-center gap-x-4 border-b border-line pb-3">
            {t.home.tagsPrompt}
            <button type="button" onClick={() => go('/jij')} className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline decoration-edge underline-offset-4 hover:decoration-navy">{t.home.tagsAction}<ArrowRight size={18} strokeWidth={1.75} aria-hidden="true" /></button>
          </p>
        )}
        <div className="divide-y divide-line">
          {invites.map((invite) => <Fragment key={invite.id}><InviteItem invite={invite} /></Fragment>)}
        </div>
        {!invites.length && <p className="mt-3 max-w-sm text-soft">{t.home.noInvites}</p>}
        <Button kind="outline" className="mt-3" onClick={() => ui.openShare('invite')}>{t.home.ask}</Button>
      </section>
    </div>
  )

  function who() {
    return (
      <>
        <h2 className="mb-4 text-head">{t.home.who}</h2>
        {!others.length && <p className="mb-4 text-soft">{t.home.nobody}</p>}
        <ul className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-3">
          {others.map((l) => <li key={l.resident.id}><RaamButton {...l} onClick={() => ui.openRoom(l.resident.room)} /></li>)}
        </ul>
        {newDark.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {newDark.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => ui.openRoom(r.room)} className="flex min-h-14 items-center gap-4 rounded-xl pr-2 pl-1.5 text-left">
                  <Avatar resident={r} className="size-10" />
                  <span className="leading-snug"><span className="block font-semibold">{r.name}</span><span className="text-small text-soft">{t.home.justMoved}</span></span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </>
    )
  }
}
