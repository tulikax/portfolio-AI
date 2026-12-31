import Assumptions from './Assumptions'
import { ramp } from './clock'
import CompSets from './CompSets'
import { BACK, EVIDENCE_LENGTH, MENU, OPEN, PICK, ROW, SAVE, SET } from './evidenceTimes'
import Pointer from './Pointer'
import Scoring from './Scoring'
import UnitPanel from './UnitPanel'

const POINTER = [
  { at: 0, x: 60, y: 56 },
  { at: SET, x: 80, y: 23, click: true },
  { at: 8200, x: 50, y: 44 },
  { at: ROW, x: 30, y: 61.5, click: true },
  { at: 14300, x: 52, y: 50 },
  // Beside the open sheet, which closes it
  { at: BACK, x: 2.2, y: 50, click: true },
  { at: OPEN, x: 90, y: 13.9, click: true },
  { at: MENU, x: 69, y: 50, click: true },
  { at: PICK, x: 69, y: 44.4, click: true },
  { at: 24100, x: 80, y: 53 },
  { at: SAVE, x: 84.7, y: 59.6, click: true },
  { at: 27300, x: 72, y: 50 },
]

/** Four comp sets run, one of them is opened, one of its rows gives its reason, and the playbook behind them is overridden. */
export default function Evidence({ t }: { t: number }) {
  const loop = ramp(t, 0, 250) * (1 - ramp(t, EVIDENCE_LENGTH - 250, 250))
  const away = 1 - ramp(t, BACK + 150, 500)
  const sheet = ramp(t, SET + 150, 550) * away
  const panel = ramp(t, ROW + 150, 500) * away
  const hover = t > OPEN - 600 && t < SAVE ? 'playbook' : t > SET - 500 && t < BACK ? 'sales' : undefined
  return (
    <div className="journey" style={{ opacity: loop }}>
      <CompSets t={t * 1.3} hover={hover} />
      {sheet > 0 && (
        <>
          <span className="journey-scrim" style={{ opacity: 0.45 * sheet }} />
          <div className="journey-sheet" style={{ transform: `translateX(${(1 - sheet) * 100}%)` }}>
            <Scoring t={(t - SET - 300) * 1.1} opening={t > ROW - 900} />
          </div>
        </>
      )}
      {panel > 0 && <UnitPanel t={t - ROW - 150} open={panel} />}
      <Assumptions t={t} />
      <Pointer t={t} stops={POINTER} />
    </div>
  )
}
