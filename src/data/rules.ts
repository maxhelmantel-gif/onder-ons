/** Pure regels: wat is nog geldig, wie is nieuw, wat botst. Geen opslag, geen React. */
import type { Data, FestusRequest, Invite, Resident, Status } from './types'

export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR
/** Zo lang houdt een nieuwe bewoner de confetti-ring. */
export const NEW_DAYS = 30

export const isLit = (status: Status | undefined, now: number): status is Status =>
  !!status && status.expiresAt > now

export const isNew = (resident: Resident, now: number) =>
  resident.newSince !== undefined && now - resident.newSince < NEW_DAYS * DAY

export const isOpenInvite = (invite: Invite, now: number) => invite.expiresAt > now

/** Gooit verlopen statussen en uitnodigingen echt weg. */
export function dropExpired(data: Data, now: number): Data {
  return {
    ...data,
    statuses: Object.fromEntries(Object.entries(data.statuses).filter(([, s]) => isLit(s, now))),
    invites: data.invites.filter((i) => isOpenInvite(i, now)),
  }
}

export function slot(r: Pick<FestusRequest, 'date' | 'from' | 'to'>): [number, number] {
  const start = new Date(`${r.date}T${r.from}:00`).getTime()
  const end = new Date(`${r.date}T${r.to}:00`)
  if (end.getTime() <= start) end.setDate(end.getDate() + 1)
  return [start, end.getTime()]
}

/** De goedgekeurde afspraak die botst met dit tijdvak, als die er is. */
export function clash(
  requests: FestusRequest[],
  wanted: Pick<FestusRequest, 'date' | 'from' | 'to'> & { id?: string },
): FestusRequest | undefined {
  const [from, to] = slot(wanted)
  return requests.find((r) => {
    if (r.status !== 'approved' || r.id === wanted.id) return false
    const [f, t] = slot(r)
    return f < to && from < t
  })
}

export function isoDate(ts: number) {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
