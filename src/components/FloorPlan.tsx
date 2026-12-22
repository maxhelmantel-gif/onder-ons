import { ChevronDown, ChevronUp, Pencil } from 'lucide-react'
import { useState } from 'react'
import { FESTUS_FLOOR, FLOORS, SIDES, hallId, hallOf, hallPlan, sideOf, type HallId, type RoomId, type Side } from '../data/building'
import { isLit, isNew } from '../data/rules'
import { useData, useMe, useNow, useText } from '../lib/hooks'
import { STATUS_EMOJI, hallLabel } from '../lib/i18n'
import { Avatar } from './Avatar'

interface Props {
  floor: number
  direction: 'up' | 'down' | null
  onFloor: (floor: number) => void
  selected: RoomId | null
  onRoom: (room: RoomId) => void
  match?: Set<string> | null
  onFestus: () => void
  onNameHall: (hall: HallId) => void
}

/**
 * Een verdieping met twee gangen van vijftien kamers. Smal: één gang tegelijk,
 * van boven naar beneden met de kamers links en rechts. Breed: beide gangen
 * liggend onder elkaar, met de lift ertussen.
 */
export function FloorPlan({ floor, direction, onFloor, selected, onRoom, match, onFestus, onNameHall }: Props) {
  const data = useData()
  const me = useMe()
  const now = useNow()
  const { t } = useText()
  const [side, setSide] = useState<Side>(sideOf(selected ?? me.room))
  const byRoom = new Map(data.residents.map((r) => [r.room, r]))
  const litIn = (rooms: RoomId[]) => rooms.filter((id) => { const r = byRoom.get(id); return r && isLit(data.statuses[r.id], now) }).length
  const inFestus = data.residents.filter((r) => {
    const s = data.statuses[r.id]
    return isLit(s, now) && s.kind === 'festus' && !s.coming
  })

  const room = (id: RoomId, row: 'top' | 'bottom') => {
    const resident = byRoom.get(id)
    const status = resident && data.statuses[resident.id]
    const lit = isLit(status, now)
    const isMe = resident?.id === data.meId
    const chosen = selected === id
    const label = [
      t.building.room(id),
      resident ? resident.name : t.building.noProfile,
      isMe ? t.person.you : '',
      resident && isNew(resident, now) ? t.person.isNew : '',
      lit && status ? (status.coming ? t.coming : t.statusLong[status.kind]) : '',
    ].filter(Boolean).join(', ')
    return (
      <button
        key={id}
        type="button"
        aria-label={label}
        aria-pressed={chosen}
        onClick={() => onRoom(id)}
        className={`relative flex h-14 min-w-0 items-center gap-2.5 overflow-hidden px-3 text-left transition-colors duration-200 -outline-offset-3 @xl:h-[6.5rem] @xl:flex-col @xl:justify-center @xl:gap-1 @xl:px-0.5 @xl:text-center ${
          row === 'bottom' ? 'flex-row-reverse text-right @xl:flex-col' : ''
        } ${chosen ? 'bg-sky-2' : lit ? 'bg-glow' : 'bg-white hover:bg-sky'}`}
      >
        {/* het raam in de buitenmuur */}
        <span className={`absolute inset-y-[24%] w-1.5 border-[1.5px] border-navy @xl:inset-x-[24%] @xl:inset-y-auto @xl:h-1.5 @xl:w-auto ${row === 'top' ? '-left-[1.5px] @xl:-top-[1.5px]' : '-right-[1.5px] @xl:-bottom-[1.5px]'} ${lit ? 'bg-sun' : 'bg-white'}`} />
        <span className={`contents ${match && !match.has(id) ? '*:opacity-25' : ''}`}>
          {resident ? (
            <>
              <span className={`relative shrink-0 rounded-full ${isMe ? 'ring-2 ring-navy ring-offset-2' : ''}`}>
                <Avatar resident={resident} className="size-9" />
                {lit && status && <span className="absolute -right-2 -bottom-1.5 text-base leading-none" aria-hidden="true">{STATUS_EMOJI[status.kind]}</span>}
              </span>
              <span className={`min-w-0 leading-tight @xl:w-full ${isMe ? '@xl:mt-0.5' : ''}`}>
                <span className="block truncate text-[0.875rem] font-semibold">{isMe ? t.building.you : resident.name}</span>
                <span className="block text-[0.75rem] text-soft">{id}</span>
              </span>
            </>
          ) : (
            <span className="font-round text-[0.9375rem] text-soft">{id}</span>
          )}
        </span>
      </button>
    )
  }

  const hall = (s: Side) => {
    const id = hallId(floor, s)
    const { top, bottom } = hallPlan(floor, s)
    const named = !!data.hallNames[id]
    const mine = hallOf(me.room) === id
    // zeven kamers tegenover acht: naast de lift blijft een vak over voor het trappenhuis
    const stairs = <span key="trap" aria-hidden="true" className="bg-white bg-[repeating-linear-gradient(to_right,transparent_0_9px,#b4c1de_9px_10.5px)]" />
    const fill = (rooms: RoomId[], row: 'top' | 'bottom') => {
      const cells = rooms.map((r) => room(r, row))
      return rooms.length === 8 ? cells : s === 'L' ? [...cells, stairs] : [stairs, ...cells]
    }
    return (
      <div
        key={id}
        className={`${s === side ? 'grid' : 'hidden @xl:grid'} grid-flow-col grid-cols-[minmax(0,1fr)_2.75rem_minmax(0,1fr)] grid-rows-8 gap-[1.5px] border-[3px] border-navy bg-navy @xl:grid-flow-row @xl:grid-cols-8 @xl:grid-rows-none ${s === 'L' ? 'rounded-b-lg @xl:rounded-t-lg @xl:rounded-b-none' : 'rounded-b-lg'}`}
      >
        {fill(top, 'top')}
        <div className="row-span-8 flex flex-col items-center justify-center gap-1 bg-sky py-3 @xl:col-span-8 @xl:row-span-1 @xl:h-11 @xl:flex-row @xl:justify-start @xl:px-3 @xl:py-0">
          <span className={`[writing-mode:vertical-rl] @xl:[writing-mode:horizontal-tb] ${named ? 'font-round font-bold' : 'text-soft'}`}>{hallLabel(id, data.hallNames, t)}</span>
          {mine && (
            <button type="button" onClick={() => onNameHall(id)} aria-label={named ? t.building.renameHall : t.building.nameHall} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-sky-2">
              <Pencil size={16} strokeWidth={1.75} />
            </button>
          )}
        </div>
        {fill(bottom, 'bottom')}
      </div>
    )
  }

  const liftButton = 'grid size-11 shrink-0 place-items-center rounded-lg enabled:hover:bg-navy-2 disabled:opacity-30'
  const lift = (
    <div className="flex items-center justify-center gap-2 bg-navy text-white">
      <button type="button" className={liftButton} disabled={floor === FLOORS[FLOORS.length - 1]} onClick={() => onFloor(floor - 1)} aria-label={t.building.down}><ChevronDown size={22} strokeWidth={1.75} /></button>
      <span className="min-w-14 text-center font-round font-bold" aria-hidden="true">{t.building.lift} {floor}</span>
      <button type="button" className={liftButton} disabled={floor === FLOORS[0]} onClick={() => onFloor(floor + 1)} aria-label={t.building.up}><ChevronUp size={22} strokeWidth={1.75} /></button>
    </div>
  )

  return (
    <div className="@container">
      <div className="@xl:hidden">
        <div role="group" aria-label={t.building.halls} className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-sky p-1">
          {SIDES.map((s) => {
            const { top, bottom } = hallPlan(floor, s)
            const n = litIn([...top, ...bottom])
            return (
              <button key={s} type="button" aria-pressed={s === side} onClick={() => setSide(s)} className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 text-[0.9375rem] font-semibold ${s === side ? 'bg-navy text-white' : 'hover:bg-sky-2'}`}>
                {hallLabel(hallId(floor, s), data.hallNames, t)}
                {n > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-sun px-1 text-[0.75rem] text-navy">{n}</span>}
              </button>
            )
          })}
        </div>
        <div className="overflow-hidden rounded-t-lg">{lift}</div>
      </div>
      <div key={floor} className={direction === 'up' ? 'floor-up' : direction === 'down' ? 'floor-down' : ''}>
        {hall('L')}
        <div className="hidden @xl:block">{lift}</div>
        {hall('R')}
      </div>
      {floor === FESTUS_FLOOR && (
        <button
          type="button"
          onClick={onFestus}
          className={`mx-auto -mt-[3px] flex min-h-20 w-3/4 items-center gap-5 rounded-b-lg border-[3px] border-navy px-5 py-3 text-left @xl:mr-8 @xl:w-80 ${inFestus.length ? 'bg-glow' : 'bg-white hover:bg-sky'}`}
        >
          <svg viewBox="0 0 90 60" className="w-20 shrink-0" fill="none" stroke="var(--color-navy)" strokeWidth="1.5" aria-hidden="true">
            <rect x="22" y="20" width="46" height="20" rx="4" fill="#fff" />
            {[30, 45, 60].map((x) => <g key={x}><circle cx={x} cy="13" r="4" fill="#fff" /><circle cx={x} cy="47" r="4" fill="#fff" /></g>)}
            <path d="M3 14h9v32H3zM12 14v32M3 30h9M80 14h7v32h-7z" />
          </svg>
          <span>
            <span className="block font-round text-lead font-bold">Festus</span>
            <span className="block text-small">{t.festus.here(inFestus.length)}</span>
          </span>
        </button>
      )}
    </div>
  )
}
