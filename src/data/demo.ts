/** Verzonnen demobewoners. Geen enkele naam of tekst hoort bij een echte bewoner. */
import { hallOf, ALL_ROOMS } from './building'
import { DAY, HOUR, MINUTE, isoDate } from './rules'
import type { Data, FestusRequest, Invite, Resident, Settings, Status, StatusKind, Tag, Text } from './types'

export const DATA_VERSION = 2

type Row = [id: string, name: string, room: string, look: [number, number, number, number, boolean?], tags: Tag[], help: Text]

const rows: Row[] = [
  ['d-noor', 'Noor', '212', [1, 2, 1, 0], ['koffie', 'wandelen', 'creatief'], { nl: 'planten water geven', en: 'watering plants' }],
  ['d-sam', 'Sam', '217', [3, 3, 0, 1], ['eten', 'bier', 'sporten'], { nl: 'fiets plakken', en: 'fixing a flat tyre' }],
  ['d-mei', 'Mei', '318', [0, 6, 0, 3], ['eten', 'wandelen'], { nl: 'Chinees oefenen', en: 'practising Chinese' }],
  ['d-yara', 'Yara', '308', [2, 5, 0, 4], ['koffie', 'studeren', 'eten'], { nl: 'wiskunde', en: 'maths' }],
  ['d-tijn', 'Tijn', '413', [0, 0, 2, 2], ['bier', 'sporten'], { nl: 'zware dozen tillen', en: 'lifting heavy boxes' }],
  ['d-ines', 'Inês', '121', [2, 1, 1, 1], ['creatief', 'koffie', 'wandelen'], { nl: 'kleding repareren', en: 'mending clothes' }],
  ['d-bram', 'Bram', '112', [1, 7, 3, 0], ['bier', 'eten', 'koffie'], { nl: 'gereedschap uitlenen', en: 'lending tools' }],
  ['d-kofi', 'Kofi', '425', [4, 0, 0, 3], ['sporten', 'studeren', 'eten'], { nl: 'laptop aan de praat krijgen', en: 'getting laptops to work' }],
  ['d-lotte', 'Lotte', '206', [0, 2, 2, 4, true], ['studeren', 'koffie'], { nl: 'teksten nalezen', en: 'proofreading' }],
  ['d-arjun', 'Arjun', '323', [3, 7, 0, 2, true], ['eten', 'studeren', 'bier'], { nl: 'koken voor veel mensen', en: 'cooking for a crowd' }],
  ['d-fenna', 'Fenna', '419', [1, 6, 3, 1], ['creatief', 'sporten'], { nl: 'haren knippen', en: 'cutting hair' }],
  ['d-luca', 'Luca', '105', [1, 4, 1, 3], ['bier', 'koffie', 'eten'], { nl: 'pizzadeeg', en: 'pizza dough' }],
  ['d-zoe', 'Zoë', '314', [4, 3, 0, 0], ['wandelen', 'creatief', 'koffie'], { nl: 'foto’s maken', en: 'taking photos' }],
  ['d-emre', 'Emre', '226', [2, 0, 0, 4], ['sporten', 'wandelen'], { nl: 'verhuizen', en: 'moving house' }],
  ['d-hanna', 'Hanna', '404', [0, 1, 3, 2], ['eten', 'studeren'], { nl: 'Duits oefenen', en: 'practising German' }],
  ['d-omar', 'Omar', '128', [3, 4, 0, 1], ['koffie', 'bier'], { nl: 'pakketjes aannemen', en: 'taking in parcels' }],
  ['d-sofie', 'Sofie', '329', [1, 2, 3, 3], ['wandelen', 'studeren'], { nl: 'een naaimachine lenen', en: 'borrowing a sewing machine' }],
]

/** Dagen geleden ingetrokken, alleen voor wie nieuw is. */
const newcomers: Record<string, number> = { 'd-mei': 4, 'd-omar': 12, 'd-hanna': 26 }

export const demoResidents = (now: number): Resident[] =>
  rows.map(([id, name, room, [skin, hair, hairColor, shirt, glasses], tags, help]) => ({
    id,
    name,
    room,
    tags,
    help,
    portrait: { skin, hair, hairColor, shirt, glasses },
    ...(newcomers[id] !== undefined && { newSince: now - newcomers[id] * DAY }),
  }))

export function demoStatuses(now: number): Record<string, Status> {
  const make = (residentId: string, kind: StatusKind, ago: number, left: number, note?: Text, coming?: boolean): Status => ({
    residentId,
    kind,
    note,
    coming,
    startedAt: now - ago * MINUTE,
    expiresAt: now + left * MINUTE,
  })
  return Object.fromEntries(
    [
      make('d-noor', 'koffie', 12, 50, { nl: 'De pot is net vers', en: 'Fresh pot just now' }),
      make('d-yara', 'festus', 25, 95, { nl: 'Zit aan de lange tafel', en: 'At the long table' }),
      make('d-luca', 'festus', 40, 70),
      make('d-kofi', 'studeren', 8, 112, { nl: 'Stil samenwerken, tentamens', en: 'Quiet study, exams' }),
      make('d-omar', 'praatje', 5, 55),
      make('d-fenna', 'festus', 3, 117, undefined, true),
    ].map((s) => [s.residentId, s]),
  )
}

export function demoInvites(now: number): Invite[] {
  return [
    {
      id: 'i-pasta',
      residentId: 'd-sam',
      text: { nl: 'Iemand pasta? Ik heb te veel gemaakt 🍝', en: 'Anyone for pasta? I made too much 🍝' },
      place: 'room',
      startsAt: now,
      createdAt: now - 24 * MINUTE,
      expiresAt: now + 95 * MINUTE,
      answers: { 'd-noor': 'yes', 'd-arjun': 'maybe' },
    },
    {
      id: 'i-duinen',
      residentId: 'd-zoe',
      text: { nl: 'Rondje duinen, even uitwaaien. Rustig tempo.', en: 'A walk in the dunes to clear our heads. Easy pace.' },
      place: 'outside',
      startsAt: now + 80 * MINUTE,
      createdAt: now - 47 * MINUTE,
      expiresAt: now + 140 * MINUTE,
      answers: { 'd-ines': 'yes', 'd-emre': 'yes', 'd-sofie': 'maybe' },
    },
    {
      id: 'i-spel',
      residentId: 'd-luca',
      text: { nl: 'Potje kaarten in de Festus. Regels leg ik uit 🃏', en: 'A game of cards in the Festus. I’ll explain the rules 🃏' },
      place: 'festus',
      startsAt: now + 3 * HOUR,
      createdAt: now - 70 * MINUTE,
      expiresAt: now + 5 * HOUR,
      answers: { 'd-bram': 'yes' },
    },
  ]
}

export function demoRequests(now: number): FestusRequest[] {
  const day = (n: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() + n)
    return isoDate(d.getTime())
  }
  return [
    { id: 'f-soep', residentId: 'd-arjun', title: { nl: 'Soep voor iedereen', en: 'Soup for everyone' }, date: day(1), from: '18:00', to: '20:00', guests: 14, status: 'approved', createdAt: now - 6 * DAY },
    { id: 'f-film', residentId: 'd-ines', title: { nl: 'Filmavond', en: 'Film night' }, date: day(4), from: '20:00', to: '23:00', guests: 10, status: 'approved', createdAt: now - 4 * DAY },
    { id: 'f-jarig', residentId: 'd-tijn', title: { nl: 'Verjaardag Tijn', en: 'Tijn’s birthday' }, date: day(8), from: '20:00', to: '01:00', guests: 25, status: 'approved', createdAt: now - 3 * DAY },
    { id: 'f-brei', residentId: 'd-fenna', title: { nl: 'Samen tekenen', en: 'Drawing together' }, date: day(6), from: '19:00', to: '21:30', guests: 8, status: 'pending', createdAt: now - 5 * HOUR },
  ]
}

export const defaultSettings: Settings = {
  lang: 'nl',
  notify: { lights: false, invites: true, festus: true },
  visibility: 'building',
  showRoom: true,
}

export const demoHallNames = { '2R': 'De Pastagang', '3L': 'Stille Kant', '4R': 'Uitzicht' }

export function demoData(now: number, settings: Settings = defaultSettings): Data {
  return {
    version: DATA_VERSION,
    demoAt: now,
    meId: null,
    signedIn: false,
    residents: demoResidents(now),
    statuses: demoStatuses(now),
    invites: demoInvites(now),
    hallNames: { ...demoHallNames },
    requests: demoRequests(now),
    signups: [
      { residentId: 'd-mei', at: now - 4 * DAY, delivered: false },
      { residentId: 'd-omar', at: now - 12 * DAY, delivered: true },
      { residentId: 'd-hanna', at: now - 26 * DAY, delivered: true },
    ],
    settings,
  }
}

const isDemo = (id: string) => id.startsWith('d-')

/** Woont er een demobewoner op jouw kamer, dan schuift die op naar een vrije kamer in de gang. */
export function makeRoom(residents: Resident[]): Resident[] {
  const mine = new Set(residents.filter((r) => !isDemo(r.id)).map((r) => r.room))
  const taken = new Set(residents.map((r) => r.room))
  return residents.map((r) => {
    if (!isDemo(r.id) || !mine.has(r.room)) return r
    const room = ALL_ROOMS.find((x) => hallOf(x) === hallOf(r.room) && !taken.has(x)) ?? r.room
    return { ...r, room }
  })
}

/**
 * Zet de demobewoners opnieuw klaar, zodat het huis niet uitgestorven is als je
 * een dag later terugkomt. Alles wat de bezoeker zelf deed blijft staan.
 */
export function refreshDemo(data: Data, now: number): Data {
  const fresh = demoData(now)
  const me = data.residents.filter((r) => !isDemo(r.id))
  const keepAnswer = (invite: Invite): Invite => {
    const mine = data.meId ? data.invites.find((i) => i.id === invite.id)?.answers[data.meId] : undefined
    return mine && data.meId ? { ...invite, answers: { ...invite.answers, [data.meId]: mine } } : invite
  }
  return {
    ...data,
    demoAt: now,
    residents: makeRoom([...me, ...fresh.residents]),
    statuses: { ...fresh.statuses, ...Object.fromEntries(Object.entries(data.statuses).filter(([id]) => !isDemo(id))) },
    invites: [...data.invites.filter((i) => !isDemo(i.residentId)), ...fresh.invites.map(keepAnswer)],
    requests: [
      ...data.requests.filter((r) => !isDemo(r.residentId)),
      ...fresh.requests.map((r) => {
        const old = data.requests.find((o) => o.id === r.id)
        return old ? { ...r, status: old.status, reason: old.reason } : r
      }),
    ],
    signups: [
      ...data.signups.filter((s) => !isDemo(s.residentId)),
      ...fresh.signups.map((s) => ({ ...s, delivered: data.signups.find((o) => o.residentId === s.residentId)?.delivered ?? s.delivered })),
    ],
  }
}
