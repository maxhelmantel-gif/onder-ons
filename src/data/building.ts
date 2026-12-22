/**
 * De indeling van het gebouw. Dit is de enige plek waar die staat:
 * klopt het aantal verdiepingen of kamers niet, pas het hier aan.
 */
export const FLOORS = [4, 3, 2, 1] as const
export const ROOMS_PER_HALL = 6
/** De verdieping waar de Festus aan vastzit. */
export const FESTUS_FLOOR = 1

export type Side = 'L' | 'R'
/** Bijvoorbeeld "2L". */
export type HallId = string
/** Bijvoorbeeld "2L-04". */
export type RoomId = string

export const hallId = (floor: number, side: Side): HallId => `${floor}${side}`
export const roomId = (floor: number, side: Side, n: number): RoomId =>
  `${floor}${side}-${String(n).padStart(2, '0')}`

export const floorOf = (room: RoomId) => Number(room[0])
export const hallOf = (room: RoomId): HallId => room.slice(0, 2)

const numbers = Array.from({ length: ROOMS_PER_HALL }, (_, i) => i + 1)

/** Kamers van een gang, nummer 1 ligt naast de lift. */
export const roomsInHall = (floor: number, side: Side): RoomId[] =>
  numbers.map((n) => roomId(floor, side, n))

/**
 * Plattegrond van een gang: oneven kamers aan de ene kant, even aan de andere.
 * Links loopt de nummering van de lift af naar links, rechts naar rechts.
 */
export function hallPlan(floor: number, side: Side): { top: RoomId[]; bottom: RoomId[] } {
  const order = (n: number[]) => (side === 'L' ? [...n].reverse() : n).map((x) => roomId(floor, side, x))
  return { top: order(numbers.filter((n) => n % 2 === 1)), bottom: order(numbers.filter((n) => n % 2 === 0)) }
}

export const ALL_ROOMS: RoomId[] = FLOORS.flatMap((f) => [...roomsInHall(f, 'L'), ...roomsInHall(f, 'R')])
export const isRoom = (value: string): value is RoomId => ALL_ROOMS.includes(value)
