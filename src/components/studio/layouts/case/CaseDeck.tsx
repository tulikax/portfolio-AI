import { useState, type ReactNode } from 'react'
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

/**
 * `dir` is +1 moving forward and -1 moving back. The outgoing card is flung
 * the way the reader is travelling, turning on its vertical axis as it goes;
 * the incoming one rises from the thumbnail row and turns back to face them.
 */
const cardVariants: Variants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: '0%',
    y: 72,
    scale: 0.9,
    rotate: dir * 3,
    rotateY: dir * -18,
  }),
  center: {
    opacity: 1,
    x: '0%',
    y: 0,
    scale: 1,
    rotate: 0,
    rotateY: 0,
    transition: { type: 'spring', duration: 0.55, bounce: 0.18 },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: `${dir * -42}%`,
    y: 0,
    scale: 0.88,
    rotate: dir * -6,
    rotateY: dir * 25,
    transition: { duration: 0.32, ease: [0.23, 1, 0.32, 1] },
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
 * Swipe, the buttons, the arrow keys and the thumbnails all move through the
 * same index, so they can never disagree about which card is showing.
 */
export default function CaseDeck({
  project,
  back,
  next,
}: {
  project: Project
  back: ReactNode
  next: ReactNode
}) {
  const cards: Card[] = [
    { kind: 'intro' },
    ...getSlides(project).map((slide, i): Card => ({ kind: 'slide', slide, number: i + 1 })),
  ]
  const total = cards.length
  const reduceMotion = useReducedMotion()

  const [[index, dir], setPosition] = useState<[number, number]>([0, 1])

  function goTo(next: number) {
    const target = Math.min(total - 1, Math.max(0, next))
    if (target === index) return
    setPosition([target, target > index ? 1 : -1])
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowLeft') goTo(index - 1)
    else if (e.key === 'ArrowRight') goTo(index + 1)
    else return
    e.preventDefault()
  }

  const cardLabel = (card: Card) => (card.kind === 'intro' ? 'Overview' : card.slide.label)

  return (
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
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={index}
            className="case-deck-card"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${total}: ${cardLabel(cards[index])}`}
            custom={dir}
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
}
