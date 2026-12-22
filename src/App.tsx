import { Building2, ClipboardList, House, Plus, Sofa, UserRound } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { NewcomerSheet } from './components/NewcomerSheet'
import { RoomDetails } from './components/Person'
import { ShareSheet } from './components/ShareSheet'
import { Button, LangSwitch, Sheet, Wordmark } from './components/ui'
import type { RoomId } from './data/building'
import { store } from './data/store'
import { UiContext, go, useData, useRoute, useText, type Ui } from './lib/hooks'
import { Admin } from './pages/Admin'
import { Building } from './pages/Building'
import { Festus } from './pages/Festus'
import { Home } from './pages/Home'
import { Me } from './pages/Me'
import { Welcome } from './pages/Welcome'

export default function App() {
  const data = useData()
  const { lang } = useText()
  const [newcomer, setNewcomer] = useState(false)
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  if (!data.signedIn || !data.residents.some((r) => r.id === data.meId)) return <Welcome onNewcomer={() => setNewcomer(true)} />
  return <Shell newcomer={newcomer} onWelcomed={() => setNewcomer(false)} />
}

function Shell({ newcomer, onWelcomed }: { newcomer: boolean; onWelcomed: () => void }) {
  const { page, param } = useRoute()
  const { t } = useText()
  const [room, setRoom] = useState<RoomId | null>(null)
  const [share, setShare] = useState<'light' | 'invite' | null>(null)
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null)
  const main = useRef<HTMLElement>(null)

  const ui = useMemo<Ui>(
    () => ({
      openRoom: setRoom,
      openShare: (tab = 'light') => setShare(tab),
      toast: (text) => setMessage((m) => ({ text, id: (m?.id ?? 0) + 1 })),
    }),
    [],
  )
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(null), 3500)
    return () => clearTimeout(timer)
  }, [message])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [page])

  const items = [
    { page: '', path: '/', label: t.nav.home, icon: House },
    { page: 'gebouw', path: '/gebouw', label: t.nav.building, icon: Building2 },
    { page: 'festus', path: '/festus', label: t.nav.festus, icon: Sofa },
    { page: 'jij', path: '/jij', label: t.nav.me, icon: UserRound },
  ]
  const link = (item: (typeof items)[number], className: string) => {
    const on = page === item.page
    const Icon = item.icon
    return (
      <a key={item.path} href={`#${item.path}`} aria-current={on ? 'page' : undefined} className={className}>
        <Icon size={23} strokeWidth={1.75} fill={on ? 'var(--color-sky-2)' : 'none'} aria-hidden="true" />
        <span>{item.label}</span>
      </a>
    )
  }

  return (
    <UiContext value={ui}>
      <button type="button" onClick={() => main.current?.focus()} className="sr-only z-50 rounded-lg bg-navy px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">{t.nav.skip}</button>

      {/* zijbalk vanaf tablet */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-24 flex-col border-r border-line bg-white px-3 py-6 md:flex xl:w-60 xl:px-5 xl:py-9">
        <a href="#/" aria-label="Onder Ons" className="mx-auto flex min-h-11 min-w-11 items-center justify-center rounded-lg xl:mx-2 xl:justify-start"><Wordmark className="max-xl:w-[1.8rem] max-xl:overflow-hidden max-xl:whitespace-nowrap" /></a>
        <nav aria-label={t.nav.label} className="mt-10 flex flex-col gap-1.5">
          {items.map((i) => link(i, 'flex min-h-12 items-center rounded-xl font-medium transition-colors duration-200 hover:bg-sky aria-[current=page]:bg-sky aria-[current=page]:font-semibold max-xl:min-h-16 max-xl:flex-col max-xl:justify-center max-xl:gap-1 max-xl:text-small xl:gap-3.5 xl:px-3.5'))}
        </nav>
        <Button className="mt-6 max-xl:mx-auto max-xl:size-14 max-xl:rounded-2xl max-xl:p-0" aria-label={t.nav.share} onClick={() => setShare('light')}>
          <Plus size={22} strokeWidth={2} aria-hidden="true" /><span className="max-xl:hidden">{t.nav.share}</span>
        </Button>
        <div className="mt-auto flex flex-col items-center xl:items-start">
          <a href="#/beheer" aria-current={page === 'beheer' ? 'page' : undefined} className="hidden min-h-11 w-full items-center gap-3.5 rounded-xl px-3.5 text-[0.9375rem] hover:bg-sky aria-[current=page]:bg-sky xl:flex"><ClipboardList size={20} strokeWidth={1.75} aria-hidden="true" />{t.nav.admin}</a>
          <LangSwitch onChange={(l) => void store.updateSettings({ lang: l })} />
          <p className="mt-3 hidden px-2.5 text-[0.75rem] leading-normal text-soft xl:block">{t.disclaimer}</p>
        </div>
      </aside>

      <div className="md:pl-24 xl:pl-60">
        <div className="flex items-center justify-between px-4 pt-3 md:hidden"><Wordmark /><LangSwitch onChange={(l) => void store.updateSettings({ lang: l })} /></div>
        <main ref={main} tabIndex={-1} className="mx-auto max-w-[76rem] px-4 pt-5 pb-10 outline-none md:px-8 md:pt-10 xl:px-14">
          {page === 'gebouw' ? <Building key={param} param={param} /> : page === 'festus' ? <Festus /> : page === 'jij' ? <Me /> : page === 'beheer' ? <Admin /> : <Home />}
        </main>
        <footer className="px-4 pb-28 text-small text-soft md:px-8 md:pb-8 xl:hidden">{t.disclaimer}</footer>
      </div>

      {/* onderbalk op telefoon */}
      <nav aria-label={t.nav.label} className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 items-center border-t border-line bg-white px-1 pb-[env(safe-area-inset-bottom)] md:hidden">
        {items.slice(0, 2).map((i) => link(i, tab))}
        <button type="button" aria-label={t.nav.share} onClick={() => setShare('light')} className="mx-auto grid size-12 place-items-center rounded-2xl bg-navy text-white"><Plus size={24} strokeWidth={2} /></button>
        {items.slice(2).map((i) => link(i, tab))}
      </nav>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-30 flex justify-center md:bottom-8 md:left-24 xl:left-60">
        {message && <p key={message.id} className="sheet rounded-xl bg-navy px-5 py-3 text-center text-white">{message.text}</p>}
      </div>

      {room && (
        <Sheet title={t.building.room(room)} hideTitle onClose={() => setRoom(null)}>
          <RoomDetails room={room} onMap={page === 'gebouw' ? undefined : () => { setRoom(null); go(`/gebouw/${room}`) }} />
        </Sheet>
      )}
      {share && <ShareSheet start={share} onClose={() => setShare(null)} />}
      {newcomer && <NewcomerSheet onClose={onWelcomed} />}
    </UiContext>
  )
}

const tab = 'flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl text-[0.75rem] font-medium text-soft aria-[current=page]:font-semibold aria-[current=page]:text-navy'
