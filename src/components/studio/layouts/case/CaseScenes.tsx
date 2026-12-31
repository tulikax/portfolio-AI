import { useRef, useState, type ReactNode } from 'react'
import { getSlides, type CaseSlide, type Project } from '../data'
import { SummaryEvidence } from './CaseSummary'
import CaseVisual from './CaseVisual'
import { StateCaption, StatePicker, StatePictures } from './SceneStates'
import SectionHead from './SectionHead'
import SectionScroller from './SectionScroller'
import { FINDINGS_ID, INTRO_ID, partId, toSections } from './sections'
import { StageShown } from './stageShown'
import StageMotion, { type MotionHandle } from './motion/StageMotion'
import StageVideo from './StageVideo'
import { useReached } from './useReached'
import './story.css'
import './scenes.css'

/** A block of text and the picture that stays put while it is read. */
type Beat = { key: string; id: string; text: ReactNode; media?: ReactNode } & Pick<CaseSlide, 'states' | 'steps' | 'motion'>

function Stats({ stats }: { stats: NonNullable<CaseSlide['stats']> }) {
  return (
    <ul className="case-deck-stats">
      {stats.map((stat) => (
        <li key={stat.title}>
          <span className="case-deck-figure">{stat.figure}</span>
          <span className="case-deck-stat-title">{stat.title}</span>
          <span className="case-deck-stat-body">{stat.body}</span>
        </li>
      ))}
    </ul>
  )
}

function slideMedia({ visual, pending, image, video, words, motion }: Omit<CaseSlide, 'label' | 'title'>): ReactNode {
  if (video) return <StageVideo video={video} />
  if (motion) return <StageMotion motion={motion} />
  if (visual) return <CaseVisual visual={visual} />
  if (pending) {
    return (
      <div className="case-deck-pending">
        <p>{pending.note}</p>
        <ul>
          {pending.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    )
  }
  if (words) {
    // Repeats the copy, so it is only for the eye
    return (
      <p className="scene-words" aria-hidden="true">
        {words}
      </p>
    )
  }
  return image && <img src={image.src} alt={image.alt} decoding="async" />
}

const slideBeat = (slide: CaseSlide, shown?: string): Beat => ({
  key: slide.label,
  id: partId(slide.label),
  text: (
    <>
      <SectionHead slide={slide} />
      {slide.stats && <Stats stats={slide.stats} />}
    </>
  ),
  // The opening already shows this one, so it stays up instead of appearing twice
  media: slide.image && slide.image.src === shown ? undefined : slideMedia(slide),
  states: slide.states,
  steps: slide.steps,
  motion: slide.motion,
})

/** The page's opening, then the context when the project has a summary. */
function openingBeats(project: Project): Beat[] {
  const { headline, summary, details, opening } = project.caseStudy
  const beats: Beat[] = [
    {
      key: 'opening',
      id: INTRO_ID,
      text: (
        <>
          <p className="story-label">
            {project.company}, {project.when.toLowerCase()}
          </p>
          {/* The page's h1 carries the same sentence */}
          <p className="story-headline" aria-hidden="true">
            {headline ?? project.headline}
          </p>
          {summary ? (
            <p className="story-body">{summary.meta}</p>
          ) : (
            <dl className="scene-facts">
              {details.map((detail) => (
                <div key={detail.label}>
                  <dt>{detail.label}</dt>
                  <dd>{detail.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </>
      ),
      media: slideMedia(opening ?? { image: project.screenshot }),
    },
  ]
  summary?.context.forEach((slide, i, all) => {
    const beat = slideBeat(slide)
    beats.push(
      i < all.length - 1
        ? beat
        : {
            ...beat,
            text: (
              <>
                {beat.text}
                <p className="scene-brief">{summary.brief}</p>
              </>
            ),
          },
    )
  })
  return beats
}

/**
 * Text that scrolls past a picture held in place beside it. Each beat owns its
 * picture, so on a phone the two simply follow one another; on a wider screen
 * the pictures stack in one pinned frame and fade as the text moves on.
 */
function Scene({ beats, side }: { beats: Beat[]; side: 'left' | 'right' }) {
  const active = useReached(beats.map((beat) => beat.id))
  const [swaps, setSwaps] = useState<Record<string, { current: number; held: boolean }>>({})
  const motions = useRef<Record<string, MotionHandle | null>>({})

  // A beat with no picture of its own leaves the last one up
  const shown = beats.reduce((last, beat, i) => (i <= active && (beat.media || beat.states) ? i : last), 0)

  return (
    <div className="scene" data-side={side} style={{ ['--beats' as string]: beats.length }}>
      {beats.map(({ key, id, text, states, steps, motion, media: picture }, i) => {
        const swap = swaps[key] ?? { current: 0, held: false }
        const change = (to: Partial<typeof swap>) => setSwaps((all) => ({ ...all, [key]: { ...swap, ...to } }))
        const list = states ?? steps
        const media = states ? (
          <StatePictures
            states={states}
            current={swap.current}
            held={swap.held}
            caption={<StateCaption states={states} current={swap.current} unit="Round" />}
            onShow={(current) => change({ current })}
            onHold={(held) => change({ held })}
          />
        ) : steps && motion ? (
          <StageMotion
            motion={motion}
            caption={<StateCaption states={steps} current={swap.current} unit="Step" />}
            onStep={(current) => {
              if (current !== swap.current) change({ current })
            }}
            ref={(handle) => {
              motions.current[key] = handle
            }}
          />
        ) : (
          picture
        )
        return (
          <section key={key} className="scene-beat">
            <div
              id={id}
              className="scene-text"
              style={{ ['--row' as string]: i + 1 }}
            >
              {text}
              {list && (
                <StatePicker
                  states={list}
                  kind={states ? 'timeline' : 'flow'}
                  current={swap.current}
                  onPick={(current) => {
                    change({ current, held: true })
                    motions.current[key]?.jump(current)
                  }}
                />
              )}
            </div>
            {media && (
              <div className="scene-stage" data-shown={i === shown || undefined}>
                <StageShown value={i === shown}>{media}</StageShown>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

/**
 * The case study as one scrolling page of scenes. The pictures hold still while
 * the story moves, on the right in one scene and on the left in the next.
 */
export default function CaseScenes({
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
  const { scenes = [], summary } = project.caseStudy
  const slides = getSlides(project)
  const starts = scenes.map((_, i) => scenes.slice(0, i).reduce((sum, n) => sum + n, 0))
  const rest = slides.slice(scenes.reduce((sum, n) => sum + n, 0))
  const toPart = ({ label, theme }: CaseSlide) => ({ id: partId(label), theme })
  const sections = toSections([
    ...(summary?.context ?? []).map(toPart),
    ...slides.slice(0, scenes[0]).map(toPart),
    ...(summary ? [{ id: FINDINGS_ID, theme: 'Research' as const }] : []),
    ...slides.slice(scenes[0]).map(toPart),
  ])

  return (
    <div className="story" style={{ ['--tint' as string]: `var(--tint-${project.tint})` }}>
      {header}
      <main className="story-main">
        {heading}
        <div className="story-bar">
          {back}
          {next}
        </div>

        {scenes.map((count, i) => {
          const beats = slides
            .slice(starts[i], starts[i] + count)
            .map((slide) => slideBeat(slide, i === 0 && !project.caseStudy.opening ? project.screenshot?.src : undefined))
          return (
            <div key={`${project.slug}-${i}`} className="scene-block">
              <Scene beats={i === 0 ? [...openingBeats(project), ...beats] : beats} side={i % 2 ? 'left' : 'right'} />
              {i === 0 && summary && (
                <section id={FINDINGS_ID} className="story-wide scene-evidence">
                  <SummaryEvidence summary={summary} />
                </section>
              )}
            </div>
          )
        })}

        {rest.map((slide) => (
          <section key={slide.label} id={partId(slide.label)} className="story-wide">
            {slideBeat(slide).text}
            {slideMedia(slide)}
          </section>
        ))}

        <div className="story-end">
          {back}
          {next}
        </div>
      </main>
      <SectionScroller sections={sections} />
    </div>
  )
}
