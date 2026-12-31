import { useEffect, useState } from 'react'

/**
 * Which of a page's parts is being read: the last whose top has passed a line
 * down the window. Counting them all keeps it right when a jump skips some.
 */
export function useReached(ids: string[], line = '-50%') {
  const [reached, setReached] = useState(0)
  const key = ids.join('|')

  useEffect(() => {
    const above = new Set<Element>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) above.add(target)
          else above.delete(target)
        }
        setReached(Math.max(0, above.size - 1))
      },
      // Reaches far above the window, so everything already passed still counts
      { rootMargin: `1000000px 0px ${line} 0px` },
    )
    for (const id of key.split('|')) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [key, line])

  return reached
}
