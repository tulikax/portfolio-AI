import { useCallback, useEffect, useState } from 'react'

/**
 * How one card hands over to the next. Enter values are where the incoming
 * card starts; exit values are where the outgoing card ends. Horizontal values
 * and angles are mirrored when moving backwards.
 */
export type DeckTweaks = {
  enterDuration: number
  exitDuration: number
  bounce: number
  enterX: number
  enterY: number
  enterScale: number
  enterOpacity: number
  enterFlip: number
  enterTilt: number
  exitX: number
  exitY: number
  exitScale: number
  exitOpacity: number
  exitFlip: number
  exitTilt: number
}

export const DEFAULT_TWEAKS: DeckTweaks = {
  enterDuration: 0.55,
  exitDuration: 0.32,
  bounce: 0.18,
  enterX: 0,
  enterY: 72,
  enterScale: 0.9,
  enterOpacity: 0,
  enterFlip: 18,
  enterTilt: 3,
  exitX: 42,
  exitY: 0,
  exitScale: 0.88,
  exitOpacity: 0,
  exitFlip: 25,
  exitTilt: 6,
}

const STORAGE_KEY = 'studio-deck-tweaks'

function load(): DeckTweaks {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    return stored ? { ...DEFAULT_TWEAKS, ...stored } : DEFAULT_TWEAKS
  } catch {
    return DEFAULT_TWEAKS
  }
}

/** The deck's transition settings, remembered across reloads in this browser. */
export default function useDeckTweaks() {
  const [tweaks, setTweaks] = useState<DeckTweaks>(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tweaks))
  }, [tweaks])

  const setTweak = useCallback(<K extends keyof DeckTweaks>(key: K, value: DeckTweaks[K]) => {
    setTweaks((current) => ({ ...current, [key]: value }))
  }, [])

  const reset = useCallback(() => setTweaks(DEFAULT_TWEAKS), [])

  return { tweaks, setTweak, reset }
}
