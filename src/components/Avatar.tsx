import { isNew } from '../data/rules'
import type { Resident } from '../data/types'
import { useNow } from '../lib/hooks'
import { Portrait } from './Portrait'

const colors = ['#ebaa01', '#001772', '#e5988a', '#7f9fd8', '#7fb08b']

/** De confetti-ring: losse snippers rond het portret, verdwijnt na dertig dagen vanzelf. */
function ConfettiRing() {
  return (
    <svg viewBox="-50 -50 100 100" className="ring-in pointer-events-none absolute -inset-[17%] size-[134%]" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 20})`}>
          <rect
            x="-2.4"
            y={-47 + (i % 3) * 1.6}
            width={i % 2 ? 4.8 : 4}
            height={i % 2 ? 7.5 : 4}
            rx={i % 2 ? 1.6 : 2}
            fill={colors[i % colors.length]}
            transform={`rotate(${(i * 47) % 70 - 35} 0 -43)`}
          />
        </g>
      ))}
    </svg>
  )
}

export function Avatar({ resident, className = 'size-11' }: { resident: Resident; className?: string }) {
  const fresh = isNew(resident, useNow())
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <span className="block size-full overflow-hidden rounded-full">
        <Portrait look={resident.portrait} className="size-full" />
      </span>
      {fresh && <ConfettiRing />}
    </span>
  )
}
