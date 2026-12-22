import { ALL_ROOMS, hallOf } from './building'
import { DATA_VERSION, demoData, refreshDemo } from './demo'
import { HOUR, MINUTE, clash, dropExpired } from './rules'
import type { OnderOnsStore } from './store'
import type { Data, Resident } from './types'

const KEY = 'onder-ons'
/** Openbare democode. In een echte versie controleert de backend dit. */
export const DEMO_CODE = 'DELFT2024'
const REFRESH_AFTER = 45 * MINUTE

type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem'>

export function createLocalStore(storage: Storage, clock: () => number = Date.now): OnderOnsStore {
  const listeners = new Set<() => void>()
  let data = load()

  function load(): Data {
    const now = clock()
    try {
      const saved = JSON.parse(storage.getItem(KEY) ?? 'null') as Data | null
      if (saved?.version === DATA_VERSION) {
        const current = dropExpired(saved, now)
        return now - current.demoAt > REFRESH_AFTER ? refreshDemo(current, now) : current
      }
    } catch {
      // Onleesbare opslag: begin met verse demodata.
    }
    return demoData(now)
  }

  function commit(next: Data) {
    data = next
    try {
      storage.setItem(KEY, JSON.stringify(data))
    } catch {
      // Opslag vol of geblokkeerd (privévenster): de app werkt door tot je herlaadt.
    }
    listeners.forEach((l) => l())
  }

  const id = () => `u-${clock().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
  const me = () => {
    if (!data.meId) throw new Error('Niet aangemeld')
    return data.meId
  }
  const isFree = (room: string) =>
    ALL_ROOMS.includes(room) && !data.residents.some((r) => r.room === room && r.id !== data.meId)

  return {
    getSnapshot: () => data,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    async checkCode(code) {
      return code.trim().toUpperCase() === DEMO_CODE
    },
    async signUp({ code, name, room, isNew }) {
      if (!(await this.checkCode(code))) throw new Error('Onjuiste code')
      // Wie zich opnieuw aanmeldt, vervangt het vorige profiel in deze browser.
      const old = data.meId
      const others = data.residents.filter((r) => r.id !== old)
      if (!ALL_ROOMS.includes(room) || others.some((r) => r.room === room)) throw new Error('Kamer niet vrij')
      const now = clock()
      const resident: Resident = {
        id: id(),
        name: name.trim(),
        room,
        tags: [],
        help: '',
        portrait: { skin: 1, hair: 0, hairColor: 1, shirt: 0 },
        ...(isNew && { newSince: now }),
      }
      const statuses = { ...data.statuses }
      if (old) delete statuses[old]
      commit({
        ...data,
        meId: resident.id,
        signedIn: true,
        residents: [resident, ...others],
        statuses,
        invites: data.invites.filter((i) => i.residentId !== old),
        requests: data.requests.filter((r) => r.residentId !== old),
        signups: [
          ...(isNew ? [{ residentId: resident.id, at: now, delivered: false }] : []),
          ...data.signups.filter((s) => s.residentId !== old),
        ],
      })
      return resident
    },
    async resume() {
      me()
      commit({ ...data, signedIn: true })
    },
    async signOut() {
      commit({ ...data, signedIn: false })
    },
    async updateProfile(patch) {
      const mine = me()
      if (patch.room && !isFree(patch.room)) throw new Error('Kamer niet vrij')
      commit({ ...data, residents: data.residents.map((r) => (r.id === mine ? { ...r, ...patch } : r)) })
    },
    async updateSettings(patch) {
      commit({ ...data, settings: { ...data.settings, ...patch } })
    },

    async setStatus({ kind, minutes, note, coming }) {
      const now = clock()
      const residentId = me()
      commit({
        ...data,
        statuses: {
          ...data.statuses,
          [residentId]: {
            residentId,
            kind,
            note: note?.trim() || undefined,
            coming: coming || undefined,
            startedAt: now,
            expiresAt: now + minutes * MINUTE,
          },
        },
      })
    },
    async extendStatus(minutes) {
      const current = data.statuses[me()]
      if (!current) return
      commit({
        ...data,
        statuses: { ...data.statuses, [current.residentId]: { ...current, expiresAt: current.expiresAt + minutes * MINUTE } },
      })
    },
    async clearStatus() {
      const statuses = { ...data.statuses }
      delete statuses[me()]
      commit({ ...data, statuses })
    },

    async addInvite({ text, place, startsAt }) {
      const now = clock()
      commit({
        ...data,
        invites: [
          { id: id(), residentId: me(), text: text.trim(), place, startsAt, createdAt: now, expiresAt: Math.max(startsAt, now) + 2 * HOUR, answers: {} },
          ...data.invites,
        ],
      })
    },
    async removeInvite(inviteId) {
      const mine = me()
      commit({ ...data, invites: data.invites.filter((i) => i.id !== inviteId || i.residentId !== mine) })
    },
    async answerInvite(inviteId, answer) {
      const mine = me()
      commit({
        ...data,
        invites: data.invites.map((i) => {
          if (i.id !== inviteId) return i
          const answers = { ...i.answers }
          if (answer) answers[mine] = answer
          else delete answers[mine]
          return { ...i, answers }
        }),
      })
    },

    async nameHall(hall, name) {
      const mine = data.residents.find((r) => r.id === me())
      if (!mine || hallOf(mine.room) !== hall) throw new Error('Alleen je eigen gang')
      const hallNames = { ...data.hallNames }
      if (name.trim()) hallNames[hall] = name.trim()
      else delete hallNames[hall]
      commit({ ...data, hallNames })
    },

    async requestFestus(input) {
      if (clash(data.requests, input)) throw new Error('Bezet')
      commit({
        ...data,
        requests: [{ ...input, title: input.title.trim(), id: id(), residentId: me(), status: 'pending', createdAt: clock() }, ...data.requests],
      })
    },
    async withdrawRequest(requestId) {
      const mine = me()
      commit({ ...data, requests: data.requests.filter((r) => r.id !== requestId || r.residentId !== mine) })
    },
    async decideRequest(requestId, decision, reason) {
      const request = data.requests.find((r) => r.id === requestId)
      if (!request) return
      if (decision === 'approved' && clash(data.requests, request)) throw new Error('Bezet')
      commit({
        ...data,
        requests: data.requests.map((r) => (r.id === requestId ? { ...r, status: decision, reason: reason?.trim() || undefined } : r)),
      })
    },
    async setDelivered(residentId, delivered) {
      commit({ ...data, signups: data.signups.map((s) => (s.residentId === residentId ? { ...s, delivered } : s)) })
    },

    async reset() {
      commit(demoData(clock(), data.settings))
    },
  }
}
