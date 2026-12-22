import { ChevronDown, ChevronUp, Pencil } from 'lucide-react'
import { FESTUS_FLOOR, FLOORS, hallId, hallOf, hallPlan, type HallId, type RoomId, type Side } from '../data/building'
import { isLit, isNew } from '../data/rules'
import { useData, useNow, useText } from '../lib/hooks'
import { STATUS_EMOJI, hallLabel } from '../lib/i18n'
import { Avatar } from './Avatar'

interface Props {
  floor: number
  direction: 'up' | 'down' | null
  onFloor: (floor: number) => void
  selected: RoomId | null
  onRoom: (room: RoomId) => void
  match?: Set<string> | null
  /** Kamer kiezen: bewoonde kamers zijn niet te kiezen. */
  picking?: boolean
  onFestus?: () => void
  onNameHall?: (hall: HallId) => void
}

/** Bed, bureau en stoel zoals op een bouwtekening. */
function Furniture({ flip }: { flip: boolean }) {
  return (
    <svg viewBox="0 0 48 60" className={`mx-auto h-[3.1rem] max-w-full md:h-[3.75rem] ${flip ? '-scale-y-100' : ''}`} fill="none" stroke="#b4c1de" strokeWidth="1.3" aria-hidden="true">
      <rect x="6" y="4" width="17" height="34" rx="2" /><path d="M6 14h17" /><rect x="9" y="6.5" width="11" height="5" rx="1.5" />
      <rect x="31" y="6" width="11" height="22" rx="1.5" /><circle cx="27.5" cy="20" r="3.5" />
      <path d="M6 48h14v7H6zM13 48v7" />
    </svg>
  )
}

/** Deuropening met draaicirkel, op de muur tussen kamer en gang. */
function Door({ side }: { side: 'top' | 'bottom' }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`pointer-events-none absolute right-1.5 z-10 size-5 ${side === 'top' ? '-bottom-[1.5px]' : '-top-[1.5px] -scale-y-100'}`}
      aria-hidden="true"
    >
      <path d="M2 19h16" stroke="var(--color-sky)" strokeWidth="3.5" />
      <path d="M2 19V3" stroke="var(--color-navy)" strokeWidth="1.5" />
      <path d="M2 3a16 16 0 0 1 16 16" stroke="var(--color-edge)" strokeWidth="1" fill="none" />
    </svg>
  )
}

export function FloorPlan({ floor, direction, onFloor, selected, onRoom, match, picking, onFestus, onNameHall }: Props) {
  const data = useData()
  const now = useNow()
  const { t } = useText()
  const left = hallPlan(floor, 'L')
  const right = hallPlan(floor, 'R')
  const mine = data.residents.find((r) => r.id === data.meId)
  const myHall = !picking && mine ? hallOf(mine.room) : null
  const inFestus = data.residents.filter((r) => {
    const s = data.statuses[r.id]
    return isLit(s, now) && s.kind === 'festus' && !s.coming
  })

  const room = (id: RoomId, row: 'top' | 'bottom') => {
    const resident = data.residents.find((r) => r.room === id && !(picking && r.id === data.meId))
    const status = resident && data.statuses[resident.id]
    const lit = !picking && isLit(status, now)
    const isMe = !picking && resident?.id === data.meId
    const chosen = selected === id
    const faded = match ? !match.has(id) : false
    const label = [
      t.building.room(id),
      resident ? (picking ? t.welcome.taken : resident.name) : picking ? '' : t.building.noProfile,
      isMe ? t.person.you : '',
      resident && !picking && isNew(resident, now) ? t.person.isNew : '',
      lit && status ? (status.coming ? t.coming : t.statusLong[status.kind]) : '',
    ].filter(Boolean).join(', ')
    return (
      <div key={id} className={`relative ${row === 'top' ? 'border-b-[1.5px]' : 'border-t-[1.5px]'} border-navy not-first:border-l-[1.5px]`}>
        <button
          type="button"
          aria-label={label}
          aria-pressed={chosen}
          disabled={picking && !!resident}
          onClick={() => onRoom(id)}
          className={`relative flex h-28 w-full flex-col items-center overflow-hidden px-0.5 transition-colors duration-200 -outline-offset-3 md:h-32 ${row === 'top' ? 'justify-start pt-2.5 pb-5' : 'justify-end pt-5 pb-2.5'} ${
            chosen ? (picking ? 'bg-navy text-white' : 'bg-sky-2') : lit ? 'bg-glow' : 'bg-white enabled:hover:bg-sky'
          }`}
        >
          {/* het raam in de buitenmuur */}
          <span className={`absolute inset-x-[22%] h-1.5 border-x-[1.5px] border-navy ${row === 'top' ? 'top-0 border-b-[1.5px]' : 'bottom-0 border-t-[1.5px]'} ${lit ? 'bg-sun' : 'bg-white'}`} />
          <span className={`flex w-full flex-1 flex-col items-center justify-center gap-1 transition-opacity duration-200 ${faded ? 'opacity-25' : ''}`}>
            {resident && !picking ? (
              <>
                <span className={`relative rounded-full ${isMe ? 'ring-2 ring-navy ring-offset-2' : ''}`}>
                  <Avatar resident={resident} className="size-9 md:size-11" />
                  {lit && status && <span className="absolute -right-2 -bottom-1.5 text-base leading-none" aria-hidden="true">{STATUS_EMOJI[status.kind]}</span>}
                </span>
                <span className={`max-w-full truncate text-[0.75rem] leading-tight font-semibold md:text-[0.875rem] ${isMe ? 'mt-0.5' : ''}`}>
                  {isMe ? t.building.you : resident.name}
                </span>
              </>
            ) : picking ? (
              resident ? (
                <span className="grayscale opacity-40"><Avatar resident={{ ...resident, newSince: undefined }} className="size-8" /></span>
              ) : (
                <span className="font-round text-head font-bold">{id.slice(3)}</span>
              )
            ) : (
              <Furniture flip={row === 'bottom'} />
            )}
          </span>
        </button>
        <Door side={row} />
      </div>
    )
  }

  const corridor = (side: Side) => {
    const hall = hallId(floor, side)
    const named = !!data.hallNames[hall]
    return (
      <div className={`flex min-w-0 flex-1 items-center gap-0.5 px-2 md:px-3 ${side === 'R' ? 'justify-end text-right' : ''}`}>
        <span className={`truncate text-[0.875rem] md:text-base ${named ? 'font-round font-bold' : 'text-soft'}`}>{hallLabel(hall, data.hallNames, t)}</span>
        {hall === myHall && onNameHall && (
          <button type="button" onClick={() => onNameHall(hall)} aria-label={named ? t.building.renameHall : t.building.nameHall} className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-sky-2">
            <Pencil size={16} strokeWidth={1.75} />
          </button>
        )}
      </div>
    )
  }

  const top = FLOORS[0]
  const bottom = FLOORS[FLOORS.length - 1]
  const liftButton = 'grid h-11 w-full place-items-center -outline-offset-3 enabled:hover:bg-navy-2 disabled:opacity-30'
  const showFestus = floor === FESTUS_FLOOR && !picking && onFestus

  return (
    <div className="@container">
      <div className={`flex flex-col ${showFestus ? '@2xl:flex-row' : ''}`}>
        <div className="min-w-0 flex-1 overflow-hidden rounded-lg border-[3px] border-navy bg-sky">
          <div key={floor} className={direction === 'up' ? 'floor-up' : direction === 'down' ? 'floor-down' : ''}>
            <div className="grid grid-cols-[minmax(0,1fr)_3.0625rem_minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_4rem_minmax(0,1fr)]">
              <div className="grid grid-cols-3">{left.top.map((r) => room(r, 'top'))}</div>
              {/* lift, op de tekening een kruis in een schacht */}
              <div className="flex flex-col items-center justify-between border-x-[1.5px] border-b-[1.5px] border-navy bg-navy text-white">
                <button type="button" className={liftButton} disabled={floor === top} onClick={() => onFloor(floor + 1)} aria-label={t.building.up}><ChevronUp size={22} strokeWidth={1.75} /></button>
                <span className="font-round text-lead leading-none font-bold" aria-hidden="true">{floor}</span>
                <button type="button" className={liftButton} disabled={floor === bottom} onClick={() => onFloor(floor - 1)} aria-label={t.building.down}><ChevronDown size={22} strokeWidth={1.75} /></button>
              </div>
              <div className="grid grid-cols-3">{right.top.map((r) => room(r, 'top'))}</div>
            </div>
            <div className="flex h-12 items-center">{corridor('L')}{corridor('R')}</div>
            <div className="grid grid-cols-[minmax(0,1fr)_3.0625rem_minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_4rem_minmax(0,1fr)]">
              <div className="grid grid-cols-3">{left.bottom.map((r) => room(r, 'bottom'))}</div>
              {/* trappenhuis */}
              <div className="border-x-[1.5px] border-t-[1.5px] border-navy bg-white bg-[repeating-linear-gradient(to_bottom,transparent_0_9px,#b4c1de_9px_10.5px)]" aria-hidden="true">
                <div className="mx-auto h-full w-[1.5px] bg-[#b4c1de]" />
              </div>
              <div className="grid grid-cols-3">{right.bottom.map((r) => room(r, 'bottom'))}</div>
            </div>
          </div>
        </div>

        {showFestus && (
          <button
            type="button"
            onClick={onFestus}
            className={`relative mx-auto -mt-[3px] flex min-h-24 w-3/4 items-center gap-4 rounded-b-lg border-[3px] border-navy px-4 py-3 text-left @2xl:mx-0 @2xl:mt-0 @2xl:-ml-[3px] @2xl:w-40 @2xl:flex-col @2xl:justify-center @2xl:self-stretch @2xl:rounded-l-none @2xl:rounded-r-lg @2xl:text-center ${inFestus.length ? 'bg-glow' : 'bg-white hover:bg-sky'}`}
          >
            <svg viewBox="0 0 90 60" className="w-20 shrink-0 @2xl:w-28" fill="none" stroke="var(--color-navy)" strokeWidth="1.5" aria-hidden="true">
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
    </div>
  )
}
