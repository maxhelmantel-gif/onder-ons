import { HAIR_COLORS, SHIRTS, SKINS, withLook } from '../lib/look'
import type { PortraitSpec } from '../data/types'

/** Getekend portret. `bare` laat het vlak erachter weg, voor achter een raam of aan tafel. */
export function Portrait({ look, bare, className, ...pos }: {
  look: PortraitSpec
  bare?: boolean
  className?: string
  x?: number
  y?: number
  width?: number
  height?: number
}) {
  const l = withLook(look)
  const skin = SKINS[l.skin]
  const hair = HAIR_COLORS[l.hairColor]
  const shirt = SHIRTS[l.shirt]
  const cloth = SHIRTS[(l.shirt + 2) % SHIRTS.length]
  const crop = 'M19.5 27C16 13 25 8 33 8.5C43 9 48 16 44.5 27C44 22 41 19 37 18C31 20 25 19 22.5 21C20.5 23 20 25 19.5 27Z'
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...pos}>
      {!bare && <rect width="64" height="64" fill="var(--color-sky-2)" />}
      {l.hair === 2 && <path d="M17 26C14 7 50 7 47 26L51 49C44 54 20 54 13 49Z" fill={hair} />}
      {l.hair === 3 && (
        <g fill={hair}>
          <circle cx="19" cy="21" r="8" /><circle cx="26" cy="13" r="8" /><circle cx="37" cy="12" r="8.5" />
          <circle cx="45" cy="20" r="8" /><circle cx="17" cy="30" r="6" /><circle cx="47" cy="30" r="6" />
        </g>
      )}
      {l.hair === 6 && <path d="M16.5 27C13 7 51 7 47.5 27L48 40C45 44 40 42 39 38L25 38C24 42 19 44 16 40Z" fill={hair} />}
      {l.hair === 1 && <circle cx="32" cy="7" r="6.5" fill={hair} />}
      <path d="M8 66C8 51 18 46 32 46S56 51 56 66Z" fill={shirt} />
      {l.hair === 5 && <path d="M13 31C10 5 54 5 51 31C53 46 48 55 32 56C16 55 11 46 13 31Z" fill={cloth} />}
      {l.hair !== 5 && <path d="M27 38h10v8c0 6-10 6-10 0Z" fill={skin} style={{ filter: 'brightness(0.9)' }} />}
      <ellipse cx="32" cy="28" rx="12.5" ry="14" fill={skin} />
      {l.hair === 7 && <path d="M19.5 28C19 47 45 47 44.5 28C43 34 39 32.5 32 32.5S21 34 19.5 28Z" fill={hair} />}
      {(l.hair === 0 || l.hair === 7) && <path d={crop} fill={hair} />}
      {l.hair === 1 && <path d="M19 26C17 10 47 10 45 26C42 20 37 17.5 32 17.5S22 20 19 26Z" fill={hair} />}
      {l.hair === 2 && <path d="M19 27C18 12 28 11 33 11C41 11 46 15 45 27C41 24 35 20 32 16C29 21 23 24 19 27Z" fill={hair} />}
      {l.hair === 3 && <path d="M19 24C19 12 45 12 45 24C42 19 38 21 36 18C33 21 29 18 27 20C24 19 21 21 19 24Z" fill={hair} />}
      {l.hair === 6 && <path d="M19 26C18 10 46 10 45 26C38 22.5 26 22.5 19 26Z" fill={hair} />}
      {l.hair === 4 && (
        <>
          <path d="M18.5 21C17 3 47 3 45.5 21Z" fill={cloth} />
          <rect x="17" y="17" width="30" height="7" rx="3.5" fill={cloth} style={{ filter: 'brightness(0.88)' }} />
        </>
      )}
      {l.hair === 5 && <path fillRule="evenodd" d="M14 28C13 6 51 6 50 28C50 44 42 47 32 47S14 44 14 28ZM21 28C21 38 25 42 32 42S43 38 43 28C43 20 38 17 32 17S21 20 21 28Z" fill={cloth} />}
      <g fill="#001772">
        <circle cx="27.5" cy="28" r="1.5" /><circle cx="36.5" cy="28" r="1.5" />
      </g>
      <path d="M28.5 34.5Q32 38 35.5 34.5" fill="none" stroke={l.hair === 7 ? '#fff' : '#001772'} strokeWidth="1.6" strokeLinecap="round" />
      {l.glasses && (
        <g fill="none" stroke="#001772" strokeWidth="1.3">
          <circle cx="27" cy="28" r="4.2" /><circle cx="37" cy="28" r="4.2" /><path d="M31.2 27.5q.8-.8 1.6 0" />
        </g>
      )}
    </svg>
  )
}
