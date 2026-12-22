import { Package } from 'lucide-react'
import { store } from '../data/store'
import { useMe, useText } from '../lib/hooks'
import { Avatar } from './Avatar'
import { TagPicker } from './TagPicker'
import { Button, Sheet } from './ui'

const colors = ['#ebaa01', '#001772', '#e5988a', '#7f9fd8', '#7fb08b']

function Confetti() {
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: 34 }, (_, i) => {
        const angle = (i / 34) * Math.PI * 2
        const reach = 90 + ((i * 53) % 90)
        return (
          <span
            key={i}
            className="confetti absolute top-1/2 left-1/2 rounded-[2px]"
            style={{
              width: i % 3 ? 6 : 8,
              height: i % 3 ? 11 : 8,
              background: colors[i % colors.length],
              animationDelay: `${200 + ((i * 29) % 160)}ms`,
              ['--x' as string]: `${Math.cos(angle) * reach}px`,
              ['--y' as string]: `${Math.sin(angle) * reach * 0.7 + 70}px`,
              ['--r' as string]: `${(i * 137) % 540}deg`,
            }}
          />
        )
      })}
    </span>
  )
}

export function NewcomerSheet({ onClose }: { onClose: () => void }) {
  const me = useMe()
  const { t } = useText()
  return (
    <Sheet title={t.welcome.hello(me.name)} onClose={onClose} hideTitle>
      <div className="text-center">
        <div className="relative mx-auto w-fit pt-2"><Confetti /><Avatar resident={me} className="size-28" /></div>
        <p className="mt-7 font-round text-title font-bold text-balance" aria-hidden="true">{t.welcome.hello(me.name)}</p>
        <p className="mx-auto mt-3 flex max-w-sm items-start justify-center gap-2.5 text-left"><Package size={22} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />{/* woordverbinder: het kamernummer breekt niet af */}<span>{t.welcome.pack(me.room.replace('-', '-\u2060'))}</span></p>
      </div>
      <h3 className="mt-8 mb-3 text-lead">{t.welcome.openFor}</h3>
      <TagPicker label={t.welcome.openFor} value={me.tags} onChange={(tags) => void store.updateProfile({ tags })} />
      <p className="mt-3 text-small text-soft">{t.welcome.later}</p>
      <Button className="mt-6 min-h-13 w-full" onClick={onClose}>{t.welcome.enter}</Button>
    </Sheet>
  )
}
