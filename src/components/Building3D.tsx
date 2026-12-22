import { Suspense, lazy, useState } from 'react'
import type { RoomId } from '../data/building'
import { isNew } from '../data/rules'
import { useData, useLights, useNow, useText } from '../lib/hooks'
import { Facade } from './Facade'

const BuildingCanvas = lazy(() => import('../three/BuildingCanvas'))

/** Het gebouw in avondlicht. Zonder WebGL blijft de getekende gevel staan. */
export function Building3D({ intro, myRoom, onPick, className = '' }: { intro?: boolean; myRoom?: string; onPick?: (target: RoomId | 'festus') => void; className?: string }) {
  const lights = useLights()
  const { residents } = useData()
  const now = useNow()
  const { t } = useText()
  const [failed, setFailed] = useState(false)
  const lit = new Set(lights.map((l) => l.resident.room))
  const festusLit = lights.some((l) => l.status.kind === 'festus' && !l.status.coming)
  const drawing = (
    <div className="absolute inset-0 flex items-end justify-center bg-navy px-5">
      <Facade night lit={lit} festusLit={festusLit} myRoom={myRoom} fresh={new Set(residents.filter((r) => isNew(r, now)).map((r) => r.room))} className="aspect-[520/398] h-[70%]" />
    </div>
  )
  return (
    <div className={`overflow-hidden bg-navy ${className}`}>
      {failed ? drawing : (
        <Suspense fallback={null}>
          <BuildingCanvas lit={lit} myRoom={myRoom} festusLit={festusLit} intro={intro} label={`${t.building.image}. ${t.home.lights(lights.length)}.`} onPick={onPick} onFail={() => setFailed(true)} />
        </Suspense>
      )}
    </div>
  )
}
