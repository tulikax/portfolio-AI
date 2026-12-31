import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type Dispatch, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  CELEBRATE_SECONDS,
  findPr,
  isLost,
  LIBRARY,
  OFFLINE_SECONDS,
  REST_SECONDS,
  STRENGTH_A,
  type Exercise,
  type WatchAction,
  type WatchState,
} from './watchState'

type FaceProps = { state: WatchState; dispatch: Dispatch<WatchAction> }

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const plan = (e: Exercise) => `${e.sets} × ${e.reps} · ${e.weight} kg`

/* ── Shared parts ─────────────────────────────────────────────────────────── */

function Ring({ value, tone = 'teal', seconds = 0.35 }: { value: number; tone?: 'teal' | 'amber'; seconds?: number }) {
  return (
    <svg className="watch-ring" data-tone={tone} viewBox="0 0 384 384" aria-hidden="true">
      <circle cx="192" cy="192" r="162" />
      <circle
        className="watch-ring-value"
        cx="192"
        cy="192"
        r="162"
        pathLength="1"
        transform="rotate(-90 192 192)"
        style={{
          strokeDashoffset: 1 - Math.min(value, 1),
          transitionDuration: `${seconds}s`,
          // A rounded cap still paints a dot at zero
          opacity: value > 0 ? 1 : 0,
        }}
      />
    </svg>
  )
}

const ROLL_EASE = [0.23, 1, 0.32, 1] as const

/** A number that rolls to its next value, up when it grows and down when it falls. */
function Roll({ value }: { value: number }) {
  const reduceMotion = useReducedMotion()
  const [last, setLast] = useState({ value, dir: 1 })
  if (last.value !== value) setLast({ value, dir: value > last.value ? 1 : -1 })
  // Sized by its own length, so the number leaving doesn't resize with the new one
  const long = String(value).length > 3 || undefined
  if (reduceMotion) {
    return (
      <span className="watch-roll">
        <span data-long={long}>{value}</span>
      </span>
    )
  }

  return (
    <span className="watch-roll">
      <AnimatePresence initial={false} custom={last.dir}>
        <motion.span
          key={value}
          data-long={long}
          custom={last.dir}
          variants={{
            enter: (dir: number) => ({ y: `${dir * 45}%`, opacity: 0 }),
            rest: { y: '0%', opacity: 1, transition: { duration: 0.4, delay: 0.08, ease: ROLL_EASE } },
            // Gone before the next one settles, so two digits never sit on top of each other
            exit: (dir: number) => ({
              y: `${dir * -45}%`,
              opacity: 0,
              transition: { duration: 0.16, ease: 'easeIn' },
            }),
          }}
          initial="enter"
          animate="rest"
          exit="exit"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/**
 * Confetti thrown from the middle of the face. The spread is worked out from
 * each piece's index, so it looks scattered without being random per render.
 */
function Confetti({ pieces }: { pieces: number }) {
  return (
    <div className="watch-confetti" aria-hidden="true">
      {Array.from({ length: pieces }, (_, i) => {
        const angle = i * 2.4
        const reach = 90 + ((i * 47) % 100)
        return (
          <i
            key={i}
            data-colour={i % 5}
            style={
              {
                '--x': Math.cos(angle) * reach,
                '--y': Math.sin(angle) * reach - 40,
                '--turn': `${((i * 83) % 720) - 360}deg`,
                animationDelay: `${(i % 6) * 35}ms`,
              } as CSSProperties
            }
          />
        )
      })}
    </div>
  )
}

function HeartIcon({ bpm }: { bpm: number }) {
  return (
    <svg
      className="watch-heart-icon"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      style={{ animationDuration: `${60 / bpm}s` }}
    >
      <path d="M12 21s-7-4.400-9.300-9C1.200 8.800 3 5.500 6.300 5.500c2 0 3.700 1.100 5.700 3.500 2-2.400 3.700-3.500 5.700-3.500 3.300 0 5.100 3.300 3.600 6.500-2.300 4.600-9.300 9-9.300 9z" />
    </svg>
  )
}

function HeartRate({ bpm, falling = false }: { bpm: number; falling?: boolean }) {
  return (
    <span className="watch-heart">
      <HeartIcon bpm={bpm} />
      {bpm} bpm{falling && ' ↓'}
    </span>
  )
}

/**
 * A list that shrinks towards the top and bottom of the round screen, with
 * Wear OS's curved scroll position on the right.
 */
function RoundList({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  function shape() {
    const el = ref.current
    if (!el) return
    const middle = el.scrollTop + el.clientHeight / 2
    for (const row of el.children as HTMLCollectionOf<HTMLElement>) {
      const away = Math.abs(row.offsetTop + row.offsetHeight / 2 - middle) / el.clientHeight
      const shrink = Math.max(0, away - 0.22)
      row.style.scale = String(1 - shrink * 0.7)
      row.style.opacity = String(1 - shrink * 1.3)
    }
    const room = el.scrollHeight - el.clientHeight
    el.parentElement?.style.setProperty('--scrolled', String(room > 0 ? el.scrollTop / room : 0))
  }

  useLayoutEffect(() => {
    shape()
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(shape)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="watch-list-wrap">
      <div ref={ref} className="watch-list" data-wheel="own" onScroll={shape}>
        {children}
      </div>
      <svg className="watch-scrollbar" viewBox="0 0 384 384" aria-hidden="true">
        <path d="M368.200 145.800A182 182 0 0 1 368.200 238.200" />
        <path className="watch-scrollbar-thumb" d="M373 173A182 182 0 0 1 373 211" />
      </svg>
    </div>
  )
}

/* ── Set up ───────────────────────────────────────────────────────────────── */

export function PickerFace({ dispatch }: FaceProps) {
  return (
    <div className="watch-stack" style={{ ['--top' as string]: 89 }}>
      <p className="watch-eyebrow">Strength</p>
      <p className="watch-title">Today</p>
      <button
        type="button"
        className="watch-session"
        onClick={() => dispatch({ type: 'start-session', name: 'Strength A', exercises: STRENGTH_A })}
      >
        <strong>Strength A</strong>
        <span>3 exercises · 38 min</span>
      </button>
      <button type="button" className="watch-new" onClick={() => dispatch({ type: 'go', face: 'build' })}>
        + New session
      </button>
    </div>
  )
}

export function BuildFace({ dispatch }: FaceProps) {
  const [picked, setPicked] = useState<string[]>([])
  const exercises = LIBRARY.filter((e) => picked.includes(e.name))

  return (
    <RoundList>
      <p className="watch-eyebrow">New session</p>
      {LIBRARY.map((e) => {
        const on = picked.includes(e.name)
        return (
          <button
            key={e.name}
            type="button"
            className="watch-row"
            aria-pressed={on}
            data-active={on || undefined}
            onClick={() => setPicked(on ? picked.filter((n) => n !== e.name) : [...picked, e.name])}
          >
            <strong>{e.name}</strong>
            <span>{plan(e)}</span>
            <i className="watch-check" aria-hidden="true" />
          </button>
        )
      })}
      <button
        type="button"
        className="watch-primary"
        disabled={exercises.length === 0}
        onClick={() => dispatch({ type: 'start-session', name: 'New session', exercises })}
      >
        {exercises.length ? `Start with ${exercises.length}` : 'Pick one'}
      </button>
    </RoundList>
  )
}

export function ListFace({ state, dispatch }: FaceProps) {
  return (
    <RoundList>
      <p className="watch-eyebrow">{state.session.name}</p>
      {state.session.exercises.map((e, i) => (
        <button
          key={e.name}
          type="button"
          className="watch-row"
          data-active={i === 0 || undefined}
          onClick={() => dispatch({ type: 'pick', exercise: e })}
        >
          <strong>{e.name}</strong>
          <span>{plan(e)}</span>
        </button>
      ))}
    </RoundList>
  )
}

/** A value turned by the crown: scroll over it, use the arrow keys, or tap. */
function Dial({
  label,
  unit,
  value,
  active,
  onSelect,
  onTurn,
}: {
  label: string
  unit: string
  value: number
  active: boolean
  onSelect: () => void
  onTurn: (dir: 1 | -1) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const turn = useRef(onTurn)
  useEffect(() => {
    turn.current = onTurn
  })

  // Attached by hand because React's wheel listener is passive
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let travelled = 0
    function onWheel(e: WheelEvent) {
      e.preventDefault()
      travelled += e.deltaY
      if (Math.abs(travelled) < 24) return
      turn.current(travelled < 0 ? 1 : -1)
      travelled = 0
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  function change(dir: 1 | -1) {
    onSelect()
    onTurn(dir)
  }

  return (
    <div
      ref={ref}
      className="watch-dial"
      data-active={active || undefined}
      data-wheel="own"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={value}
      aria-valuetext={`${value} ${unit}`}
      onFocus={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp') change(1)
        else if (e.key === 'ArrowDown') change(-1)
        else return
        e.preventDefault()
        e.stopPropagation()
      }}
    >
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => change(1)}>
        <svg viewBox="0 0 16 8">
          <path d="M3 6.500l5-5 5 5" />
        </svg>
      </button>
      <strong>
        <Roll value={value} />
      </strong>
      <span>{unit}</span>
      <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => change(-1)}>
        <svg viewBox="0 0 16 8">
          <path d="M3 1.500l5 5 5-5" />
        </svg>
      </button>
    </div>
  )
}

export function WeightFace({ state, dispatch }: FaceProps) {
  const [active, setActive] = useState<'weight' | 'reps'>('weight')
  const { exercise, weight, goal } = state

  return (
    <div className="watch-stack" style={{ ['--top' as string]: 66 }}>
      <p className="watch-eyebrow">{exercise.name}</p>
      <p className="watch-small">
        Last time {exercise.weight} kg × {exercise.reps}
      </p>
      <div className="watch-dials">
        <Dial
          label="Weight"
          unit="kg"
          value={weight}
          active={active === 'weight'}
          onSelect={() => setActive('weight')}
          onTurn={(dir) => dispatch({ type: 'set-weight', by: dir * 2.5 })}
        />
        <Dial
          label="Reps"
          unit="reps"
          value={goal}
          active={active === 'reps'}
          onSelect={() => setActive('reps')}
          onTurn={(dir) => dispatch({ type: 'set-goal', by: dir })}
        />
      </div>
      <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'start-set' })}>
        Start set
      </button>
    </div>
  )
}

/* ── Count ────────────────────────────────────────────────────────────────── */

export function CountFace({ state, dispatch }: FaceProps) {
  const { reps, goal, log, exercise } = state
  return (
    <>
      <Ring value={reps / goal} />
      <button
        type="button"
        className="watch-stack watch-tap"
        style={{ ['--top' as string]: 101 }}
        onClick={() => dispatch({ type: 'finish-set' })}
        aria-label={`Finish set. ${reps} of ${goal} reps`}
      >
        <span className="watch-eyebrow">
          {state.counter === 'pace' ? 'Pace' : 'Auto'} · Set {log.length + 1}/{exercise.sets}
        </span>
        <span className="watch-count">
          <Roll value={reps} />
        </span>
        <span className="watch-sub">{state.counter === 'pace' ? 'One buzz, one rep' : `of ${goal} reps`}</span>
        {state.saver ? <span className="watch-sub">Heart rate off</span> : <HeartRate bpm={120 + reps * 4} />}
      </button>
    </>
  )
}

export function CompleteFace({ state, dispatch }: FaceProps) {
  const { reps, goal, log, weight } = state
  const yours = state.counter === 'you'

  if (state.elapsed < CELEBRATE_SECONDS) {
    return (
      <>
        <Ring value={1} />
        <div className="watch-burst" aria-hidden="true" />
        <Confetti pieces={18} />
        <div className="watch-stack watch-celebrate" style={{ ['--top' as string]: 104 }} role="status">
          <svg className="watch-tick" viewBox="0 0 96 96" aria-hidden="true">
            <circle cx="48" cy="48" r="46" />
            <path d="M29 50l13 13 26-29" pathLength="1" />
          </svg>
          <p className="watch-title">{reps >= goal && !yours ? 'Set complete' : 'Set done'}</p>
          <p className="watch-sub">
            {yours ? 'Now check the reps' : `${reps} of ${goal} reps`}
          </p>
        </div>
      </>
    )
  }

  return (
    <>
      <Ring value={reps / goal} />
      <div className="watch-stack" style={{ ['--top' as string]: 98 }}>
        <p className="watch-eyebrow">
          {yours ? 'How many?' : `Set ${log.length + 1} · ${weight} kg`}
        </p>
        <div className="watch-correct">
          <button type="button" aria-label="Remove one rep" onClick={() => dispatch({ type: 'correct', by: -1 })}>
            −
          </button>
          <strong data-long={reps > 9 || undefined}>
            <Roll value={reps} />
          </strong>
          <button type="button" aria-label="Add one rep" onClick={() => dispatch({ type: 'correct', by: 1 })}>
            +
          </button>
        </div>
        <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'go', face: 'recap' })}>
          Looks right
        </button>
      </div>
    </>
  )
}

/** What the set came to, once the count is settled. */
export function RecapFace({ state, dispatch }: FaceProps) {
  const { reps, goal, weight, log, exercise } = state
  const off = reps - goal
  const target = off === 0 ? 'On target' : off > 0 ? `${off} over target` : `${-off} short of target`
  return (
    <>
      <Ring value={reps / goal} />
      <div className="watch-stack" style={{ ['--top' as string]: 66 }}>
        <p className="watch-eyebrow">
          Set {log.length + 1} of {exercise.sets}
        </p>
        <p className="watch-recap">
          {reps} <span>{reps === 1 ? 'rep' : 'reps'}</span>
        </p>
        <p className="watch-sub">{target}</p>
        <dl className="watch-totals watch-recap-totals">
          <div>
            <dd>{weight}</dd>
            <dt>kg weight</dt>
          </div>
          <div>
            <dd>{weight * reps}</dd>
            <dt>kg lifted</dt>
          </div>
        </dl>
        <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'go', face: 'vitals' })}>
          Next
        </button>
      </div>
    </>
  )
}

/** Pulse and breathing after the set's summary, before choosing to rest. */
export function VitalsFace({ state, dispatch }: FaceProps) {
  const settled = Math.min(state.elapsed, 10)
  const bpm = 140 - settled
  const breaths = 28 - Math.floor(settled / 3)
  const last = state.log.length + 1 >= state.exercise.sets
  return (
    <div className="watch-stack" style={{ ['--top' as string]: 76 }}>
      <p className="watch-eyebrow">Right now</p>
      <svg className="watch-trace" viewBox="0 0 240 48" aria-hidden="true">
        <path
          pathLength="1"
          d="M0 28h28l6-8 6 8h10l5 8 8-32 9 40 6-16h26l6-8 6 8h10l5 8 8-32 9 40 6-16h26l6-8 6 8h10l5 8 8-32 9 40 6-16h10"
        />
      </svg>
      <dl className="watch-totals watch-vitals">
        <div>
          <dd>
            <Roll value={bpm} />
          </dd>
          <dt>
            <HeartIcon bpm={bpm} />
            bpm
          </dt>
        </div>
        <div>
          <dd>
            <Roll value={breaths} />
          </dd>
          <dt>
            <i className="watch-breath" style={{ animationDuration: `${60 / breaths}s` }} aria-hidden="true" />
            <abbr title="breaths per minute">brpm</abbr>
          </dt>
        </div>
      </dl>
      <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'save-set' })}>
        {last ? 'See your sets' : 'Start rest'}
      </button>
    </div>
  )
}

/** A set nothing can count: the watch keeps time and asks for the number after. */
export function TimedFace({ state, dispatch }: FaceProps) {
  const { elapsed, goal, log, exercise } = state
  return (
    <div className="watch-stack" style={{ ['--top' as string]: 92 }}>
      <p className="watch-eyebrow">
        You count · Set {log.length + 1}/{exercise.sets}
      </p>
      <p className="watch-clock" role="timer">
        {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}
      </p>
      <p className="watch-sub">Aim for {goal} reps</p>
      <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'finish-set' })}>
        Done
      </button>
    </div>
  )
}

export function RestFace({ state, dispatch }: FaceProps) {
  const { restLeft, log } = state
  const bpm = Math.max(84, Math.round(130 - (REST_SECONDS - restLeft) * 0.52))
  return (
    <>
      <Ring value={restLeft / REST_SECONDS} seconds={1} />
      <div className="watch-stack" style={{ ['--top' as string]: 84 }}>
        <p className="watch-eyebrow">Rest</p>
        <p className="watch-clock" role="timer">
          {Math.floor(restLeft / 60)}:{String(restLeft % 60).padStart(2, '0')}
        </p>
        <p className="watch-sub">Set {log.length + 1} up next</p>
        {!state.saver && <HeartRate bpm={bpm} falling />}
        <button type="button" className="watch-quiet" onClick={() => dispatch({ type: 'start-set' })}>
          Skip rest
        </button>
      </div>
    </>
  )
}

/* ── Leg day ──────────────────────────────────────────────────────────────── */

/** Says whether the wrist can count this lift, with the signal to show why. */
function WristSignal({ moving }: { moving: boolean }) {
  return (
    <div className="watch-signal" data-counting={moving || undefined}>
      <span>Wrist</span>
      <svg viewBox="0 0 120 28" aria-hidden="true">
        {/* A wave wider than the window, so sliding by one wave loops cleanly */}
        <path d={moving ? `M0 14${'q10-22 20 0t20 0'.repeat(4)}` : 'M0 14h160'} />
      </svg>
    </div>
  )
}

export function SquatFace({ state, dispatch }: FaceProps) {
  return (
    <div className="watch-stack" style={{ ['--top' as string]: 82 }}>
      <p className="watch-eyebrow">{state.exercise.name}</p>
      <p className="watch-title">Watch counts</p>
      <p className="watch-sub">Your wrist moves with the bar</p>
      <WristSignal moving />
      <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'start-set' })}>
        Start set
      </button>
    </div>
  )
}

/** The wrist stays still on this one, so the lifter picks how to count it. */
export function ChooseFace({ state, dispatch }: FaceProps) {
  return (
    <div className="watch-stack" style={{ ['--top' as string]: 56 }}>
      <p className="watch-eyebrow">{state.exercise.name}</p>
      <p className="watch-title">Wrist stays still</p>
      <WristSignal moving={false} />
      <button type="button" className="watch-session" onClick={() => dispatch({ type: 'count-by', counter: 'pace' })}>
        <strong>Pace me</strong>
        <span>One buzz, one rep</span>
      </button>
      <button type="button" className="watch-quiet" onClick={() => dispatch({ type: 'count-by', counter: 'you' })}>
        I’ll count
      </button>
    </div>
  )
}

/* ── Review ───────────────────────────────────────────────────────────────── */

export function LogFace({ state, dispatch }: FaceProps) {
  const pr = findPr(state)
  const newestFirst = state.log.map((set, i) => ({ ...set, i })).reverse()
  return (
    <RoundList>
      <p className="watch-eyebrow">{state.exercise.name}</p>
      <p className="watch-sub">{plural(state.log.length, 'set')}</p>
      {newestFirst.map((set, order) => (
        <div
          key={set.i}
          className="watch-set"
          data-active={order === 0 || undefined}
          style={{ ['--order' as string]: order }}
        >
          <strong>
            Set {set.i + 1}
            {set.i === pr && <em>PR</em>}
          </strong>
          <span>
            {set.weight} kg × {set.reps}
          </span>
        </div>
      ))}
      <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'go', face: 'summary' })}>
        Finish ›
      </button>
    </RoundList>
  )
}

export function SummaryFace({ state, dispatch }: FaceProps) {
  const sets = state.before.sets + state.log.length
  const exercises = state.before.exercises + 1
  const showPr = findPr(state) >= 0 && !state.prSeen

  return (
    <div className="watch-stack" style={{ ['--top' as string]: 79 }}>
      <p className="watch-eyebrow">Done</p>
      <p className="watch-title">{state.session.name}</p>
      <p className="watch-sub">
        {Math.round((sets * 38) / 11)} min · {plural(exercises, 'exercise')}
      </p>
      <dl className="watch-totals">
        <div>
          <dd>{sets}</dd>
          <dt>{sets === 1 ? 'set' : 'sets'}</dt>
        </div>
        <div>
          <dd>142</dd>
          <dt>avg bpm</dt>
        </div>
      </dl>
      {showPr ? (
        <button type="button" className="watch-pr" onClick={() => dispatch({ type: 'see-pr' })}>
          1 new PR
        </button>
      ) : (
        <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'go', face: 'picker' })}>
          Done
        </button>
      )}
    </div>
  )
}

/** The badge for a new best. It spins in, and spins again when tapped. */
export function PrFace({ state, dispatch }: FaceProps) {
  const [spins, setSpins] = useState(0)
  const { exercise, log } = state
  const pr = log[findPr(state)]
  if (!pr) return null

  const heavier = pr.weight - exercise.weight
  const gain = heavier > 0 ? `${heavier} kg up` : `${plural(pr.reps - exercise.reps, 'rep')} up`

  return (
    <>
      <Confetti key={spins} pieces={44} />
      <div className="watch-stack" style={{ ['--top' as string]: 48 }}>
        <button type="button" className="watch-badge" onClick={() => setSpins(spins + 1)} aria-label="Spin the badge">
          <span key={spins} className="watch-badge-spin" aria-hidden="true">
            <span className="watch-badge-side">
              <BadgeShape />
              <b>PR</b>
            </span>
            <span className="watch-badge-side" data-back="true">
              <BadgeShape />
              <svg className="watch-badge-star" viewBox="0 0 24 24">
                <path d="M12 2.500l2.900 6.200 6.700.8-5 4.600 1.400 6.700-6-3.400-6 3.400 1.400-6.700-5-4.600 6.700-.8z" />
              </svg>
            </span>
          </span>
        </button>
        <p className="watch-title">
          {pr.weight} kg × {pr.reps}
        </p>
        <p className="watch-sub">{gain} on last time. Keep it up!</p>
        <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'go', face: 'summary' })}>
          Nice
        </button>
      </div>
    </>
  )
}

/** A scalloped medal, one bump every 30 degrees. */
function BadgeShape() {
  return (
    <svg viewBox="0 0 120 120">
      {Array.from({ length: 12 }, (_, i) => (
        <circle
          key={i}
          cx={60 + 44 * Math.cos((i * Math.PI) / 6)}
          cy={60 + 44 * Math.sin((i * Math.PI) / 6)}
          r="14"
          fill="#f2b63a"
        />
      ))}
      <circle cx="60" cy="60" r="47" fill="#f2b63a" />
      <circle cx="60" cy="60" r="38" fill="#ffd576" stroke="#c98a12" strokeWidth="2" />
    </svg>
  )
}

/* ── When it goes wrong ───────────────────────────────────────────────────── */

/** Counts up to the moment the wrist is lost, then freezes there. */
export function LostFace({ state, dispatch }: FaceProps) {
  const { reps, goal } = state
  if (!isLost(state)) return <CountFace state={state} dispatch={dispatch} />

  return (
    <>
      <Ring value={reps / goal} tone="amber" />
      <div className="watch-stack watch-lost" style={{ ['--top' as string]: 85 }}>
        <p className="watch-eyebrow">Wrist lost</p>
        <p className="watch-count">{reps}</p>
        <p className="watch-sub">Count paused</p>
        <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'confirm-lost' })}>
          Confirm {reps}
        </button>
      </div>
    </>
  )
}

/** The last rep was cut short, so the watch asks rather than guessing. */
export function UnsureFace({ state, dispatch }: FaceProps) {
  const { goal } = state
  return (
    <>
      <Ring value={(goal - 0.5) / goal} tone="amber" />
      <div className="watch-stack watch-warn" style={{ ['--top' as string]: 82 }}>
        <p className="watch-eyebrow">Half rep</p>
        <p className="watch-title">Did that count?</p>
        <p className="watch-sub">The last one was short</p>
        <div className="watch-choice">
          {[goal - 1, goal].map((reps) => (
            <button key={reps} type="button" onClick={() => dispatch({ type: 'settle-count', reps })}>
              <strong>{reps}</strong>
              <span>{reps === goal ? 'It counts' : 'Leave it out'}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

/** Sets stay on the watch until the phone is back, then sync by themselves. */
export function OfflineFace({ state, dispatch }: FaceProps) {
  const back = state.elapsed >= OFFLINE_SECONDS
  return (
    <div className={`watch-stack${back ? '' : ' watch-warn'}`} style={{ ['--top' as string]: 62 }}>
      <p className="watch-eyebrow">{back ? 'Phone is back' : 'Phone out of range'}</p>
      <svg className="watch-link" data-back={back || undefined} viewBox="0 0 160 64" aria-hidden="true">
        <circle cx="30" cy="32" r="18" />
        <path d="M22 15l2-9h12l2 9M22 49l2 9h12l2-9" />
        <rect x="112" y="6" width="32" height="52" rx="7" />
        <path className="watch-link-line" d="M58 32h44" />
      </svg>
      <p className="watch-title">{back ? 'All synced' : 'Saved on watch'}</p>
      <p className="watch-sub">{back ? '3 sets sent to your phone' : '3 sets will sync later'}</p>
      <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'start-set' })}>
        Keep going
      </button>
    </div>
  )
}

/** Offers to drop heart rate so the count lasts the session. */
export function BatteryFace({ state, dispatch }: FaceProps) {
  const { saver } = state
  return (
    <>
      <Ring value={0.08} tone="amber" />
      <div className="watch-stack watch-warn" style={{ ['--top' as string]: 72 }}>
        <p className="watch-eyebrow">8% battery</p>
        <p className="watch-title">{saver ? 'Saving power' : 'Finish on less?'}</p>
        <dl className="watch-power">
          <div>
            <dt>Rep count</dt>
            <dd>On</dd>
          </div>
          <div data-off={saver || undefined}>
            <dt>Heart rate</dt>
            <dd>{saver ? 'Off' : 'On'}</dd>
          </div>
        </dl>
        {saver ? (
          <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'start-set' })}>
            Start set
          </button>
        ) : (
          <button type="button" className="watch-primary" onClick={() => dispatch({ type: 'save-power' })}>
            Save power
          </button>
        )}
      </div>
    </>
  )
}
