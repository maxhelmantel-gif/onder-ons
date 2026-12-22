import { useState } from 'react'
import { Facade } from '../components/Facade'
import { FloorPlan } from '../components/FloorPlan'
import { RoomDetails } from '../components/Person'
import { Button, Chip, Field, Sheet } from '../components/ui'
import { FLOORS, floorOf, isRoom, type HallId, type RoomId } from '../data/building'
import { isNew } from '../data/rules'
import { store } from '../data/store'
import { TAGS, type Tag } from '../data/types'
import { go, useData, useLights, useMe, useNow, useText, useUi } from '../lib/hooks'

export function Building({ param }: { param: string }) {
  const data = useData()
  const me = useMe()
  const now = useNow()
  const lights = useLights()
  const { t } = useText()
  const ui = useUi()
  const startRoom = isRoom(param) ? param : null
  const startFloor = startRoom ? floorOf(startRoom) : FLOORS.find((f) => String(f) === param) ?? floorOf(me.room)
  const [view, setView] = useState<{ floor: number; direction: 'up' | 'down' | null }>({ floor: startFloor, direction: null })
  const [room, setRoom] = useState<RoomId | null>(startRoom)
  const [tag, setTag] = useState<Tag | null>(null)
  const [naming, setNaming] = useState<HallId | null>(null)

  const matches = tag ? data.residents.filter((r) => r.tags.includes(tag)) : null
  const match = matches && new Set(matches.map((r) => r.room))
  const lit = new Set(lights.map((l) => l.resident.room))
  const onFloor = lights.filter((l) => floorOf(l.resident.room) === view.floor).length

  function toFloor(floor: number) {
    if (floor === view.floor) return
    setView({ floor, direction: floor > view.floor ? 'up' : 'down' })
    setRoom(null)
  }
  function openRoom(id: RoomId) {
    setRoom(id)
    // Op brede schermen staat het paneel onder de plattegrond, anders komt het als onderblad.
    if (!window.matchMedia('(min-width: 1024px)').matches) ui.openRoom(id)
  }

  return (
    <div>
      <h1 className="text-title md:text-[2.5rem]">{t.building.title}</h1>
      <div className="mt-5 lg:flex lg:items-baseline lg:gap-5">
        <h2 id="filter" className="mb-2 font-sans text-base font-semibold tracking-normal whitespace-nowrap">{t.building.filter}</h2>
        <div role="group" aria-labelledby="filter" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          {TAGS.map((x) => <Chip key={x} on={tag === x} className="shrink-0" onClick={() => setTag(tag === x ? null : x)}>{t.tags[x]}</Chip>)}
        </div>
      </div>
      <p className="mt-2 min-h-6 text-[0.9375rem]" aria-live="polite">
        {matches && <><strong className="font-semibold">{t.building.matches(matches.length)}</strong>{matches.length > 0 && <span className="text-soft">: {matches.map((r) => r.name).join(', ')}</span>}</>}
      </p>

      <div className="mt-4 grid gap-x-10 gap-y-7 lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)] xl:gap-x-14">
        <div className="mx-auto w-full max-w-[26rem] lg:pt-12">
          <Facade
            lit={lit}
            fresh={new Set(data.residents.filter((r) => isNew(r, now)).map((r) => r.room))}
            myRoom={me.room}
            match={match}
            festusLit={lights.some((l) => l.status.kind === 'festus' && !l.status.coming)}
            floor={view.floor}
            onFloor={toFloor}
            onFestus={() => go('/festus')}
          />
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-small text-soft">
            <li className="flex items-center gap-2"><Mini className="border-navy bg-sun" />{t.building.legendLight}</li>
            {match && <li className="flex items-center gap-2"><Mini className="border-navy bg-navy" />{t.building.legendMatch}</li>}
            <li className="flex items-center gap-2"><Mini className="border-edge bg-[#cfd9ec] outline-2 outline-offset-1 outline-navy" />{t.building.legendYou}</li>
          </ul>
        </div>

        <section className="min-w-0" aria-label={t.building.floor(view.floor)}>
          <div className="mb-3 flex items-baseline justify-between gap-4" aria-live="polite">
            <h2 className="text-head">{t.building.floor(view.floor)}</h2>
            <p className="text-[0.9375rem] text-soft">{t.building.lightsOn(onFloor)}</p>
          </div>
          <FloorPlan floor={view.floor} direction={view.direction} onFloor={toFloor} selected={room} onRoom={openRoom} match={match} onFestus={() => go('/festus')} onNameHall={setNaming} />
          <div className="mt-8 hidden min-h-56 lg:block" aria-live="polite">
            {room ? <RoomDetails room={room} wide /> : <p className="text-soft"><span className="font-semibold text-navy">{t.building.pick}.</span> {t.building.pickText}</p>}
          </div>
        </section>
      </div>
      {naming && <HallSheet hall={naming} onClose={() => setNaming(null)} />}
    </div>
  )
}

const Mini = ({ className }: { className: string }) => <span aria-hidden="true" className={`h-4 w-2.5 rounded-[3px] border ${className}`} />

function HallSheet({ hall, onClose }: { hall: HallId; onClose: () => void }) {
  const data = useData()
  const { t } = useText()
  const ui = useUi()
  const [name, setName] = useState(data.hallNames[hall] ?? '')
  return (
    <Sheet title={data.hallNames[hall] ? t.building.renameHall : t.building.nameHall} onClose={onClose}>
      <form
        className="mt-2 space-y-5"
        onSubmit={(e) => {
          e.preventDefault()
          void store.nameHall(hall, name).then(() => ui.toast(name.trim() ? t.building.hallSaved : t.building.hallCleared))
          onClose()
        }}
      >
        <p className="text-soft">{t.building.hallText}</p>
        <Field label={`${t.building.floor(Number(hall[0]))}, ${t.building.side[hall[1] as 'L' | 'R'].toLowerCase()}`}>
          {(p) => <input {...p} className="field font-round text-lead! font-bold" value={name} maxLength={18} placeholder={t.building.hallPlaceholder} onChange={(e) => setName(e.target.value)} />}
        </Field>
        <Button type="submit" className="w-full">{t.save}</Button>
      </form>
    </Sheet>
  )
}
