import { useId } from 'react'
import { FLOORS, roomsInHall } from '../data/building'
import { useText } from '../lib/hooks'

const W = 520
const H = 398
const LEFT = 30
const RIGHT = 406
const TOP = 36
const FLOOR_H = 71
/** Bovenkant van de winkelplint, waar verdieping 1 op staat. */
const DECK = TOP + FLOORS.length * FLOOR_H
const GROUND = DECK + 42
/** Onderkant van het dak: verdieping 3 en 4 zitten erin. */
const ROOF = TOP + 2 * FLOOR_H
const MID = (LEFT + RIGHT) / 2
const SHAFT = 38
const ANNEX_H = 50

const floorTop = (floor: number) => TOP + (FLOORS[0] - floor) * FLOOR_H
const seed = (room: string) => [...room].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7)

interface Props {
  lit: Set<string>
  fresh?: Set<string>
  myRoom?: string
  /** Bij een filter: alleen deze kamers tellen mee. */
  match?: Set<string> | null
  festusLit?: boolean
  floor?: number
  liftAt?: number
  onFloor?: (floor: number) => void
  onFestus?: () => void
  night?: boolean
  /** Lichten gaan één voor één aan bij het laden. */
  stagger?: boolean
  className?: string
}

/** Doorsnede van het gebouw. Elk raam is een kamer; licht aan is open voor gezelschap. */
export function Facade({ lit, fresh, myRoom, match, festusLit, floor, liftAt, onFloor, onFestus, night, stagger, className = '' }: Props) {
  const { t } = useText()
  const pct = (n: number, of: number) => `${(n / of) * 100}%`
  const order = [...lit]
  const clip = useId()

  const pane = (room: string, x: number, y: number) => {
    const s = seed(room)
    const on = lit.has(room)
    const hit = match?.has(room)
    const mine = room === myRoom
    return (
      <g key={room} transform={`translate(${x} ${y})`} opacity={match && !hit ? 0.3 : 1}>
        {Number(room[0]) > 2 && <rect x="-3.5" y="-5" width="26" height="43" rx="3" fill="var(--wall)" stroke="var(--wall-line)" strokeWidth="1.2" />}
        <path className="pane" d="M0 36V3a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v33Z" fill={hit && !on ? 'var(--color-navy)' : 'var(--pane)'} stroke="var(--pane-line)" strokeWidth="1.2" />
        {on && (
          <path
            className="light-on"
            style={stagger ? { animationDelay: `${300 + order.indexOf(room) * 170}ms` } : undefined}
            d="M0 36V3a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v33Z"
            fill="var(--color-sun)"
            stroke={night ? 'var(--color-sun)' : 'var(--color-navy)'}
            strokeWidth="1.4"
          />
        )}
        {s % 5 === 0 && <path d="M6 36v-5h7v5ZM9.5 31c-5-2-5-7-4-9 3 1 4 4 4 9 0-5 1-9 4-10 1 3 0 8-4 10Z" fill={on ? 'var(--color-navy)' : 'var(--thing)'} />}
        {s % 5 === 2 && <path d="M1 3q0-2 2-2h5C8 14 5 22 1 25Z" fill={on ? '#fff3cf' : 'var(--thing)'} opacity="0.7" />}
        {s % 11 === 3 && <path d="M7 36c-1-6 1-8 2-9l-.5-4 2.5 2h1.5l2.5-2-.3 4.5c1 2 .8 6 .3 8.5Z" fill={on ? 'var(--color-navy)' : 'var(--thing)'} />}
        <path d="M-2 36.5h23" stroke="var(--wall-line)" strokeWidth="1.6" strokeLinecap="round" />
        {mine && <path d="M-5 39V0a5 5 0 0 1 5-5h19a5 5 0 0 1 5 5v39" fill="none" stroke={night ? '#fff' : 'var(--color-navy)'} strokeWidth="2.4" strokeLinecap="round" />}
        {fresh?.has(room) && (
          <g>
            <rect x="-5" y="-4" width="4" height="4" rx="1" fill="#e5988a" transform="rotate(20)" />
            <rect x="8" y="-8" width="3.5" height="5" rx="1" fill="var(--color-sun)" transform="rotate(-12 8 -8)" />
            <rect x="19" y="-5" width="4" height="4" rx="2" fill="#7fb08b" />
            <rect x="22" y="6" width="3" height="5" rx="1" fill="#7f9fd8" transform="rotate(25 22 6)" />
            <rect x="-6" y="7" width="3" height="5" rx="1" fill="#7f9fd8" transform="rotate(-20 -6 7)" />
          </g>
        )}
      </g>
    )
  }

  return (
    <div className={`facade relative ${night ? 'night' : ''} ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden="true">
        {/* bol zinken dak met dakkapellen, twee lagen steen, glazen middenstuk */}
        <path d={`M${LEFT} ${ROOF}V${TOP + 26}Q${LEFT} ${TOP - 8} ${LEFT + 40} ${TOP - 8}H${RIGHT - 40}Q${RIGHT} ${TOP - 8} ${RIGHT} ${TOP + 26}V${ROOF}Z`} fill="var(--roof)" stroke="var(--wall-line)" strokeWidth="2" />
        <rect x={LEFT} y={ROOF} width={RIGHT - LEFT} height={DECK - ROOF} fill="var(--wall)" stroke="var(--wall-line)" strokeWidth="2" />
        <path d={`M${MID - SHAFT / 2 - 5} ${DECK}V${TOP - 22}h${SHAFT + 10}V${DECK}Z`} fill="var(--wall)" stroke="var(--wall-line)" strokeWidth="2" strokeLinejoin="round" />
        {floor && <rect x={LEFT - 3} y={floorTop(floor) + 1} width={RIGHT - LEFT + 6} height={FLOOR_H - 2} rx="6" fill={night ? '#1c3cae' : '#fff'} stroke="var(--wall-line)" strokeWidth="2.4" />}
        <path d={`M${LEFT} ${floorTop(3)}H${RIGHT}M${LEFT} ${floorTop(1)}H${RIGHT}`} stroke="var(--wall-line)" strokeWidth="1.2" opacity="0.55" />

        {/* plint met winkelruiten */}
        <rect x={LEFT} y={DECK} width={RIGHT - LEFT} height={GROUND - DECK} fill="var(--wall)" stroke="var(--wall-line)" strokeWidth="2" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={LEFT + 12 + i * 41} y={DECK + 11} width="31" height={GROUND - DECK - 11} fill="var(--pane)" stroke="var(--pane-line)" strokeWidth="1.2" />
        ))}

        {/* Festus: de lage aanbouw van golfplaat */}
        <rect x={RIGHT} y={GROUND - ANNEX_H} width="104" height={ANNEX_H} fill="var(--wall)" stroke="var(--wall-line)" strokeWidth="2" />
        <path d={Array.from({ length: 12 }, (_, i) => `M${RIGHT + 8 + i * 8} ${GROUND - ANNEX_H + 3}V${GROUND - 1}`).join('')} stroke="var(--wall-line)" strokeWidth="1" opacity="0.4" />
        <path d={`M${RIGHT - 1} ${GROUND - ANNEX_H}h108`} stroke="var(--wall-line)" strokeWidth="4" strokeLinecap="round" />
        <rect className="pane" x={RIGHT + 12} y={GROUND - 41} width="80" height="34" rx="3" fill={festusLit ? 'var(--color-sun)' : 'var(--pane)'} stroke={festusLit && !night ? 'var(--color-navy)' : 'var(--pane-line)'} strokeWidth="1.4" />
        <g stroke={festusLit ? 'var(--color-navy)' : 'var(--thing)'} strokeWidth="2" strokeLinecap="round" fill="none">
          <path d={`M${RIGHT + 24} ${GROUND - 17}h56M${RIGHT + 31} ${GROUND - 17}v9M${RIGHT + 73} ${GROUND - 17}v9`} />
          <path d={`M${RIGHT + 38} ${GROUND - 41}v7m-5 4a5 5 0 0 1 10 0ZM${RIGHT + 66} ${GROUND - 41}v7m-5 4a5 5 0 0 1 10 0Z`} strokeWidth="1.5" />
        </g>

        {/* liftschacht */}
        <rect x={MID - SHAFT / 2} y={TOP} width={SHAFT} height={DECK - TOP} fill="var(--shaft)" stroke="var(--wall-line)" strokeWidth="1.6" />
        <clipPath id={clip}><rect x={MID - SHAFT / 2} y={TOP} width={SHAFT} height={DECK - TOP} /></clipPath>
        <g clipPath={`url(#${clip})`}>
        <g className="cabin" style={{ transform: `translateY(${floorTop(liftAt ?? floor ?? 1)}px)` }}>
          <path d={`M${MID} ${-GROUND}V16`} stroke="var(--pane-line)" strokeWidth="1.5" />
          <rect x={MID - 13} y="16" width="26" height="46" rx="5" fill="var(--cabin)" />
          <path d={`M${MID} 21v37`} stroke="var(--cabin-line)" strokeWidth="1.5" />
        </g>
        </g>

        {FLOORS.map((f) => {
          const y = floorTop(f) + 17
          return (
            <g key={f}>
              {[...roomsInHall(f, 'L')].reverse().map((r, i) => pane(r, LEFT + 13 + i * 26.4, y))}
              {roomsInHall(f, 'R').map((r, i) => pane(r, MID + SHAFT / 2 + 10 + i * 26.4, y))}
            </g>
          )
        })}

        <path d={`M4 ${GROUND + 1}H${W - 4}`} stroke="var(--wall-line)" strokeWidth="2.4" strokeLinecap="round" />
        {/* fietsen voor de deur */}
        {[46, 76, 106].map((x) => (
          <g key={x} transform={`translate(${x} ${GROUND + 13})`} fill="none" stroke="var(--wall-line)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle r="6" /><circle cx="17" r="6" /><path d="M0 0 5-8h8L17 0M5-8 8 0 13-8M4-10.5h4M13-8l-1-3h3" />
          </g>
        ))}
      </svg>

      {onFloor ? (
        <div role="group" aria-label={t.building.section}>
          {FLOORS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onFloor(f)}
              aria-pressed={floor === undefined ? undefined : f === floor}
              aria-label={t.building.floor(f)}
              className="absolute left-0 flex items-center rounded-lg font-round text-lead font-bold hover:bg-navy/5"
              style={{ top: pct(floorTop(f), H), height: pct(FLOOR_H, H), width: pct(RIGHT, W) }}
            >
              <span className="pl-0.5">{f}</span>
            </button>
          ))}
          {onFestus && (
            <button
              type="button"
              onClick={onFestus}
              className="absolute flex items-start justify-center rounded-lg font-round text-small font-bold hover:bg-navy/5"
              style={{ left: pct(RIGHT, W), width: pct(110, W), top: pct(GROUND - ANNEX_H - 26, H), height: pct(ANNEX_H + 26, H) }}
            >
              Festus
            </button>
          )}
        </div>
      ) : null}
    </div>
  )
}
