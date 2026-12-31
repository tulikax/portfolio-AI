/**
 * The rep counter as a state machine, so any watch face can start mid-workout
 * and carry on from there.
 */

export type WatchFace =
  | 'picker'
  | 'build'
  | 'list'
  | 'weight'
  | 'count'
  | 'complete'
  | 'recap'
  | 'vitals'
  | 'rest'
  | 'log'
  | 'summary'
  | 'pr'
  | 'lost'
  | 'unsure'
  | 'offline'
  | 'battery'
  | 'squat'
  | 'choose'
  | 'pace'
  | 'timed'

/**
 * Where the count comes from. A wrist that moves with the lift is enough. When
 * it stays still, the watch either sets the pace, one buzz to a rep, or times
 * the set and lets the lifter supply the number.
 */
export type Counter = 'wrist' | 'pace' | 'you'

export type Exercise = { name: string; sets: number; reps: number; weight: number; still?: boolean }
export type LoggedSet = { weight: number; reps: number }

/** How one face gives way to the next. `dir` is 1 going forward, -1 going back. */
export type Move = { kind: 'slide' | 'flip' | 'fade'; dir: 1 | -1 }

export const REST_SECONDS = 120
/** Seconds the set-complete celebration plays before the count can be corrected. */
export const CELEBRATE_SECONDS = 2
/** Seconds before set complete moves on to its summary, unless it is touched. */
const COMPLETE_SECONDS = 6
/** Seconds the set's summary stays up before it moves on by itself. */
const RECAP_SECONDS = 6
/** Seconds the phone stays out of range before the sets sync. */
export const OFFLINE_SECONDS = 4
/** Seconds a tour stays on a face that has no ending of its own. */
const TOUR_SECONDS = 5
const TOUR_OFFLINE_SECONDS = 8
/** The rep the wrist is lost on, and how many ticks the loop then holds. */
const LOST_AT = 3
const LOST_HOLD = 4

const BENCH: Exercise = { name: 'Bench Press', sets: 4, reps: 5, weight: 80 }

export const STRENGTH_A: Exercise[] = [
  BENCH,
  { name: 'Squat', sets: 4, reps: 5, weight: 100 },
  { name: 'Overhead Press', sets: 3, reps: 8, weight: 40 },
]

const LEG_PRESS: Exercise = { name: 'Leg Press', sets: 3, reps: 10, weight: 140, still: true }
const LEG_CURL: Exercise = { name: 'Leg Curl', sets: 3, reps: 12, weight: 40, still: true }

/** The exercise a tour takes up when it opens on one of these faces. */
const LEG_FACES: Partial<Record<WatchFace, Exercise>> = {
  squat: { name: 'Squat', sets: 4, reps: 5, weight: 100 },
  choose: LEG_PRESS,
  pace: LEG_PRESS,
  timed: LEG_PRESS,
}

/** What a new session can be built from. */
export const LIBRARY: Exercise[] = [
  ...STRENGTH_A,
  { name: 'Deadlift', sets: 3, reps: 5, weight: 120 },
  { name: 'Barbell Row', sets: 4, reps: 8, weight: 60 },
  LEG_PRESS,
  LEG_CURL,
]

const FULL_LOG: LoggedSet[] = [
  { weight: 80, reps: 5 },
  { weight: 80, reps: 5 },
  { weight: 82.5, reps: 4 },
  { weight: 82.5, reps: 3 },
]

export type WatchState = {
  face: WatchFace
  /** Untouched, so the face loops in place instead of moving on by itself */
  demo: boolean
  /** The faces to play through in turn, rather than staying on one */
  tour?: WatchFace[]
  /** The last face of the tour that was shown, however far the watch has wandered since */
  step: WatchFace
  paused: boolean
  session: { name: string; exercises: Exercise[] }
  exercise: Exercise
  weight: number
  goal: number
  reps: number
  log: LoggedSet[]
  /** Work done earlier in the session, for the summary's totals */
  before: { sets: number; exercises: number }
  restLeft: number
  /** Ticks since this face appeared */
  elapsed: number
  /** The count was corrected or gone back to, so the face waits to be dismissed */
  corrected: boolean
  prSeen: boolean
  counter: Counter
  /** Low battery: heart rate is off and only reps are tracked */
  saver: boolean
  /** Goes up by one each time the watch would vibrate */
  buzz: number
  move: Move
}

export type WatchStart = { face: WatchFace; paused: boolean; tour?: WatchFace[] }

export type WatchAction =
  | { type: 'go'; face: WatchFace }
  | { type: 'start-session'; name: string; exercises: Exercise[] }
  | { type: 'pick'; exercise: Exercise }
  | { type: 'set-weight'; by: number }
  | { type: 'set-goal'; by: number }
  | { type: 'start-set' }
  | { type: 'finish-set' }
  | { type: 'correct'; by: number }
  | { type: 'save-set' }
  | { type: 'confirm-lost' }
  | { type: 'see-pr' }
  | { type: 'jump'; face: WatchFace }
  | { type: 'settle-count'; reps: number }
  | { type: 'save-power' }
  | { type: 'count-by'; counter: Counter }
  | { type: 'back' }
  | { type: 'tick' }
  | { type: 'toggle-pause' }
  | ({ type: 'reset' } & WatchStart)

const ORDER: WatchFace[] = [
  'picker', 'build', 'list', 'weight', 'squat', 'choose', 'lost', 'unsure', 'offline', 'battery', 'count', 'pace', 'timed', 'complete', 'recap', 'vitals', 'rest', 'log', 'summary', 'pr',
]

function moveBetween(from: WatchFace, to: WatchFace): Move {
  const dir = ORDER.indexOf(to) >= ORDER.indexOf(from) ? 1 : -1
  const pair = `${from}>${to}`
  if (['recap>vitals', 'summary>pr', 'pr>summary'].includes(pair)) return { kind: 'flip', dir }
  if (['count>complete', 'pace>complete', 'timed>complete', 'lost>count'].includes(pair)) return { kind: 'fade', dir }
  // Resting leads into the next set, so it carries on forward
  return { kind: 'slide', dir: pair === 'rest>count' ? 1 : dir }
}

/** The faces a set is done on. */
const SET_FACES: WatchFace[] = ['count', 'pace', 'timed']
/** Faces that arrive with a vibration. */
const BUZZES: WatchFace[] = ['complete', 'pr', 'unsure', 'offline', 'battery']

/** Moves to a face, with the vibration that announces some of them. */
function show(state: WatchState, face: WatchFace, changes: Partial<WatchState> = {}): WatchState {
  const buzzes = BUZZES.includes(face) || (state.face === 'rest' && SET_FACES.includes(face))
  return {
    ...state,
    corrected: false,
    elapsed: 0,
    ...changes,
    face,
    step: state.tour?.includes(face) ? face : state.step,
    buzz: state.buzz + (buzzes ? 1 : 0),
    move: moveBetween(state.face, face),
  }
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

export function initialWatch({ face, paused, tour }: WatchStart): WatchState {
  const finished = face === 'log' || face === 'summary' || face === 'pr'
  const exercise = LEG_FACES[face] ?? BENCH
  return {
    face,
    demo: true,
    tour,
    step: face,
    paused,
    session: { name: 'Strength A', exercises: STRENGTH_A },
    exercise,
    weight: exercise.weight,
    goal: exercise.reps,
    // Paused, wrist lost opens on the moment it is about rather than the lead-up
    reps: face === 'complete' || face === 'recap' || face === 'vitals' ? 5 : face === 'lost' && !paused ? LOST_AT - 1 : LOST_AT,
    log: finished ? FULL_LOG : face === 'rest' ? FULL_LOG.slice(0, 1) : [],
    before: finished ? { sets: 7, exercises: 2 } : { sets: 0, exercises: 0 },
    restLeft: 97,
    elapsed: paused ? CELEBRATE_SECONDS : 0,
    corrected: false,
    prSeen: face === 'pr',
    counter: 'wrist',
    saver: false,
    buzz: 0,
    move: { kind: 'slide', dir: -1 },
  }
}

/** The first set to beat last time's, by weight or by reps at the same weight. */
export function findPr({ log, exercise }: Pick<WatchState, 'log' | 'exercise'>): number {
  return log.findIndex(
    (set) => set.weight > exercise.weight || (set.weight === exercise.weight && set.reps > exercise.reps),
  )
}

/** Whether the lead-up is over and the watch has lost the wrist. */
export const isLost = (state: WatchState) => state.reps >= LOST_AT && state.elapsed > 0

/** The face the current exercise is counted on. */
const setFace = ({ counter }: WatchState): WatchFace =>
  counter === 'pace' ? 'pace' : counter === 'you' ? 'timed' : 'count'

const startSet = (state: WatchState) => show(state, setFace(state), { reps: 0 })

/** Takes up an exercise from its first set. */
const takeUp = (exercise: Exercise): Partial<WatchState> => ({
  exercise,
  weight: exercise.weight,
  goal: exercise.reps,
  log: [],
  before: { sets: 0, exercises: 0 },
  prSeen: false,
  counter: 'wrist',
})

/** The set as it stands, added to the log. */
const logged = (state: WatchState) => [...state.log, { weight: state.weight, reps: state.reps }]

/** Logs the set, then rests or, after the last one, reviews them all. */
function saveSet(state: WatchState): WatchState {
  const log = logged(state)
  return show(state, log.length >= state.exercise.sets ? 'log' : 'rest', { log, restLeft: REST_SECONDS })
}

/** Pulse and breathing follow the summary, unless power saving has turned them off. */
const afterRecap = (state: WatchState) => (state.saver ? saveSet(state) : show(state, 'vitals'))

/** Goes straight to a face, with whatever the ones before it would have left behind. */
function arrive(state: WatchState, face: WatchFace): WatchState {
  // Skipping ahead mid-set finishes the set
  const reps = SET_FACES.includes(state.face) ? state.goal : state.reps || state.goal
  const leg = LEG_FACES[face]
  if (leg) {
    const counter = face === 'pace' ? 'pace' : face === 'timed' ? 'you' : 'wrist'
    return show(state, face, { ...takeUp(leg), counter, reps: 0 })
  }
  switch (face) {
    case 'count':
      return show(state, face, {
        reps: 0,
        log: state.demo || state.log.length >= state.exercise.sets ? [] : state.log,
      })
    case 'rest':
      return show(state, face, {
        log: state.log.length ? state.log : [{ weight: state.weight, reps }],
        restLeft: REST_SECONDS,
      })
    case 'log':
    case 'summary':
    case 'pr': {
      const { session, exercise, before } = initialWatch({ face, paused: false })
      const finished = findPr(state) >= 0 ? {} : { session, exercise, before, log: FULL_LOG }
      return show(state, face, { ...finished, prSeen: face === 'pr' })
    }
    case 'lost':
      return show(state, face, { reps: LOST_AT - 1 })
    case 'unsure':
      return show(state, face, { reps: state.goal })
    case 'battery':
      return show(state, face, { saver: false })
    default:
      // After the last set, picking a step starts the exercise again
      return show(state, face, { reps, log: state.log.length >= state.exercise.sets ? [] : state.log })
  }
}

function tick(state: WatchState): WatchState {
  const next = { ...state, elapsed: state.elapsed + 1 }
  const { demo, tour } = state
  /** Untouched, a tour plays its next step and a lone face starts over. */
  const onward = (restart: Partial<WatchState>) =>
    tour ? arrive(state, tour[(tour.indexOf(state.face) + 1) % tour.length]) : { ...next, ...restart }

  switch (state.face) {
    case 'count':
      if (state.reps < state.goal) return { ...next, reps: state.reps + 1 }
      return demo ? onward({ reps: 0 }) : show(state, 'complete')
    case 'pace':
      // The buzz is the count: each one is a rep to keep up with
      if (demo && tour && next.elapsed > TOUR_SECONDS) return onward({})
      if (state.reps < state.goal) return { ...next, reps: state.reps + 1, buzz: state.buzz + 1 }
      return show(state, 'complete')
    case 'complete':
      if (state.corrected || next.elapsed < COMPLETE_SECONDS) return next
      return demo ? onward({ elapsed: 0, buzz: state.buzz + 1 }) : show(state, 'recap')
    case 'recap':
      if (state.corrected || next.elapsed < RECAP_SECONDS) return next
      return demo ? onward({ elapsed: 0 }) : afterRecap(state)
    case 'rest':
      if (demo && tour && next.elapsed >= TOUR_SECONDS) return onward({})
      if (state.restLeft > 1) return { ...next, restLeft: state.restLeft - 1 }
      return demo ? onward({ restLeft: REST_SECONDS }) : startSet(state)
    case 'lost':
      if (state.reps < LOST_AT) return { ...state, reps: state.reps + 1, elapsed: 0 }
      if (state.elapsed === 0) return { ...next, buzz: state.buzz + 1 }
      return demo && next.elapsed > LOST_HOLD ? onward({ reps: 0, elapsed: 0 }) : next
    case 'offline':
      return demo && next.elapsed >= TOUR_OFFLINE_SECONDS ? onward({ elapsed: 0 }) : next
    default:
      return demo && tour && next.elapsed >= TOUR_SECONDS ? onward({}) : next
  }
}

/** Which face each one goes back to. The first screen has nowhere to go. */
function previous(state: WatchState): WatchFace | undefined {
  switch (state.face) {
    case 'picker':
      return undefined
    case 'build':
    case 'list':
      return 'picker'
    case 'weight':
      return 'list'
    case 'pace':
    case 'timed':
      return 'choose'
    case 'complete':
      return setFace(state)
    case 'recap':
      return 'complete'
    case 'vitals':
      return 'recap'
    case 'rest':
    case 'log':
      return state.saver ? 'recap' : 'vitals'
    case 'summary':
      return 'log'
    case 'pr':
      return 'summary'
    default:
      return 'weight'
  }
}

export const canGoBack = (state: WatchState) => previous(state) !== undefined

/** One screen back, undoing what the screen being left had done. */
function back(state: WatchState): WatchState {
  const face = previous(state)
  if (!face) return state

  const changes: Partial<WatchState> = {}
  if (state.face === 'rest' || state.face === 'log') {
    // The set was logged on the way here, so take it out again
    const set = state.log[state.log.length - 1]
    if (set) Object.assign(changes, { log: state.log.slice(0, -1), weight: set.weight, reps: set.reps })
  }
  // The set starts again, rather than finishing the moment it reappears
  if (SET_FACES.includes(face)) changes.reps = 0
  if (face === 'recap') changes.corrected = true
  // Straight to the count, without celebrating twice or moving on by itself
  if (face === 'complete') Object.assign(changes, { elapsed: CELEBRATE_SECONDS, corrected: true })

  return { ...show(state, face, changes), buzz: state.buzz, move: { kind: 'slide', dir: -1 } }
}

export function watchReducer(state: WatchState, action: WatchAction): WatchState {
  if (action.type === 'tick') return tick(state)
  if (action.type === 'toggle-pause') return { ...state, paused: !state.paused }
  if (action.type === 'reset') {
    return { ...initialWatch(action), buzz: state.buzz, move: { kind: 'slide', dir: -1 } }
  }

  // Anything else is a tap, which takes the watch out of its loop
  const live: WatchState = { ...state, demo: false, paused: false }
  switch (action.type) {
    case 'go':
      return action.face === 'vitals' ? afterRecap(live) : show(live, action.face)
    case 'start-session':
      return show(live, 'list', { session: { name: action.name, exercises: action.exercises } })
    case 'pick':
      return show(live, 'weight', takeUp(action.exercise))
    case 'set-weight':
      return { ...live, weight: clamp(state.weight + action.by, 2.5, 300) }
    case 'set-goal':
      return { ...live, goal: clamp(state.goal + action.by, 1, 20) }
    case 'start-set': {
      // The wrist can't count this one, so ask how to
      return state.face === 'weight' && state.exercise.still ? show(live, 'choose') : startSet(live)
    }
    case 'count-by':
      return startSet({ ...live, counter: action.counter })
    case 'back':
      return back(live)
    case 'finish-set':
      // Timed, so the target is only a guess: it waits to be confirmed
      if (state.face === 'timed') return show(live, 'complete', { reps: state.goal, corrected: true })
      // Nothing to celebrate before the first rep
      return state.reps === 0 ? live : show(live, 'complete')
    case 'correct':
      return { ...live, corrected: true, reps: clamp(state.reps + action.by, 1, 30) }
    case 'save-set':
      return saveSet(live)
    case 'confirm-lost':
      return show(live, 'count')
    case 'see-pr':
      return show(live, 'pr', { prSeen: true })
    case 'jump':
      return arrive(live, action.face)
    case 'settle-count':
      return show(live, 'recap', { reps: action.reps })
    case 'save-power':
      return { ...live, saver: true }
  }
}
