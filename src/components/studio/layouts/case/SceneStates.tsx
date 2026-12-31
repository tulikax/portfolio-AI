import { useEffect, type ReactNode } from 'react'
import type { CaseState, CaseStep } from '../data'
import { usePlaying } from './usePlaying'

/** How long each version stays up while they switch by themselves, in ms. */
const HOLD = 1300

/** Says which part of the list the screen is on, beside its Pause button. */
export function StateCaption({ states, current, unit }: { states: CaseStep[]; current: number; unit: string }) {
  return (
    <p className="scene-caption">
      <strong>
        {unit} {current + 1} of {states.length}
      </strong>{' '}
      {states[current].caption}
    </p>
  )
}

/**
 * What a scene can show, as a list to pick from. A flow joins its steps with
 * arrows; a timeline runs one line through its rounds. Both fill as they go.
 */
export function StatePicker({
  states,
  current,
  kind,
  onPick,
}: {
  states: CaseStep[]
  current: number
  kind: 'flow' | 'timeline'
  onPick: (index: number) => void
}) {
  return (
    <ol className="story-steps scene-states" data-kind={kind}>
      {states.map((state, i) => (
        <li key={state.title} data-past={i < current || undefined}>
          <button type="button" aria-current={i === current ? 'step' : undefined} onClick={() => onPick(i)}>
            <span className="story-step-number" aria-hidden="true">
              {kind === 'flow' && i + 1}
            </span>
            {kind === 'timeline' && <span className="scene-round">Round {i + 1}</span>}
            <strong>{state.title}</strong>
            <span className="story-step-direction">{state.body}</span>
          </button>
          {i < states.length - 1 && (
            <span className="scene-link" aria-hidden="true">
              {kind === 'flow' && (
                <svg viewBox="0 0 10 6">
                  <path d="m1 1 4 4 4-4" />
                </svg>
              )}
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

/**
 * Every version's picture, stacked so that swapping only fades and never moves
 * the page. They take turns while on screen, until someone picks one.
 */
export function StatePictures({
  states,
  current,
  held,
  caption,
  onShow,
  onHold,
}: {
  states: CaseState[]
  current: number
  /** One was picked, so it stays up */
  held: boolean
  caption: ReactNode
  onShow: (index: number) => void
  onHold: (held: boolean) => void
}) {
  const { ref, playing, stopped, setStopped } = usePlaying<HTMLDivElement>()
  const running = playing && !held
  const paused = stopped || held
  const next = (current + 1) % states.length

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => onShow(next), HOLD)
    return () => window.clearTimeout(timer)
  }, [running, next, onShow])

  function toggle() {
    setStopped(!paused)
    onHold(false)
  }

  return (
    <div className="scene-swap" ref={ref}>
      <div className="scene-pictures">
        {states.map(({ image }, i) => (
          <img
            key={image.src}
            src={image.src}
            alt={image.alt}
            decoding="async"
            data-shown={i === current || undefined}
            aria-hidden={i !== current || undefined}
          />
        ))}
      </div>
      <div className="scene-controls">
        {caption}
        <button type="button" className="scene-toggle" onClick={toggle}>
          {paused ? 'Play' : 'Pause'}
          <span className="sr-only"> switching between screens</span>
        </button>
      </div>
    </div>
  )
}
