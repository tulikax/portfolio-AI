import { useEffect, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import {
  BatteryFace,
  BuildFace,
  ChooseFace,
  CompleteFace,
  CountFace,
  ListFace,
  LogFace,
  LostFace,
  OfflineFace,
  PickerFace,
  PrFace,
  RecapFace,
  RestFace,
  SquatFace,
  SummaryFace,
  TimedFace,
  UnsureFace,
  VitalsFace,
  WeightFace,
} from './faces'
import useWatch, { type Watch } from './useWatch'
import { canGoBack, findPr, type Move, type WatchFace } from './watchState'
import './watch.css'

const FACES = {
  picker: PickerFace,
  build: BuildFace,
  list: ListFace,
  weight: WeightFace,
  count: CountFace,
  complete: CompleteFace,
  recap: RecapFace,
  vitals: VitalsFace,
  rest: RestFace,
  log: LogFace,
  summary: SummaryFace,
  pr: PrFace,
  lost: LostFace,
  unsure: UnsureFace,
  offline: OfflineFace,
  battery: BatteryFace,
  squat: SquatFace,
  choose: ChooseFace,
  pace: CountFace,
  timed: TimedFace,
}

const FACE_NAMES: Record<WatchFace, string> = {
  picker: 'Session',
  build: 'New session',
  list: 'Exercises',
  weight: 'Weight and reps',
  count: 'Counting a set',
  complete: 'Set complete',
  recap: 'Set summary',
  vitals: 'Pulse and breathing',
  rest: 'Rest',
  log: 'Log',
  summary: 'Summary',
  pr: 'New PR',
  lost: 'Wrist lost',
  unsure: 'Half rep',
  offline: 'Phone out of range',
  battery: 'Low battery',
  squat: 'Squat',
  choose: 'How to count',
  pace: 'Paced set',
  timed: 'Timed set',
}

/** What the viewer can do on each face, shown under the watch. */
const DIRECTIONS: Record<WatchFace, string> = {
  picker: 'Tap Strength A, or build a new session.',
  build: 'Tap the exercises you want, then scroll down to start.',
  list: 'Scroll the list, then tap an exercise.',
  weight: 'Use the arrows or scroll to change a number, then start the set.',
  count: 'Tap the watch to finish the set early.',
  complete: 'Fix the count with − and +, then tap Looks right.',
  recap: 'Tap Next when you’ve seen how the set went.',
  vitals: 'Tap Start rest when you’re ready.',
  rest: 'Tap Skip rest to go to the next set.',
  log: 'Scroll through the sets, then tap Finish.',
  summary: 'Tap Done to start again.',
  pr: 'Tap the badge to spin it again.',
  lost: 'Let it lose the wrist, then confirm the count.',
  unsure: 'Tap the number of reps you did.',
  offline: 'Wait for the phone to come back, or keep going.',
  battery: 'Tap Save power, then start a set without heart rate.',
  squat: 'Tap Start set to count from the wrist.',
  choose: 'Tap Pace me, or count the set yourself.',
  pace: 'Lift to the buzz. Tap the watch to stop early.',
  timed: 'Tap Done when you finish.',
}

const EASE = [0.23, 1, 0.32, 1] as const

const screenVariants: Variants = {
  enter: ({ kind, dir }: Move) =>
    kind === 'flip'
      ? { rotateY: dir * 90, x: '0%', opacity: 1 }
      : { rotateY: 0, x: kind === 'slide' ? `${dir * 100}%` : '0%', opacity: 0 },
  shown: ({ kind }: Move) => ({
    rotateY: 0,
    x: '0%',
    opacity: 1,
    // The second half of a flip waits for the first to turn edge-on
    transition: { duration: kind === 'flip' ? 0.36 : 0.42, ease: EASE, delay: kind === 'flip' ? 0.2 : 0 },
  }),
  exit: ({ kind, dir }: Move) => ({
    ...(kind === 'flip' ? { rotateY: dir * -90 } : { x: kind === 'slide' ? `${dir * -40}%` : '0%', opacity: 0 }),
    pointerEvents: 'none',
    transition: kind === 'flip' ? { duration: 0.2, ease: 'easeIn' } : { duration: 0.3, ease: EASE },
  }),
}

/** Two short pulses, side to side, in px. */
const SHAKE = [0, -3, 3, -3, 3, 0, 0, -3, 3, -3, 3, 0].map((x) => ({ transform: `translateX(${x}px)` }))

/**
 * A working watch face. It opens on `start`, looping there until it is touched,
 * then runs the workout from that point like the real thing.
 */
export default function LiveWatch({
  start,
  tour,
  onEnlarge,
}: {
  start: WatchFace
  tour?: WatchFace[]
  onEnlarge?: () => void
}) {
  return <WatchView watch={useWatch(start, tour)} name={FACE_NAMES[start]} onEnlarge={onEnlarge} />
}

/** The watch itself, for a parent that needs its state too. */
export function WatchView({ watch, name, onEnlarge }: { watch: Watch; name: string; onEnlarge?: () => void }) {
  const { state, dispatch, moves, reset } = watch
  const reduceMotion = !!useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const device = useRef<HTMLDivElement>(null)
  const { face, demo, paused, buzz, move } = state

  useEffect(() => {
    if (buzz > 0 && !reduceMotion) device.current?.animate(SHAKE, { duration: 520 })
  }, [buzz, reduceMotion])

  /** The button that was tapped leaves with its face, so focus moves to the watch. */
  function keepFocus() {
    if (!demo && document.activeElement === document.body) ref.current?.focus({ preventScroll: true })
  }

  const Face = FACES[face]
  const prWaiting = face === 'summary' && !state.prSeen && findPr(state) >= 0

  return (
    <div className="watch">
      <div className="watch-case">
        {buzz > 0 && (
          <svg key={buzz} className="watch-buzz" viewBox="0 0 440 384" aria-hidden="true">
            <path d="M20 140a200 200 0 0 0 0 104M6 156a190 190 0 0 0 0 72" />
            <path d="M420 140a200 200 0 0 1 0 104M434 156a190 190 0 0 1 0 72" />
          </svg>
        )}
        <div ref={device} className="watch-device">
          <span className="watch-strap" aria-hidden="true" />
          <span className="watch-crown" aria-hidden="true" />
          <span className="watch-body" aria-hidden="true" />
          <div ref={ref} className="watch-face" role="group" aria-label={`Watch: ${FACE_NAMES[face]}`} tabIndex={-1}>
            <AnimatePresence initial={false} custom={move} onExitComplete={keepFocus}>
              <motion.div
                key={face}
                className="watch-screen"
                custom={move}
                variants={reduceMotion ? undefined : screenVariants}
                initial="enter"
                animate="shown"
                exit="exit"
                style={{ transformPerspective: 700 }}
              >
                <Face state={state} dispatch={dispatch} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="watch-controls">
        {canGoBack(state) && (
          <button type="button" className="watch-back" onClick={() => dispatch({ type: 'back' })}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M9.500 3.500L5 8l4.500 4.500" />
            </svg>
            Back
          </button>
        )}
        <span className="watch-name">{FACE_NAMES[face]}</span>
        {moves && (
          <button
            type="button"
            onClick={() => dispatch({ type: 'toggle-pause' })}
            aria-label={paused ? 'Play' : 'Pause'}
            title={paused ? 'Play' : 'Pause'}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              {paused ? <path d="M5 3l8 5-8 5z" fill="currentColor" /> : <path d="M5.500 3.500v9M10.500 3.500v9" />}
            </svg>
          </button>
        )}
        {!demo && (
          <button
            type="button"
            onClick={reset}
            aria-label="Start over"
            title="Start over"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.200 8a4.800 4.800 0 1 0 1.600-3.600M4.500 1.800v2.900h2.900" />
            </svg>
          </button>
        )}
        {onEnlarge && (
          <button type="button" onClick={onEnlarge} aria-label={`Enlarge ${name}`} title="Enlarge">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M9.500 2.500h4v4M6.500 13.500h-4v-4M13.500 2.500l-4.500 4.500M2.500 13.500l4.500-4.500" />
            </svg>
          </button>
        )}
      </div>
      <p className="watch-direction">{prWaiting ? 'Tap 1 new PR to see your badge.' : DIRECTIONS[face]}</p>
    </div>
  )
}
