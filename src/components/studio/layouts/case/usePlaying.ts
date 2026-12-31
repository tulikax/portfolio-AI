import { useContext, useEffect, useRef, useState } from 'react'
import { StageShown } from './stageShown'

/**
 * Whether a clip or animation should be running: in view, not stopped, and the
 * picture its scene is showing. On a wide screen every picture in a scene is on
 * screen at once, stacked, so being in view isn't enough.
 */
export function usePlaying<T extends HTMLElement>() {
  const shown = useContext(StageShown)
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  const [stopped, setStopped] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [stacked, setStacked] = useState(() => window.matchMedia('(min-width: 900px)').matches)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 })
    observer.observe(el)
    const wide = window.matchMedia('(min-width: 900px)')
    const onChange = () => setStacked(wide.matches)
    wide.addEventListener('change', onChange)
    return () => {
      observer.disconnect()
      wide.removeEventListener('change', onChange)
    }
  }, [])

  return { ref, playing: inView && !stopped && (shown || !stacked), stopped, setStopped }
}
