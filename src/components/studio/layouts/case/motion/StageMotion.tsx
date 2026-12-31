import { useEffect, useImperativeHandle, useRef, useState, type ComponentType, type ReactNode, type Ref } from 'react'
import type { CaseMotion } from '../../data'
import { usePlaying } from '../usePlaying'
import Evidence from './Evidence'
import { EVIDENCE_LENGTH, EVIDENCE_STEPS } from './evidenceTimes'
import Journey from './Journey'
import { JOURNEY_LENGTH, JOURNEY_SETTLED } from './journeyTimes'
import UnitRoll, { UNIT_ROLL_LENGTH, UNIT_ROLL_SETTLED } from './UnitRoll'
import './motion.css'
import './journey.css'
import './unitPanel.css'
import './unitRoll.css'
import './assumptions.css'

type Screen = {
  Screen: ComponentType<{ t: number }>
  length: number
  /** The frame that says most when nothing moves */
  settled: number
  steps?: { at: number; settled: number }[]
}

/** Each screen draws itself from one clock, so pausing holds the exact frame. */
const SCREENS: Record<CaseMotion['kind'], Screen> = {
  journey: { Screen: Journey, length: JOURNEY_LENGTH, settled: JOURNEY_SETTLED },
  unitRoll: { Screen: UnitRoll, length: UNIT_ROLL_LENGTH, settled: UNIT_ROLL_SETTLED },
  evidence: { Screen: Evidence, length: EVIDENCE_LENGTH, settled: EVIDENCE_STEPS[2].settled, steps: EVIDENCE_STEPS },
}

/** Lets the steps beside a screen take it to their part of the story. */
export type MotionHandle = { jump: (step: number) => void }

/** A product screen rebuilt so it can be shown working, looping while its scene shows it. */
export default function StageMotion({
  motion,
  caption,
  onStep,
  ref: handle,
}: {
  motion: CaseMotion
  caption?: ReactNode
  /** Called as the story reaches each of its steps */
  onStep?: (step: number) => void
  ref?: Ref<MotionHandle>
}) {
  const { Screen, length, settled, steps } = SCREENS[motion.kind]
  const { ref, playing, stopped, setStopped } = usePlaying<HTMLDivElement>()
  // Starts finished, which is all that someone who prefers less motion will see
  const [time, setTime] = useState(settled)
  const elapsed = useRef(0)
  const resuming = useRef(false)

  useEffect(() => {
    if (!playing) return
    // Coming back to the scene starts the story again; pressing Play carries on
    if (!resuming.current) elapsed.current = 0
    resuming.current = false

    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      elapsed.current = (elapsed.current + Math.max(0, now - last)) % length
      last = now
      setTime(elapsed.current)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, length])

  const step = steps ? steps.filter(({ at }) => time >= at).length - 1 : 0
  useEffect(() => {
    onStep?.(step)
  }, [step, onStep])

  useImperativeHandle(handle, () => ({
    jump(to) {
      if (!steps) return
      // While stopped there is no story to play, so go straight to the frame that matters
      elapsed.current = stopped ? steps[to].settled : steps[to].at
      resuming.current = !playing
      setTime(elapsed.current)
    },
  }))

  function toggle() {
    resuming.current = stopped && elapsed.current > 0
    setStopped(!stopped)
  }

  return (
    <div className="scene-video scene-motion">
      <div ref={ref} className="motion" role="img" aria-label={motion.alt}>
        <div className="motion-screen">
          <Screen t={time} />
        </div>
      </div>
      <div className="scene-controls">
        {caption}
        <button type="button" onClick={toggle}>
          {stopped ? 'Play' : 'Pause'}
          <span className="sr-only"> animation: {motion.alt}</span>
        </button>
      </div>
    </div>
  )
}
