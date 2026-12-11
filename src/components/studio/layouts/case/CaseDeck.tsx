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
import { getSlides, type CaseSlide, type Project } from '../data'
import DeckTweaks from './DeckTweaks'
import useDeckTweaks, { type DeckTweaks as Tweaks } from './useDeckTweaks'

/** A flick this fast changes card however short the drag was, in px/s. */
const SWIPE_VELOCITY = 400
/** A slow drag has to travel this far to count, in px. */
const SWIPE_DISTANCE = 110

/** Alternating rest angles for the thumbnail fan, in degrees. */
const FAN = [-4, 3, -2, 4, -3, 2]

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
        {project.headline}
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

function SlideFace({ slide, number }: { slide: CaseSlide; number: number }) {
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
        {slide.image ? (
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
}: {
  card: Card
  project: Project
  draggable: boolean
  onSwipe: (dir: 1 | -1) => void
}) {
  const x = useMotionValue(0)
  const tilt = useTransform(x, [-320, 320], [-7, 7])

  function handleDragEnd(_: unknown, info: PanInfo) {
    const { offset, velocity } = info
    if (offset.x < -SWIPE_DISTANCE || velocity.x < -SWIPE_VELOCITY) onSwipe(1)
    else if (offset.x > SWIPE_DISTANCE || velocity.x > SWIPE_VELOCITY) onSwipe(-1)
  }

  return (
    <motion.div
      className={`case-deck-face${card.kind === 'intro' ? ' case-deck-face--intro' : ''}`}
      style={{ x, rotate: tilt }}
      drag={draggable ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.6}
      onDragEnd={handleDragEnd}
    >
      {card.kind === 'intro' ? (
        <IntroFace project={project} />
      ) : (
        <SlideFace slide={card.slide} number={card.number} />
      )}
    </motion.div>
  )
}

/**
 * The case study as a full-screen deck: the active card front and centre with
 * its text in the left third, and every card waiting in a fanned row that
 * peeks up from the bottom of the screen.
 *
 * The page's own scroll drives it: the screen is pinned inside a section one
 * step taller per card, and the card shown is whichever step the reader has
 * scrolled to. Swipe, the buttons, the arrow keys and the thumbnails move the
 * scroll position rather than the card, so scroll stays the single source of
 * truth and the two can never disagree.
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

  const scrollRef = useRef<HTMLDivElement>(null)
  const [[index, dir], setPosition] = useState<[number, number]>([0, 1])

  const show = useCallback((target: number) => {
    setPosition((current) => (current[0] === target ? current : [target, target > current[0] ? 1 : -1]))
  }, [])

  /** Pixels of scroll per card, and where the section starts on the page. */
  const measure = useCallback(() => {
    const el = scrollRef.current
    if (!el || total < 2) return null
    return {
      step: (el.offsetHeight - window.innerHeight) / (total - 1),
      top: el.getBoundingClientRect().top + window.scrollY,
    }
  }, [total])

  useEffect(() => {
    function sync() {
      const m = measure()
      if (!m || m.step <= 0) return
      show(Math.min(total - 1, Math.max(0, Math.round((window.scrollY - m.top) / m.step))))
    }

    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [measure, show, total])

  function goTo(target: number) {
    const clamped = Math.min(total - 1, Math.max(0, target))
    if (clamped === index) return
    show(clamped)
    const m = measure()
    // Instant: a smooth scroll would pass through every card in between
    if (m) window.scrollTo({ top: m.top + clamped * m.step, behavior: 'instant' })
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowLeft') goTo(index - 1)
    else if (e.key === 'ArrowRight') goTo(index + 1)
    else return
    e.preventDefault()
  }

  const cardLabel = (card: Card) => (card.kind === 'intro' ? 'Overview' : card.slide.label)

  const motionCustom: Motion = { dir, t: tweaks }

  const deck = (
    <section
      className="case-deck"
      style={{ ['--tint' as string]: `var(--tint-${project.tint})` }}
      aria-roledescription="carousel"
      aria-label={`${project.company} case study`}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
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
              draggable={total > 1}
              onSwipe={(d) => goTo(index + d)}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="case-deck-pager">
        <button
          type="button"
          className="case-deck-arrow studio-alt-press"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          aria-label="Previous card"
        >
          <span aria-hidden="true">←</span>
        </button>

        <ol className="case-deck-thumbs">
          {cards.map((card, i) => {
            const image = card.kind === 'slide' ? card.slide.image : project.screenshot
            return (
              <li key={i} style={{ ['--fan' as string]: `${FAN[i % FAN.length]}deg` }}>
                <button
                  type="button"
                  className="case-deck-thumb"
                  onClick={() => goTo(i)}
                  aria-current={i === index ? 'true' : undefined}
                  aria-label={`Card ${i + 1}: ${cardLabel(card)}`}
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

        <button
          type="button"
          className="case-deck-arrow studio-alt-press"
          onClick={() => goTo(index + 1)}
          disabled={index === total - 1}
          aria-label="Next card"
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  )

  return (
    <div ref={scrollRef} className="case-scroll" style={{ ['--deck-cards' as string]: String(total) }}>
      <div className="case-full">
        {header}
        <main className="case-full-main">
          {heading}
          {deck}
        </main>
      </div>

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
