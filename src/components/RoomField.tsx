import { floorOf, parseRoom, sideOf } from '../data/building'
import { useText } from '../lib/hooks'
import { Facade } from './Facade'
import { Field } from './ui'

/** Kamernummer intikken. Zodra het klopt, gaat je raam aan in de tekening. */
export function RoomField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: boolean }) {
  const { t } = useText()
  const room = parseRoom(value)
  return (
    <div className="grid items-start gap-x-12 gap-y-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div>
        <Field label={t.welcome.room} error={error ? t.welcome.noRoom : null}>
          {(p) => <input {...p} className="field font-round text-head! font-bold" value={value} inputMode="numeric" autoComplete="off" maxLength={9} placeholder="214" onChange={(e) => onChange(e.target.value)} />}
        </Field>
        <p className="mt-2 min-h-6 text-[0.9375rem] text-soft" aria-live="polite">{room && t.welcome.roomFound(floorOf(room), sideOf(room))}</p>
      </div>
      <Facade lit={new Set(room ? [room] : [])} myRoom={room ?? undefined} className="mx-auto max-w-[24rem]" />
    </div>
  )
}
