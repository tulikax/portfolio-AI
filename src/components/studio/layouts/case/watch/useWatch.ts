import { useEffect, useReducer } from 'react'
import { useReducedMotion } from 'framer-motion'
import { initialWatch, watchReducer, type WatchFace } from './watchState'

/** How long one step takes on the faces that move by themselves, in ms. */
const TICK: Partial<Record<WatchFace, number>> = {
  count: 1300,
  pace: 1300,
  lost: 1300,
  complete: 1000,
  recap: 1000,
  vitals: 1000,
  rest: 1000,
  offline: 1000,
  timed: 1000,
}

/** The state of one watch, and the clock that drives it. The clock stops while the watch is `resting`. */
export default function useWatch(start: WatchFace, tour?: WatchFace[], resting = false) {
  const reduceMotion = !!useReducedMotion()
  const from = { face: start, paused: reduceMotion, tour }
  const [state, dispatch] = useReducer(watchReducer, from, initialWatch)
  // A tour needs a clock even on the faces that would otherwise sit still
  const interval = TICK[state.face] ?? (state.demo && state.tour ? 1000 : undefined)

  useEffect(() => {
    if (!interval || state.paused || resting) return
    const id = window.setInterval(() => dispatch({ type: 'tick' }), interval)
    return () => window.clearInterval(id)
  }, [interval, state.paused, resting])

  return { state, dispatch, moves: !!interval, reset: () => dispatch({ type: 'reset', ...from }) }
}

export type Watch = ReturnType<typeof useWatch>
