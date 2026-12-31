import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
  type Variants,
} from 'framer-motion'
import { getSlides, type CaseScreen, type CaseSlide, type Project } from '../data'
import useFinePointer from '../useFinePointer'
import CaseSummary from './CaseSummary'
import CaseVisual from './CaseVisual'
import DeckTweaks from './DeckTweaks'
import ScreenRow from './ScreenRow'
import ScreenZoom from './ScreenZoom'
import WatchTour from './watch/WatchTour'
import useDeckTweaks, { type DeckTweaks as Tweaks } from './useDeckTweaks'

/** A flick this fast changes card however short the drag was, in px/s. */
const SWIPE_VELOCITY = 400
/** A slow drag has to travel this far to count, in px. */
const SWIPE_DISTANCE = 110
/** Wheel travel that counts as a deliberate scroll, in px. */
const WHEEL_DISTANCE = 30
/** A pause this long between wheel events ends a gesture, in ms. */
const WHEEL_GESTURE_GAP = 160
/** After a step, the trailing momentum of the same gesture is ignored this long, in ms. */
const WHEEL_SETTLE = 200

/** Alternating rest angles for the thumbnail fan, in degrees. */
const FAN = [-4, 3, -2, 4, -3, 2]

/** Places where a wheel or a swipe scrolls something of their own, not the deck. */
const OWN_SCROLL = '.deck-tweaks, dialog, [data-wheel="own"]'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * The delivered width is baked into the Cloudinary URL; a thumbnail asks for a
 * small one rather than shrinking a 2400px screenshot in the browser.
 */
const thumbSrc = (src: string) => src.replace(/,w_\d+\//, ',w_480/')

type Motion = { dir: number; t: Tweaks }

/**
 * `dir` is +1 moving forward and -1 moving back. By default the outgoing card
 * is flung the way the reader is travelling, turning on its vertical axis as
 * it goes, and the incoming one rises from the thumbnail row and turns back to
 * face them. Every value comes from the tweak settings.
 */
const cardVariants: Variants = {
  enter: ({ dir, t }: Motion) => ({
    opacity: t.enterOpacity,
    x: `${dir * t.enterX}%`,
    y: t.enterY,
    scale: t.enterScale,
    rotate: dir * t.enterTilt,
    rotateY: -dir * t.enterFlip,
  }),
  center: ({ t }: Motion) => ({
    opacity: 1,
    x: '0%',
    y: 0,
    scale: 1,
    rotate: 0,
    rotateY: 0,
    transition: { type: 'spring', duration: t.enterDuration, bounce: t.bounce },
  }),
  exit: ({ dir, t }: Motion) => ({
    opacity: t.exitOpacity,
    x: `${-dir * t.exitX}%`,
    y: t.exitY,
    scale: t.exitScale,
    rotate: -dir * t.exitTilt,
    rotateY: dir * t.exitFlip,
    transition: { duration: t.exitDuration, ease: [0.23, 1, 0.32, 1] },
  }),
}

const fadeVariants: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
}

type OpenScreen = (screens: CaseScreen[], index: number) => void

type Card = { kind: 'intro' } | { kind: 'slide'; slide: CaseSlide; number: number }

/**
 * The opening card. The page's h1 lives outside the deck so it survives the
 * card leaving, which makes the headline here a visual repeat of it.
 */
function IntroFace({ project }: { project: Project }) {
  return (
    <div className="case-deck-intro">
      <p className="case-deck-intro-meta">
        {project.company}, {project.when.toLowerCase()}
      </p>
      <p className="case-deck-intro-headline" aria-hidden="true">
        {project.caseStudy.headline ?? project.headline}
      </p>

      {project.tags.length > 0 && (
        <ul className="case-chips case-deck-intro-chips">
          {project.tags.map((tag) => (
            <li key={tag} className="case-chip">
              {tag}
            </li>
          ))}
        </ul>
      )}

      <dl className="case-deck-facts">
        {project.caseStudy.details.map((detail) => (
          <div key={detail.label}>
            <dt>{detail.label}</dt>
            <dd>{detail.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** The opening card when the project leads with its screens. */
function CoverFace({
  project,
  cover,
  onOpen,
}: {
  project: Project
  cover: NonNullable<Project['caseStudy']['cover']>
  onOpen: OpenScreen
}) {
  return (
    <>
      <div className="case-deck-text case-summary-text">
        <p className="case-deck-label">
          {project.company}, {project.when.toLowerCase()}
        </p>
        <div className="case-deck-text-main">
          <p className="case-summary-headline" aria-hidden="true">
            {project.caseStudy.headline ?? project.headline}
          </p>
          <p className="case-cover-note">{cover.note}</p>
        </div>
      </div>

      <div className="case-deck-media">
        <ScreenRow screens={cover.screens} onOpen={(i) => onOpen(cover.screens, i)} />
      </div>
    </>
  )
}

/** A card given over to its screens, with one line of text above them. */
function ScreensFace({
  slide,
  screens,
  onOpen,
}: {
  slide: CaseSlide
  screens: CaseScreen[]
  onOpen: OpenScreen
}) {
  const [first] = screens
  return (
    <>
      <div className="case-screens-head">
        <p className="case-deck-label">{slide.label}</p>
        <h2 className="case-deck-title">{slide.title}</h2>
        {slide.body && <p className="case-deck-body">{slide.body}</p>}
      </div>
      {first.tour ? (
        <WatchTour screen={first} tour={first.tour} onEnlarge={() => onOpen(screens, 0)} />
      ) : (
        <ScreenRow screens={screens} onOpen={(i) => onOpen(screens, i)} />
      )}
    </>
  )
}

function SlideFace({
  slide,
  number,
  onOpen,
}: {
  slide: CaseSlide
  number: number
  onOpen: OpenScreen
}) {
  const { screens } = slide
  return (
    <>
      <div className="case-deck-text">
        <div>
          <p className="case-deck-number" aria-hidden="true">
            {pad(number)}
          </p>
          <p className="case-deck-label">{slide.label}</p>
        </div>

        <div className="case-deck-text-main">
          <h2 className="case-deck-title">{slide.title}</h2>
          {slide.body && <p className="case-deck-body">{slide.body}</p>}
          {slide.stats && slide.stats.length > 0 && (
            <ul className="case-deck-stats">
              {slide.stats.map((stat) => (
                <li key={stat.title}>
                  <span className="case-deck-figure">{stat.figure}</span>
                  <span className="case-deck-stat-title">{stat.title}</span>
                  <span className="case-deck-stat-body">{stat.body}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="case-deck-media">
        {screens ? (
          <ScreenRow screens={screens} onOpen={(i) => onOpen(screens, i)} />
        ) : slide.visual ? (
          <CaseVisual visual={slide.visual} />
        ) : slide.pending ? (
          <div className="case-deck-pending">
            <p>{slide.pending.note}</p>
            <ul>
              {slide.pending.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : slide.image ? (
          <img src={slide.image.src} alt={slide.image.alt} draggable={false} decoding="async" />
        ) : (
          <span className="case-deck-media-title" aria-hidden="true">
            {slide.title}
          </span>
        )}
      </div>
    </>
  )
}

/**
 * The card's face. Draggable on its own, inside the element AnimatePresence
 * animates, so a swipe hands the exit animation the card exactly where the
 * finger left it rather than snapping it back to centre first.
 */
function CardFace({
  card,
  project,
  draggable,
  onSwipe,
  onOpen,
}: {
  card: Card
  project: Project
  draggable: boolean
  onSwipe: (dir: 1 | -1) => void
  onOpen: OpenScreen
}) {
  const x = useMotionValue(0)
  const tilt = useTransform(x, [-320, 320], [-7, 7])
  const dragged = useRef(false)

  function handleDragEnd(_: unknown, info: PanInfo) {
    const { offset, velocity } = info
    if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) onSwipe(1)
    else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) onSwipe(-1)
  }

  const summary = card.kind === 'intro' ? project.caseStudy.summary : undefined
  const cover = card.kind === 'intro' ? project.caseStudy.cover : undefined
  const fullScreens = card.kind === 'slide' && !card.slide.stats ? card.slide.screens : undefined
  const layout = fullScreens
    ? ' case-deck-face--screens'
    : cover || (card.kind === 'slide' && card.slide.screens)
      ? ' case-deck-face--split'
      : card.kind === 'intro' && !summary
        ? ' case-deck-face--intro'
        : ''

  return (
    <motion.div
      className={`case-deck-face${layout}`}
      style={{ x, rotate: tilt }}
      drag={draggable ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.6}
      onPointerDownCapture={() => (dragged.current = false)}
      onDragStart={() => (dragged.current = true)}
      onDragEnd={handleDragEnd}
      // Letting go of a swipe over a screen must not also enlarge it
      onClickCapture={(e) => {
        if (dragged.current) e.stopPropagation()
      }}
    >
      {summary ? (
        <CaseSummary project={project} summary={summary} />
      ) : cover ? (
        <CoverFace project={project} cover={cover} onOpen={onOpen} />
      ) : card.kind === 'intro' ? (
        <IntroFace project={project} />
      ) : fullScreens ? (
        <ScreensFace slide={card.slide} screens={fullScreens} onOpen={onOpen} />
      ) : (
        <SlideFace slide={card.slide} number={card.number} onOpen={onOpen} />
      )}
    </motion.div>
  )
}

/**
 * The case study as a full-screen deck: the active card front and centre with
 * its text in the left third, and every card waiting in a fanned row that
 * peeks up from the bottom of the screen.
 *
 * The page itself never scrolls. A scroll gesture — wheel, trackpad, or a
 * vertical swipe on touch — changes the card instead, one card per gesture.
 */
export default function CaseDeck({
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
  const cards: Card[] = [
    { kind: 'intro' },
    ...getSlides(project).map((slide, i): Card => ({ kind: 'slide', slide, number: i + 1 })),
  ]
  const total = cards.length
  const reduceMotion = useReducedMotion()
  const { tweaks, setTweak, reset } = useDeckTweaks()
  const [params] = useSearchParams()
  const showTweaks = import.meta.env.DEV || params.has('tweak')

  const [[index, dir], setPosition] = useState<[number, number]>([0, 1])
  const [zoom, setZoom] = useState<{ screens: CaseScreen[]; index: number } | null>(null)
  const finePointer = useFinePointer()

  /** Steps relative to whatever card is showing when the update lands. */
  const step = useCallback(
    (delta: number) => {
      setPosition((current) => {
        const target = Math.min(total - 1, Math.max(0, current[0] + delta))
        return target === current[0] ? current : [target, delta > 0 ? 1 : -1]
      })
    },
    [total],
  )

  function goTo(target: number) {
    const clamped = Math.min(total - 1, Math.max(0, target))
    if (clamped !== index) setPosition([clamped, clamped > index ? 1 : -1])
  }

  /**
   * Scrolling down anywhere on the page moves forward and scrolling up moves
   * back. Only the lists and dials on a live watch keep the wheel for themselves.
   *
   * A trackpad keeps firing wheel events for a second or more after the
   * fingers lift. That momentum only ever decays, so once a step has settled a
   * swell in the deltas is a fresh swipe and steps again straight away, rather
   * than waiting for the old gesture's tail to run out.
   */
  useEffect(() => {
    let travelled = 0
    let lastEvent = 0
    let lastSize = 0
    let steppedAt = -Infinity
    let spent = false

    function onWheel(e: WheelEvent) {
      if ((e.target as Element).closest(OWN_SCROLL)) return
      e.preventDefault()

      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1
      const delta = e.deltaY * unit
      const size = Math.abs(delta)
      const now = performance.now()

      const paused = now - lastEvent > WHEEL_GESTURE_GAP
      const swelled = now - steppedAt > WHEEL_SETTLE && size > lastSize * 1.5 + 4
      if (paused || (spent && swelled)) {
        spent = false
        travelled = 0
      }
      lastEvent = now
      lastSize = size
      if (spent || delta === 0) return

      if (Math.sign(delta) !== Math.sign(travelled)) travelled = 0
      travelled += delta
      if (Math.abs(travelled) < WHEEL_DISTANCE) return
      step(travelled > 0 ? 1 : -1)
      steppedAt = now
      spent = true
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [step])

  const touchStart = useRef<{ x: number; y: number } | null>(null)

  /** Vertical swipes only; a sideways one is the card's own drag. */
  function handleTouchEnd(e: React.TouchEvent) {
    const start = touchStart.current
    touchStart.current = null
    if (!start) return
    const dx = start.x - e.changedTouches[0].clientX
    const dy = start.y - e.changedTouches[0].clientY
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > SWIPE_DISTANCE / 2) step(dy > 0 ? 1 : -1)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') step(-1)
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') step(1)
    else return
    e.preventDefault()
  }

  const cardLabel = (card: Card) => (card.kind === 'intro' ? 'Overview' : card.slide.label)

  // On touch, a sideways swipe over a row of screens scrolls the row
  const active = cards[index]
  const hasScreens = active.kind === 'slide' ? !!active.slide.screens : !!project.caseStudy.cover
  const draggable = total > 1 && (finePointer || !hasScreens)

  const motionCustom: Motion = { dir, t: tweaks }

  const deck = (
    <section
      className="case-deck"
      style={{
        ['--tint' as string]: `var(--tint-${project.tint})`,
        ['--deck-open' as string]: `${tweaks.enterDuration}s`,
      }}
      aria-roledescription="carousel"
      aria-label={`${project.company} case study`}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onTouchStart={(e) => {
        const own = (e.target as Element).closest(OWN_SCROLL)
        touchStart.current = own ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }
      }}
      onTouchEnd={handleTouchEnd}
    >
      <div className="case-deck-bar">
        <div className="case-deck-bar-start">{back}</div>
        <span className="case-deck-count" aria-live="polite">
          <span className="studio-alt-sr">Card </span>
          {pad(index + 1)}
          <span aria-hidden="true"> / </span>
          <span className="studio-alt-sr"> of </span>
          {pad(total)}
        </span>
        <div className="case-deck-bar-end">{next}</div>
      </div>

      <div className="case-deck-viewport">
        <AnimatePresence initial={false} custom={motionCustom}>
          <motion.div
            key={index}
            className="case-deck-card"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${total}: ${cardLabel(cards[index])}`}
            custom={motionCustom}
            variants={reduceMotion ? fadeVariants : cardVariants}
            initial="enter"
            animate="center"
            exit="exit"
          >
            <CardFace
              card={cards[index]}
              project={project}
              draggable={draggable}
              onSwipe={(d) => goTo(index + d)}
              onOpen={(screens, i) => setZoom({ screens, index: i })}
            />
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          className="case-deck-arrow case-deck-arrow--prev studio-alt-press"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          aria-label="Previous card"
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          className="case-deck-arrow case-deck-arrow--next studio-alt-press"
          onClick={() => goTo(index + 1)}
          disabled={index === total - 1}
          aria-label="Next card"
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="case-deck-pager">
        <ol className="case-deck-thumbs" style={{ ['--count' as string]: Math.max(total - 2, 1) }}>
          {cards.map((card, i) => {
            const image = card.kind === 'slide' ? (card.slide.image ?? card.slide.screens?.[0]) : project.screenshot
            const offset = i - index
            const state = offset < 0 ? 'past' : offset === 0 ? 'current' : 'next'
            // Past cards pile against the left edge and upcoming ones against the
            // right, the nearest card on top of each so every label stays in view.
            // The current card lifts out from the middle, between the two.
            const x =
              state === 'past'
                ? `calc(${i} * var(--thumb-step))`
                : state === 'current'
                  ? 'calc(50cqw - var(--thumb-w) / 2)'
                  : `calc(100cqw - var(--thumb-w) - ${total - 1 - i} * var(--thumb-step))`
            const z = state === 'past' ? i + 1 : state === 'current' ? total + 2 : total + 1 - offset
            return (
              <li
                key={i}
                data-state={state}
                style={{
                  ['--x' as string]: x,
                  ['--fan' as string]: `${FAN[i % FAN.length]}deg`,
                  zIndex: z,
                }}
              >
                <button
                  type="button"
                  className="case-deck-thumb"
                  onClick={() => goTo(i)}
                  aria-current={i === index ? 'true' : undefined}
                  aria-label={`Card ${i + 1}: ${cardLabel(card)}`}
                  tabIndex={state === 'current' ? -1 : undefined}
                >
                  {image && <img src={thumbSrc(image.src)} alt="" loading="lazy" decoding="async" />}
                  <span className="case-deck-thumb-label" aria-hidden="true">
                    {card.kind === 'slide' && <span>{pad(card.number)}</span>}
                    {cardLabel(card)}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )

  return (
    <div className="case-full">
      {header}
      <main className="case-full-main">
        {heading}
        {deck}
      </main>

      {zoom && (
        <ScreenZoom
          screens={zoom.screens}
          index={zoom.index}
          onChange={(i) => setZoom({ ...zoom, index: i })}
          onClose={() => setZoom(null)}
        />
      )}

      {showTweaks && (
        <DeckTweaks
          tweaks={tweaks}
          onChange={setTweak}
          onReset={reset}
          onPreview={() => goTo(index < total - 1 ? index + 1 : 0)}
        />
      )}
    </div>
  )
}
