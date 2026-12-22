import { createContext, useContext, useMemo, useSyncExternalStore } from 'react'
import type { RoomId } from '../data/building'
import { isLit } from '../data/rules'
import { store } from '../data/store'
import { clockTime, dictionaries, pick } from './i18n'
import type { Text } from '../data/types'

export const useData = () => useSyncExternalStore(store.subscribe, store.getSnapshot)

/** Eén klok voor de hele app, zodat statussen ook zonder klik vanzelf uitgaan. */
let now = Date.now()
function subscribeClock(listener: () => void) {
  const tick = () => {
    now = Date.now()
    listener()
  }
  const timer = setInterval(tick, 10_000)
  const off = store.subscribe(tick)
  document.addEventListener('visibilitychange', tick)
  return () => {
    clearInterval(timer)
    off()
    document.removeEventListener('visibilitychange', tick)
  }
}
export const useNow = () => useSyncExternalStore(subscribeClock, () => now)

export function useText() {
  const { lang } = useData().settings
  return useMemo(
    () => ({ lang, t: dictionaries[lang], say: (x: Text) => pick(x, lang), time: (ts: number) => clockTime(ts, lang) }),
    [lang],
  )
}

/** De bewoner achter dit scherm. Alleen gebruiken binnen de aangemelde app. */
export function useMe() {
  const data = useData()
  const me = data.residents.find((r) => r.id === data.meId)
  if (!me) throw new Error('useMe zonder aangemelde bewoner')
  return me
}

/** Alle brandende lichten, nieuwste eerst. */
export function useLights() {
  const data = useData()
  const at = useNow()
  return useMemo(
    () =>
      data.residents
        .flatMap((resident) => {
          const status = data.statuses[resident.id]
          return isLit(status, at) ? [{ resident, status }] : []
        })
        .sort((a, b) => b.status.startedAt - a.status.startedAt),
    [data, at],
  )
}
export type Light = ReturnType<typeof useLights>[number]

const subscribeHash = (l: () => void) => {
  window.addEventListener('hashchange', l)
  return () => window.removeEventListener('hashchange', l)
}
export function useRoute() {
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash)
  const [page = '', param = ''] = hash.replace(/^#\/?/, '').split('/')
  return { page, param: decodeURIComponent(param) }
}
export const go = (path: string) => {
  window.location.hash = path
}

export interface Ui {
  openRoom(room: RoomId): void
  openShare(tab?: 'light' | 'invite'): void
  toast(message: string): void
}
export const UiContext = createContext<Ui | null>(null)
export function useUi() {
  const ui = useContext(UiContext)
  if (!ui) throw new Error('UiContext ontbreekt')
  return ui
}
