import { useEffect, useRef } from 'react'
import type { RoomId } from '../data/building'
import { createBuilding, type SceneState } from './scene'

export interface BuildingCanvasProps extends SceneState {
  label: string
  intro?: boolean
  onPick?: (target: RoomId | 'festus') => void
  onFail: () => void
}

/** Wordt pas geladen als hij in beeld komt; three.js zit alleen in dit deel. */
export default function BuildingCanvas({ lit, myRoom, festusLit, label, intro = false, onPick, onFail }: BuildingCanvasProps) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof createBuilding>>(undefined)
  const handlers = useRef({ onPick, onFail })
  const state = useRef<SceneState>({ lit, myRoom, festusLit })

  useEffect(() => {
    handlers.current = { onPick, onFail }
  }, [onPick, onFail])

  useEffect(() => {
    // Een eigen canvas per keer: een afgesloten WebGL-context is niet opnieuw te gebruiken.
    const canvas = document.createElement('canvas')
    canvas.className = 'block size-full touch-pan-y'
    host.current?.append(canvas)
    try {
      scene.current = createBuilding(canvas, {
        intro,
        still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        onPick: (target) => handlers.current.onPick?.(target),
      })
      scene.current.update(state.current)
    } catch {
      handlers.current.onFail()
    }
    return () => {
      scene.current?.dispose()
      scene.current = undefined
      canvas.remove()
    }
  }, [intro])

  const key = [...lit].sort().join()
  useEffect(() => {
    state.current = { lit: new Set(key ? key.split(',') : []), myRoom, festusLit }
    scene.current?.update(state.current)
  }, [key, myRoom, festusLit])

  return <div ref={host} role="img" aria-label={label} className="absolute inset-0" />
}
