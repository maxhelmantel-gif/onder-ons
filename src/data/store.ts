/**
 * De enige deur naar de data. Schermen kennen alleen deze interface.
 * Nu zit er localStorage achter; een echte backend hoeft alleen
 * `OnderOnsStore` te implementeren en hieronder te worden ingeplugd.
 */
import type { HallId, RoomId } from './building'
import { createLocalStore } from './localStore'
import type { Answer, Data, FestusRequest, Place, PortraitSpec, Resident, Settings, StatusKind, Tag } from './types'

export interface SignUpInput {
  code: string
  name: string
  room: RoomId
  isNew: boolean
}

export interface OnderOnsStore {
  getSnapshot(): Data
  subscribe(listener: () => void): () => void

  checkCode(code: string): Promise<boolean>
  signUp(input: SignUpInput): Promise<Resident>
  resume(): Promise<void>
  signOut(): Promise<void>
  updateProfile(patch: Partial<{ name: string; room: RoomId; tags: Tag[]; help: string; portrait: PortraitSpec }>): Promise<void>
  updateSettings(patch: Partial<Settings>): Promise<void>

  setStatus(input: { kind: StatusKind; minutes: number; note?: string; coming?: boolean }): Promise<void>
  extendStatus(minutes: number): Promise<void>
  clearStatus(): Promise<void>

  addInvite(input: { text: string; place: Place; startsAt: number }): Promise<void>
  removeInvite(id: string): Promise<void>
  answerInvite(id: string, answer: Answer | null): Promise<void>

  nameHall(hall: HallId, name: string): Promise<void>

  requestFestus(input: Pick<FestusRequest, 'date' | 'from' | 'to' | 'guests'> & { title: string }): Promise<void>
  withdrawRequest(id: string): Promise<void>
  decideRequest(id: string, decision: 'approved' | 'rejected', reason?: string): Promise<void>
  setDelivered(residentId: string, delivered: boolean): Promise<void>

  reset(): Promise<void>
}

export const store: OnderOnsStore = createLocalStore(globalThis.localStorage)
