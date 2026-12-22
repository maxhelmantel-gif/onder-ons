import type { Resident, Status } from '../data/types'
import { useNow, useText } from '../lib/hooks'
import { STATUS_EMOJI } from '../lib/i18n'
import { isNew } from '../data/rules'
import { Portrait } from './Portrait'

/** Het raam van een bewoner. Brandt er licht, dan staat iemand open voor gezelschap. */
export function Raam({ resident, status, className = '' }: { resident: Resident; status?: Status; className?: string }) {
  return (
    <span className={`relative block ${className}`} aria-hidden="true">
      <span className={`relative block aspect-[5/6] overflow-hidden rounded-t-[42%] rounded-b-md border-2 border-navy transition-colors duration-200 ${status ? 'bg-glow' : 'bg-[#b9c6e2]'}`}>
        {status && <span key={status.startedAt} className="light-on absolute inset-0 bg-[linear-gradient(#f3bd38,#f3bd38)]" />}
        <Portrait look={resident.portrait} bare className={`absolute inset-x-[8%] bottom-0 w-[84%] transition-opacity duration-200 ${status ? '' : 'opacity-35'}`} />
      </span>
      <span className="absolute -inset-x-[5%] -bottom-1 h-2 rounded-full bg-navy" />
      {status && (
        <span key={status.kind} className="light-on absolute -right-[9%] bottom-1 grid size-9 place-items-center rounded-full border-2 border-navy bg-white text-lg leading-none">
          {STATUS_EMOJI[status.kind]}
        </span>
      )}
    </span>
  )
}

/** Raam met naam en resterende tijd, als knop. */
export function RaamButton({ resident, status, onClick }: { resident: Resident; status?: Status; onClick: () => void }) {
  const now = useNow()
  const { t } = useText()
  return (
    <button type="button" onClick={onClick} className="group w-full rounded-xl text-left">
      <span className="block px-2 transition-transform duration-200 ease-calm group-hover:-translate-y-0.5">
        <Raam resident={resident} status={status} />
      </span>
      <span className="mt-3 block truncate px-1 leading-snug font-semibold">{resident.name}</span>
      <span className="block px-1 text-small text-soft">
        {status ? (
          <>
            <span className="block text-navy">{status.coming ? t.comingShort : t.status[status.kind]}</span>
            {t.time.left(status.expiresAt - now)}
          </>
        ) : (
          isNew(resident, now) && t.home.justMoved
        )}
      </span>
    </button>
  )
}
