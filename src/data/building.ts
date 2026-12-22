/**
 * De indeling van het gebouw. Dit is de enige plek waar die staat:
 * klopt het aantal verdiepingen of kamers niet, pas het hier aan.
 *
 * 4 verdiepingen van 30 kamers, 101 tot en met 430, volgt de openbare lijst van
 * de gemeente. Dat 01 tot en met 15 links van de lift ligt en de rest rechts,
 * is een aanname.
 */
export const FLOORS = [4, 3, 2, 1] as const
export const ROOMS_PER_HALL = 15
/** De verdieping waar de Festus bij getekend wordt. */
export const FESTUS_FLOOR = 1

export type Side = 'L' | 'R'
export const SIDES = ['L', 'R'] as const
/** Bijvoorbeeld "2L". */
export type HallId = string
/** Verdieping plus nummer op de deur, bijvoorbeeld "214". */
export type RoomId = string

export const hallId = (floor: number, side: Side): HallId => `${floor}${side}`
export const floorOf = (room: RoomId) => Number(room[0])
export const sideOf = (room: RoomId): Side => (Number(room.slice(1)) <= ROOMS_PER_HALL ? 'L' : 'R')
export const hallOf = (room: RoomId): HallId => hallId(floorOf(room), sideOf(room))

/** Kamers van een gang, van links naar rechts. */
export const roomsInHall = (floor: number, side: Side): RoomId[] =>
  Array.from({ length: ROOMS_PER_HALL }, (_, i) => `${floor}${String(i + 1 + (side === 'R' ? ROOMS_PER_HALL : 0)).padStart(2, '0')}`)

/** Plattegrond van een gang: oneven kamers aan de ene kant, even aan de andere. */
export function hallPlan(floor: number, side: Side): { top: RoomId[]; bottom: RoomId[] } {
  const odd = (room: RoomId) => Number(room) % 2 === 1
  const rooms = roomsInHall(floor, side)
  return { top: rooms.filter(odd), bottom: rooms.filter((r) => !odd(r)) }
}

export const ALL_ROOMS: RoomId[] = FLOORS.flatMap((f) => SIDES.flatMap((s) => roomsInHall(f, s)))
export const isRoom = (value: string): value is RoomId => ALL_ROOMS.includes(value)

/** Begrijpt wat mensen intikken: 214, 0214, 2.14 of 52-0214. */
export function parseRoom(input: string): RoomId | null {
  const digits = input.replace(/\D/g, '').replace(/^52(?=0?\d{3}$)/, '').replace(/^0/, '')
  return isRoom(digits) ? digits : null
}
