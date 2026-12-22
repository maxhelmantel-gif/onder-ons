import { describe, expect, it } from 'vitest'
import { ALL_ROOMS, hallPlan } from './building'
import { createLocalStore } from './localStore'
import { DAY, HOUR, MINUTE, NEW_DAYS, clash, isLit, isNew } from './rules'
import type { FestusRequest } from './types'

function setup() {
  let now = new Date('2026-03-10T15:00:00').getTime()
  const memory = new Map<string, string>()
  const storage = {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
  }
  const open = () => createLocalStore(storage, () => now)
  return { open, storage, now: () => now, wait: (ms: number) => (now += ms) }
}
const newcomer = { code: 'delft2024 ', name: 'Robin', room: '2L-02', isNew: true }

describe('statussen', () => {
  it('gaan vanzelf uit en worden daarna echt weggegooid', async () => {
    const t = setup()
    const store = t.open()
    const me = await store.signUp(newcomer)
    await store.setStatus({ kind: 'koffie', minutes: 60 })
    t.wait(59 * MINUTE)
    expect(isLit(store.getSnapshot().statuses[me.id], t.now())).toBe(true)
    t.wait(MINUTE)
    expect(isLit(store.getSnapshot().statuses[me.id], t.now())).toBe(false)
    expect(t.open().getSnapshot().statuses[me.id]).toBeUndefined()
  })

  it('zijn te verlengen en uit te zetten', async () => {
    const t = setup()
    const store = t.open()
    const me = await store.signUp(newcomer)
    await store.setStatus({ kind: 'praatje', minutes: 60 })
    await store.extendStatus(60)
    expect(store.getSnapshot().statuses[me.id].expiresAt).toBe(t.now() + 2 * HOUR)
    await store.clearStatus()
    expect(store.getSnapshot().statuses[me.id]).toBeUndefined()
  })
})

describe('nieuwe bewoners', () => {
  it('houden de confetti-ring precies dertig dagen', async () => {
    const t = setup()
    const me = await t.open().signUp(newcomer)
    t.wait(NEW_DAYS * DAY - 1)
    expect(isNew(me, t.now())).toBe(true)
    t.wait(1)
    expect(isNew(me, t.now())).toBe(false)
  })

  it('krijgen alleen een ring en welkomstpakket als ze zeggen dat ze nieuw zijn', async () => {
    const t = setup()
    const store = t.open()
    const me = await store.signUp({ ...newcomer, isNew: false })
    expect(isNew(me, t.now())).toBe(false)
    expect(store.getSnapshot().signups.some((s) => s.residentId === me.id)).toBe(false)
  })
})

describe('aanmelden', () => {
  it('weigert een foute code en een bewoonde kamer', async () => {
    const store = setup().open()
    await expect(store.signUp({ ...newcomer, code: 'FOUT' })).rejects.toThrow()
    await expect(store.signUp({ ...newcomer, room: '2L-01' })).rejects.toThrow()
  })
})

describe('demodata', () => {
  it('ververst na een dag zonder eigen gegevens te verliezen', async () => {
    const t = setup()
    const store = t.open()
    const me = await store.signUp(newcomer)
    await store.requestFestus({ title: 'Eten', date: '2026-03-20', from: '18:00', to: '20:00', guests: 4 })
    t.wait(DAY)
    const later = t.open().getSnapshot()
    expect(later.residents.find((r) => r.id === me.id)?.name).toBe('Robin')
    expect(later.requests.some((r) => r.residentId === me.id)).toBe(true)
    expect(Object.values(later.statuses).some((s) => isLit(s, t.now()))).toBe(true)
  })

  it('zet iedereen in een bestaande, eigen kamer', () => {
    const rooms = setup().open().getSnapshot().residents.map((r) => r.room)
    expect(rooms.every((r) => ALL_ROOMS.includes(r))).toBe(true)
    expect(new Set(rooms).size).toBe(rooms.length)
  })

  it('overleeft kapotte opslag', () => {
    const t = setup()
    t.storage.setItem('onder-ons', '{kapot')
    expect(t.open().getSnapshot().residents.length).toBeGreaterThan(0)
  })
})

describe('Festus', () => {
  const party: FestusRequest = {
    id: 'a', residentId: 'x', title: 'Feest', date: '2026-03-10', from: '20:00', to: '01:00', guests: 5, status: 'approved', createdAt: 0,
  }
  it('ziet botsingen, ook na middernacht', () => {
    expect(clash([party], { date: '2026-03-11', from: '00:30', to: '02:00' })?.id).toBe('a')
    expect(clash([party], { date: '2026-03-10', from: '18:00', to: '20:00' })).toBeUndefined()
    expect(clash([{ ...party, status: 'pending' }], { date: '2026-03-10', from: '21:00', to: '22:00' })).toBeUndefined()
  })
  it('keurt geen dubbele boeking goed', async () => {
    const store = setup().open()
    await store.signUp(newcomer)
    const slot = { date: '2026-03-25', from: '19:00', to: '21:00', guests: 4 }
    await store.requestFestus({ ...slot, title: 'Een' })
    await store.requestFestus({ ...slot, title: 'Twee' })
    const [two, one] = store.getSnapshot().requests
    await store.decideRequest(one.id, 'approved')
    await expect(store.decideRequest(two.id, 'approved')).rejects.toThrow()
  })
})

it('de plattegrond toont elke kamer van een gang één keer', () => {
  const { top, bottom } = hallPlan(2, 'L')
  expect(top).toEqual(['2L-05', '2L-03', '2L-01'])
  expect(bottom).toEqual(['2L-06', '2L-04', '2L-02'])
})
