import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import type { CaseScreen, CaseSlide } from '../data'
import SectionHead from './SectionHead'
import { partId } from './sections'
import { WatchView } from './watch/LiveWatch'
import useWatch from './watch/useWatch'
import type { WatchFace } from './watch/watchState'
import type { Tour } from './watch/WatchTour'

/** What the watch shows before the first chapter: a set being counted. */
const OPENING: WatchFace = 'count'

/** A slide with a guided watch. `index` is its place among all the chapters. */
export type Chapter = { index: number; slide: CaseSlide; screen: CaseScreen; tour: Tour; faces: WatchFace[] }

/**
 * A run of chapters around one working watch, which holds still while they
 * scroll past and plays whichever is being read. It rests while another scene
 * is being read.
 */
export default function WatchScene({
  name,
  side,
  chapters,
  active,
  hero,
  opening,
  onOpen,
  sectionRef,
}: {
  name: string
  side: 'left' | 'right'
  chapters: Chapter[]
  /** The chapter being read, anywhere on the page */
  active: number
  hero?: ReactNode
  /** Sections with no watch of their own, read before the first chapter */
  opening?: ReactNode
  onOpen: (index: number) => void
  sectionRef: (index: number, el: HTMLElement | null) => void
}) {
  const reduceMotion = !!useReducedMotion()
  const chapter = chapters.find(({ index }) => index === active) ?? chapters[0]
  // The opening has no chapters, so its watch runs until the first one opens
  const reading = chapters.length ? chapters.some(({ index }) => index === active) : active < 0
  const watch = useWatch(chapter?.faces[0] ?? OPENING, chapter?.faces, !reading)
  const { state, dispatch } = watch
  const current = useRef(chapter?.index)

  // Arriving at a chapter hands it the watch, from its first step
  const wasReading = useRef(reading)
  useEffect(() => {
    const arrived = reading && !wasReading.current
    wasReading.current = reading
    if (!reading) return
    if (chapter && (arrived || current.current !== chapter.index)) {
      current.current = chapter.index
      dispatch({ type: 'reset', face: chapter.faces[0], tour: chapter.faces, paused: reduceMotion })
    } else if (arrived) {
      dispatch({ type: 'reset', face: OPENING, paused: reduceMotion })
    }
  }, [reading, chapter, dispatch, reduceMotion])

  // The step beside the watch already says what to do; other faces still need telling
  const guided = chapter?.faces.includes(state.face) && !(state.face === 'summary' && state.prSeen)

  function pickStep(to: Chapter, face: WatchFace) {
    if (to.index !== active) {
      // Started here, so that arriving doesn't start it over and lose the step
      wasReading.current = true
      current.current = to.index
      dispatch({ type: 'reset', face: to.faces[0], tour: to.faces, paused: reduceMotion })
      onOpen(to.index)
    }
    dispatch({ type: 'jump', face })
  }

  return (
    <div className="story-grid" data-side={side}>
      {hero}

      <div className="story-stage">
        <div className="story-watch" data-guided={guided || undefined}>
          <WatchView watch={watch} name={chapter?.screen.name ?? name} />
        </div>
      </div>

      <div className="story-chapters">
        {opening}
        {chapters.map((item) => {
          const { index, slide, screen, tour } = item
          return (
            <section
              key={slide.label}
              id={partId(slide.label)}
              className="story-section"
              data-active={index === active || undefined}
              ref={(el) => sectionRef(index, el)}
            >
              <SectionHead slide={slide} />
              <ol className="story-steps" data-problems={tour.problems || undefined}>
                {tour.steps.map((step, n) => (
                  <li key={step.face}>
                    <button
                      type="button"
                      aria-current={index === active && state.step === step.face ? 'step' : undefined}
                      onClick={() => pickStep(item, step.face)}
                    >
                      <span className="story-step-number" aria-hidden="true">
                        {tour.problems ? '!' : n + 1}
                      </span>
                      <strong>{step.title}</strong>
                      <span className="story-step-direction">{step.direction}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <details className="story-notes">
                <summary>Why it works this way</summary>
                <ul>
                  {screen.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </details>
            </section>
          )
        })}
      </div>
    </div>
  )
}
