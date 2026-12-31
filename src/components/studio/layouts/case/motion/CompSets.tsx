import { BookOpen, ChevronDown, ChevronRight, Play, Plus } from 'lucide-react'
import AssetPage from './AssetPage'
import { format, ramp } from './clock'
import { Spinner } from './parts'

const SETS = [
  { name: 'Rental listings', kept: 5, unit: '€/m² p.m.', low: 46, median: 49, high: 50 },
  { name: 'Sales listings', kept: 27, unit: '€/m²', low: 12843, median: 13338, high: 13737 },
  { name: 'Sales transactions', kept: 66, unit: '€/m²', low: 11361, median: 12129, high: 13013 },
  { name: 'New-build sales listings', kept: 0 },
]

const OTHERS = [
  'Residential block sales',
  'New-build sales transactions',
  'Office',
  'Retail',
  'Data centre',
  'Logistics & industrial',
  'Hotel',
  'Student housing',
]

const start = (i: number) => 500 + i * 1000
const SEARCH = 1700

/** One building's four comp sets, each going from queued to searching to a median. `hover` marks what is about to be clicked. */
export default function CompSets({ t, hover }: { t: number; hover?: 'sales' | 'playbook' }) {
  return (
    <div className="journey-asset">
      <AssetPage name="8 Rue de Lobau" country="FR" kind="Paris 4e · Residential · Multi-unit" tab="Comparables">
        <div className="motion-columns">
          <aside className="motion-side">
            <p data-on>
              <b>Relevant comps</b>
            </p>
            {SETS.map((set, i) => (
              <p key={set.name}>
                <span>
                  <b>{set.name}</b>
                  {t >= start(i) && t < start(i) + SEARCH && (
                    <small>
                      <Spinner t={t} /> Running
                    </small>
                  )}
                </span>
                <ChevronRight />
              </p>
            ))}
            <div className="motion-others">
              <h6>Other comps available</h6>
              {OTHERS.map((name) => (
                <p key={name} className="motion-between">
                  {name}
                  <span>
                    <Play /> Run
                  </span>
                </p>
              ))}
            </div>
          </aside>
          <div className="motion-body">
            <p className="motion-between">
              <span className="motion-soft">4 comp sets</span>
              <span className="motion-actions comps-actions">
                <span className="motion-pill" data-hover={hover === 'playbook' || undefined}>
                  <BookOpen /> Playbook
                </span>
                <span className="motion-button">
                  <Plus /> New <ChevronDown />
                </span>
              </span>
            </p>
            <div className="motion-sets">
              {SETS.map((set, i) => {
                const found = t - start(i) - SEARCH
                const state = t < start(i) ? 'queued' : found < 0 ? 'searching' : 'done'
                const slide = ramp(found, 0, 900)
                const at = set.median ? (set.median - set.low) / (set.high - set.low) : 0
                return (
                  <section key={set.name} className="motion-card motion-set" data-state={state} data-hover={(hover === 'sales' && i === 1) || undefined}>
                    <p>
                      <strong>{set.name}</strong>
                      <span className="motion-chip" data-agent={(state !== 'queued' && !(state === 'done' && !set.kept)) || undefined}>
                        {state === 'queued'
                          ? 'queued'
                          : state === 'searching'
                            ? 'agent searching'
                            : set.kept
                              ? 'agent selection'
                              : 'none in range'}
                      </span>
                    </p>
                    <p className="motion-soft">
                      {state !== 'done'
                        ? state === 'queued'
                          ? 'Waiting for the agent'
                          : 'Running'
                        : set.kept
                          ? `Middle 50% of the ${set.kept} selected · ${set.unit}`
                          : '0 / 0 selected'}
                    </p>
                    {(state !== 'done' || set.median) && (
                      <span className="motion-range">
                        {state === 'searching' && (
                          <i className="motion-sweep" style={{ left: `${(((t - start(i)) / 850) % 1) * 130 - 30}%` }} />
                        )}
                        {state === 'done' && <i className="motion-mark" style={{ left: `${at * slide * 100}%` }} />}
                      </span>
                    )}
                    {state === 'done' && set.median && (
                      <div className="motion-figures" style={{ opacity: slide }}>
                        <span>
                          25% <b>{format(set.low)}</b>
                        </span>
                        <span className="motion-teal" style={{ left: `${at * slide * 100}%` }}>
                          Median <b>{format(set.low + (set.median - set.low) * slide)}</b>
                        </span>
                        <span>
                          75% <b>{format(set.high)}</b>
                        </span>
                      </div>
                    )}
                  </section>
                )
              })}
            </div>
          </div>
        </div>
      </AssetPage>
    </div>
  )
}
