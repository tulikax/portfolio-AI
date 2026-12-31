import type { CaseScreen } from '../../data'
import { WatchView } from './LiveWatch'
import useWatch from './useWatch'
import type { WatchFace } from './watchState'

export type Tour = {
  /** Problems to pick from, rather than steps in order */
  problems?: boolean
  steps: { face: WatchFace; title: string; direction: string }[]
}

/**
 * One watch playing through several states, with directions beside it. The step
 * on screen is marked as it plays, and picking a step takes the watch there.
 */
export default function WatchTour({
  screen,
  tour,
  onEnlarge,
}: {
  screen: CaseScreen
  tour: Tour
  onEnlarge: () => void
}) {
  const { steps, problems = false } = tour
  const watch = useWatch(
    steps[0].face,
    steps.map((step) => step.face),
  )
  const { state, dispatch } = watch

  return (
    <div className="watch-tour">
      <div className="watch-tour-stage">
        <WatchView watch={watch} name={screen.name} onEnlarge={onEnlarge} />
      </div>

      <div className="watch-tour-guide" data-problems={problems || undefined}>
        <p className="watch-tour-intro">
          {state.demo
            ? `Playing by itself. Tap the watch to take over, or pick a ${problems ? 'problem' : 'step'}.`
            : 'You’re in control now.'}
        </p>
        <ol style={{ ['--steps' as string]: steps.length }}>
          {steps.map((step, i) => (
            <li key={step.face}>
              <button
                type="button"
                aria-current={state.step === step.face ? 'step' : undefined}
                onClick={() => dispatch({ type: 'jump', face: step.face })}
              >
                <span className="watch-tour-number" aria-hidden="true">
                  {problems ? '!' : i + 1}
                </span>
                <strong>{step.title}</strong>
                <span className="watch-tour-direction">{step.direction}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
