import type { PortraitSpec } from '../data/types'

export const SKINS = ['#fbdcc4', '#f2c6a2', '#d9a077', '#b0744c', '#7d4c33']
export const HAIR_COLORS = ['#1b1a2b', '#5b3a29', '#d9ad5c', '#a4522f', '#8c93a8']
export const SHIRTS = ['#2f4db0', '#f0c9bf', '#7f9fd8', '#a9cbb1', '#ffffff']
export const HAIR_COUNT = 8

export const LOOK_SIZE = { skin: SKINS.length, hair: HAIR_COUNT, hairColor: HAIR_COLORS.length, shirt: SHIRTS.length }
export type LookPart = keyof typeof LOOK_SIZE

/** Houdt een portret geldig, ook als er later keuzes verdwijnen. */
export const withLook = (l: PortraitSpec): PortraitSpec => ({
  ...l,
  skin: l.skin % SKINS.length,
  hair: l.hair % HAIR_COUNT,
  hairColor: l.hairColor % HAIR_COLORS.length,
  shirt: l.shirt % SHIRTS.length,
})
