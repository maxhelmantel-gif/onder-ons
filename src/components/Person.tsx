import type { RoomId } from '../data/building'
import { isLit, isNew } from '../data/rules'
import type { Resident } from '../data/types'
import { go, useData, useNow, useText } from '../lib/hooks'
import { STATUS_EMOJI } from '../lib/i18n'
import { Avatar } from './Avatar'
import { Raam } from './Raam'
import { Button } from './ui'

/** Wat buren van iemand zien. Wordt gebruikt in het paneel én op je eigen pagina. */
export function Person({ resident, wide, onMap }: { resident: Resident; wide?: boolean; onMap?: () => void }) {
  const data = useData()
  const now = useNow()
  const { t, say } = useText()
  const found = data.statuses[resident.id]
  const status = isLit(found, now) ? found : undefined
  const isMe = resident.id === data.meId
  const hidden = isMe && !data.settings.showRoom
  const help = say(resident.help)
  return (
    <div className={wide ? 'grid gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' : 'space-y-6'}>
      <div className="flex items-center gap-5">
        <Raam resident={resident} status={status} className="w-24 shrink-0" />
        <div className="min-w-0">
          <h3 className="flex flex-wrap items-center gap-x-2 text-head">{resident.name}</h3>
          <p className="text-soft">{hidden ? t.person.hidden : resident.room}{isMe && <span className="ml-2">{t.person.you}</span>}</p>
          {isNew(resident, now) && (
            <p className="mt-1.5 flex items-center gap-2 text-[0.9375rem]"><Avatar resident={resident} className="size-6" /><span className="ml-0.5">{t.person.isNew}</span></p>
          )}
        </div>
      </div>
      <div className={wide ? 'self-center' : ''}>
        {status ? (
          <p className="text-lead">
            <span aria-hidden="true">{STATUS_EMOJI[status.kind]} </span>
            <strong className="font-semibold">{status.coming ? t.coming : t.statusLong[status.kind]}</strong>
            {status.note && <span className="block">“{say(status.note)}”</span>}
            <span className="block text-small text-soft">{t.time.left(status.expiresAt - now)}</span>
          </p>
        ) : (
          <p className="text-soft">{t.person.lightOff}</p>
        )}
      </div>
      <div>
        <h4 className="mb-2 text-small text-soft">{t.person.openFor}</h4>
        {resident.tags.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {resident.tags.map((tag) => <li key={tag} className="rounded-full bg-sky px-3 py-1.5 text-[0.9375rem]">{t.tags[tag]}</li>)}
          </ul>
        ) : <p>{t.person.nothing}</p>}
      </div>
      <div>
        <h4 className="mb-2 text-small text-soft">{t.person.help}</h4>
        <p className="first-letter:uppercase">{help || t.person.nothing}</p>
      </div>
      {(onMap || isMe) && (
        <div className="flex flex-wrap gap-2">
          {onMap && !hidden && <Button kind="outline" onClick={onMap}>{t.person.onMap}</Button>}
          {isMe && onMap && <Button kind="outline" onClick={() => go('/jij')}>{t.person.edit}</Button>}
        </div>
      )}
    </div>
  )
}

/** Inhoud van het paneel voor een kamer, met of zonder bewoner. */
export function RoomDetails({ room, wide, onMap }: { room: RoomId; wide?: boolean; onMap?: () => void }) {
  const resident = useData().residents.find((r) => r.room === room)
  const { t } = useText()
  if (resident) return <Person resident={resident} wide={wide} onMap={onMap} />
  return (
    <div className="max-w-md">
      <h3 className="text-head">{room}</h3>
      <p className="mt-2">{t.building.noProfile}.</p>
      <p className="text-soft">{t.building.noProfileText}</p>
    </div>
  )
}
