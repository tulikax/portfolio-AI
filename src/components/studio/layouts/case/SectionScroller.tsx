import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import type { Section } from './sections'
import { useReached } from './useReached'
import './sectionScroller.css'

/**
 * Where you are in a case study, and a way to any other part of it. A column of
 * marks at the window's edge that names its parts on hover; on a narrow screen,
 * a button that names the current part and opens the list.
 */
export default function SectionScroller({
  sections,
  line = '-65%',
}: {
  sections: Section[]
  /** How far up from the window's foot a section's top has to be to count as current */
  line?: string
}) {
  const reached = useReached(
    sections.map(({ id }) => id),
    line,
  )
  const [atEnd, setAtEnd] = useState(false)
  // A short last part can't scroll as far as the line, so the foot of the page counts as reaching it
  const current = atEnd ? sections.length - 1 : reached
  const reduceMotion = useReducedMotion()
  const [open, setOpen] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function onScroll() {
      const { scrollHeight, clientHeight } = document.documentElement
      setAtEnd(window.scrollY > 0 && window.scrollY + clientHeight >= scrollHeight - 2)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    function onPointer(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function go(id: string) {
    setOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' })
  }

  return (
    <nav ref={nav} className="section-scroller" aria-label="Sections" data-open={open || undefined}>
      <ol id="section-scroller-list">
        {sections.map(({ id, label }, i) => (
          <li key={id}>
            <button
              type="button"
              aria-label={label}
              aria-current={i === current ? 'true' : undefined}
              data-past={i < current || undefined}
              onClick={() => go(id)}
            >
              <span>{label}</span>
              <i aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
      <button
        ref={toggle}
        type="button"
        className="section-scroller-toggle studio-alt-press"
        aria-expanded={open}
        aria-controls="section-scroller-list"
        onClick={() => setOpen(!open)}
      >
        <span className="sr-only">Sections. Now on </span>
        <span>
          {current + 1}/{sections.length}
        </span>
        <strong>{sections[current]?.label}</strong>
        <svg viewBox="0 0 10 6" aria-hidden="true">
          <path d="m1 5 4-4 4 4" />
        </svg>
      </button>
    </nav>
  )
}
