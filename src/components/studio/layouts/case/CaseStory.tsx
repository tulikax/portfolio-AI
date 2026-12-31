import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { getSlides, type CaseScreen, type CaseSlide, type Project } from '../data'
import CaseVisual from './CaseVisual'
import ScreenZoom from './ScreenZoom'
import SectionHead from './SectionHead'
import SectionScroller from './SectionScroller'
import { INTRO_ID, partId, toSections } from './sections'
import WatchScene, { type Chapter } from './WatchScene'
import './story.css'

/** The opening's place in the chapter order. */
const INTRO = -1
/** How long a chapter has to stay put before the watch follows, so a long scroll doesn't play them all, in ms. */
const SETTLE = 140
/** The line a chapter crosses to become the current one: low enough to clear the watch on a phone. */
const READING_LINE = '-60% 0px -39% 0px'

type SceneContent = { before: CaseSlide[]; chapters: Chapter[] }

/** The slides in their scenes, as `scenes` counts them, and those left over. A slide with a guided watch is a chapter. */
function arrange(project: Project) {
  const slides = getSlides(project)
  const scenes: SceneContent[] = []
  let slideCount = 0
  let chapterCount = 0
  for (const count of project.caseStudy.scenes ?? [slides.length]) {
    const scene: SceneContent = { before: [], chapters: [] }
    for (const slide of slides.slice(slideCount, slideCount + count)) {
      const screen = slide.screens?.[0]
      if (screen?.tour) {
        const { tour } = screen
        scene.chapters.push({ index: chapterCount++, slide, screen, tour, faces: tour.steps.map((step) => step.face) })
      } else {
        scene.before.push(slide)
      }
    }
    slideCount += count
    scenes.push(scene)
  }
  return { scenes, after: slides.slice(slideCount) }
}

/**
 * The case study as one page around a working watch. The watch stays in view
 * while the text scrolls past, on the right in one scene and on the left in the
 * next, and plays whichever chapter is being read. The page scrolls normally.
 */
export default function CaseStory({
  project,
  header,
  heading,
  back,
  next,
}: {
  project: Project
  header: ReactNode
  heading: ReactNode
  back: ReactNode
  next: ReactNode
}) {
  const { scenes, after } = useMemo(() => arrange(project), [project])
  const [active, setActive] = useState(INTRO)
  const [zoom, setZoom] = useState<{ screens: CaseScreen[]; index: number } | null>(null)

  const sections = useRef<(HTMLElement | null)[]>([])
  // Both count as before the first chapter
  const hero = useRef<HTMLDivElement>(null)
  const opening = useRef<HTMLDivElement>(null)
  const settling = useRef(0)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.filter((e) => e.isIntersecting).pop()
        if (!entry) return
        const index = sections.current.indexOf(entry.target as HTMLElement)
        window.clearTimeout(settling.current)
        settling.current = window.setTimeout(() => setActive(index), SETTLE)
      },
      { rootMargin: READING_LINE },
    )
    for (const el of [hero.current, opening.current, ...sections.current]) if (el) observer.observe(el)
    return () => {
      observer.disconnect()
      window.clearTimeout(settling.current)
    }
  }, [])

  function open(index: number) {
    window.clearTimeout(settling.current)
    setActive(index)
  }

  return (
    <div className="story" style={{ ['--tint' as string]: `var(--tint-${project.tint})` }}>
      {header}
      <main className="story-main">
        {heading}
        <div className="story-bar">
          {back}
          {next}
        </div>

        {scenes.map(({ before, chapters }, i) => (
          <WatchScene
            key={i}
            name={project.company}
            side={i % 2 ? 'left' : 'right'}
            chapters={chapters}
            active={active}
            onOpen={open}
            sectionRef={(index, el) => {
              sections.current[index] = el
            }}
            hero={
              i === 0 && (
                <div className="story-hero" id={INTRO_ID} ref={hero}>
                  <p className="story-label">
                    {project.company}, {project.when.toLowerCase()}
                  </p>
                  <p className="story-headline" aria-hidden="true">
                    {project.caseStudy.headline ?? project.headline}
                  </p>
                  {project.caseStudy.cover && <p className="story-body">{project.caseStudy.cover.note}</p>}
                </div>
              )
            }
            opening={
              before.length > 0 && (
                <div ref={i === 0 ? opening : undefined}>
                  {before.map((slide) => (
                    <section key={slide.label} id={partId(slide.label)} className="story-section">
                      <SectionHead slide={slide} />
                      {slide.visual && <CaseVisual visual={slide.visual} />}
                    </section>
                  ))}
                </div>
              )
            }
          />
        ))}

        {after.map((slide) => (
          <section key={slide.label} id={partId(slide.label)} className={slide.screens ? 'story-wide story-archive' : 'story-wide'}>
            <div>
              <SectionHead slide={slide} />
            </div>
            {slide.visual && <CaseVisual visual={slide.visual} />}
            {slide.screens && (
              <ul className="story-screens">
                {slide.screens.map((screen, i, screens) => (
                  <li key={screen.name}>
                    <button
                      type="button"
                      className="case-screen studio-alt-press"
                      style={{ ['--ratio' as string]: screen.ratio }}
                      onClick={() => setZoom({ screens, index: i })}
                      aria-label={`Enlarge ${screen.name}`}
                    >
                      <img src={screen.src} alt={screen.alt} loading="lazy" decoding="async" />
                    </button>
                    <span aria-hidden="true">{screen.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <div className="story-end">
          {back}
          {next}
        </div>
      </main>
      <SectionScroller
        sections={toSections(getSlides(project).map(({ label, theme }) => ({ id: partId(label), theme })))}
        // Clear of the watch, which fills the top half on a phone
        line="-39%"
      />

      {zoom && (
        <ScreenZoom
          screens={zoom.screens}
          index={zoom.index}
          onChange={(index) => setZoom({ ...zoom, index })}
          onClose={() => setZoom(null)}
        />
      )}
    </div>
  )
}
