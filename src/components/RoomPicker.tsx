import { useState } from 'react'
import { FLOORS, floorOf, type RoomId } from '../data/building'
import { useText } from '../lib/hooks'
import { FloorPlan } from './FloorPlan'

export function RoomPicker({ value, onChange }: { value: RoomId | null; onChange: (room: RoomId) => void }) {
  const { t } = useText()
  const [view, setView] = useState<{ floor: number; direction: 'up' | 'down' | null }>({ floor: value ? floorOf(value) : 2, direction: null })
  const goTo = (floor: number) => setView((v) => (floor === v.floor ? v : { floor, direction: floor > v.floor ? 'up' : 'down' }))
  return (
    <div>
      <div className="mb-3 flex items-center gap-2" role="group" aria-label={t.building.floorShort}>
        <span className="mr-1 text-[0.9375rem]">{t.building.floorShort}</span>
        {[...FLOORS].reverse().map((f) => (
          <button key={f} type="button" aria-pressed={view.floor === f} onClick={() => goTo(f)} className={`size-11 rounded-lg font-round text-lead font-bold transition-colors duration-200 ${view.floor === f ? 'bg-navy text-white' : 'bg-sky hover:bg-sky-2'}`}>{f}</button>
        ))}
      </div>
      <FloorPlan picking floor={view.floor} direction={view.direction} onFloor={goTo} selected={value} onRoom={onChange} />
    </div>
  )
}
