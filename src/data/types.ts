import type { HallId, RoomId } from './building'

export type Lang = 'nl' | 'en'
/** Tekst van een bewoner. Demoberichten hebben twee talen, echte invoer is gewone tekst. */
export type Text = string | { nl: string; en: string }

export const TAGS = ['eten', 'creatief', 'sporten', 'bier', 'koffie', 'studeren', 'wandelen'] as const
export type Tag = (typeof TAGS)[number]

export const STATUS_KINDS = ['koffie', 'eten', 'studeren', 'festus', 'praatje'] as const
export type StatusKind = (typeof STATUS_KINDS)[number]

export interface PortraitSpec {
  skin: number
  hair: number
  hairColor: number
  shirt: number
  glasses?: boolean
}

export interface Resident {
  id: string
  name: string
  room: RoomId
  tags: Tag[]
  help: Text
  portrait: PortraitSpec
  /** Alleen bij bewoners die zeiden dat ze nieuw zijn. Bepaalt de confetti-ring. */
  newSince?: number
}

export interface Status {
  residentId: string
  kind: StatusKind
  note?: Text
  /** Alleen bij de Festus: nog onderweg. */
  coming?: boolean
  startedAt: number
  expiresAt: number
}

export type Answer = 'yes' | 'maybe'
export type Place = 'room' | 'festus' | 'outside'

export interface Invite {
  id: string
  residentId: string
  text: Text
  place: Place
  startsAt: number
  createdAt: number
  expiresAt: number
  answers: Record<string, Answer>
}

export type RequestStatus = 'pending' | 'approved' | 'rejected'

export interface FestusRequest {
  id: string
  residentId: string
  title: Text
  /** JJJJ-MM-DD, lokale datum. */
  date: string
  /** UU:MM. Eindigt `to` vóór `from`, dan loopt het door na middernacht. */
  from: string
  to: string
  guests: number
  status: RequestStatus
  reason?: Text
  createdAt: number
}

export interface Signup {
  residentId: string
  at: number
  delivered: boolean
}

export interface Settings {
  lang: Lang
  notify: { lights: boolean; invites: boolean; festus: boolean }
  visibility: 'building' | 'hall'
  showRoom: boolean
}

export interface Data {
  version: number
  /** Wanneer de demobewoners voor het laatst zijn klaargezet. */
  demoAt: number
  meId: string | null
  signedIn: boolean
  residents: Resident[]
  statuses: Record<string, Status>
  invites: Invite[]
  hallNames: Record<HallId, string>
  requests: FestusRequest[]
  signups: Signup[]
  settings: Settings
}
