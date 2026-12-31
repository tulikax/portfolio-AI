import { ArrowDown, ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, LayoutGrid, MapPin, Play, Plus } from 'lucide-react'
import map from '../../../../../assets/DoorFeed/comp-sets/map-westminster.webp'
import { format, ramp } from './clock'
import { AT, pressed, rise } from './journeyTimes'
import { Blanks, Spinner, Working } from './parts'

const STEPS = [
  { name: 'Asset created', note: 'Address and asset type are on file.', done: 350 },
  { name: 'Find comparables', note: 'Comparables start once the asset’s run begins.' },
  { name: 'Unit roll added', note: 'Each unit’s rent and lease dates are on file.', done: 850, view: true },
  { name: 'Run valuations', note: 'The unit roll is in, so the valuations can run.', next: 1300 },
  { name: 'Build the business plan', note: 'The business plan starts once the valuations are saved.' },
]

const FACTS = [
  ['Asset type', 'Residential'],
  ['Unit count', 'Single unit'],
  ['Condition', 'Average'],
  ['Construction year', 'Not recorded'],
  ['Regulation', 'Affordable'],
]

export function Overview({ t }: { t: number }) {
  const time = t - AT.overview
  const done = STEPS.filter((step) => step.done && time > step.done).length
  const next = ramp(time, 1300, 400)
  return (
    <div className="journey-overview">
      <section className="motion-card" style={rise(ramp(time, 0, 450))}>
        <p className="motion-between">
          <strong>Get this asset valuation-ready</strong>
          <small>{done} of 5 done</small>
        </p>
        <span className="journey-bar">
          <i style={{ transform: `scaleX(${0.2 * ramp(time, 350, 450) + 0.2 * ramp(time, 850, 450)})` }} />
        </span>
        <p className="motion-between journey-next" style={{ opacity: 0.35 + 0.65 * next }}>
          <span>
            <small>Next step</small>
            Run valuations
          </span>
          <span className="motion-button" data-pressed={pressed(t, AT.run)}>
            Run valuations <ArrowRight />
          </span>
        </p>
        <ol>
          {STEPS.map((step, i) => {
            const checked = step.done ? ramp(time, step.done, 300) : 0
            return (
              <li key={step.name}>
                <i
                  data-done={checked > 0 || undefined}
                  data-next={(step.next && time > step.next) || undefined}
                  style={{ transform: `scale(${checked > 0 ? 0.7 + 0.3 * checked : 1})` }}
                >
                  {checked > 0 ? <Check /> : i + 1}
                </i>
                <span>
                  {step.name}
                  <small>{step.note}</small>
                  {step.view && (
                    <span className="motion-pill">
                      View <ArrowDown />
                    </span>
                  )}
                </span>
              </li>
            )
          })}
        </ol>
      </section>
      <section className="motion-card journey-location" style={rise(ramp(time, 200, 500))}>
        <strong>Location</strong>
        <div>
          <dl>
            <div>
              <dt>10 Downing Street, London, SW1A 2AA, UK</dt>
            </div>
            {FACTS.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <img src={map} alt="" decoding="async" />
        </div>
      </section>
    </div>
  )
}

/** The figures before and after the agent narrows each set to its filters. */
const SETS = [
  { name: 'Rental listings', unit: '£/ft² p.a.', found: 500, kept: 196, wide: [63.1, 71.8, 80.3], tight: [60.6, 68.8, 73.4] },
  { name: 'Existing sales listings', unit: '£/ft²', found: 500, kept: 202, wide: [992, 1265, 1644], tight: [970, 1179, 1597] },
  { name: 'Existing sales transactions', unit: '£/ft²', found: 236, kept: 236 },
  { name: 'New-build sales listings', unit: '£/ft²', found: 126, kept: 126 },
]
/** Transactions take the longest, as they do in the product. */
const FOUND_AT = [500, 900, 3000, 1300]

const OTHERS = [
  { group: 'Residential', sets: ['Residential block sales'] },
  { group: 'Commercial', sets: ['PBSA rental', 'Office', 'Retail', 'Data centre', 'Logistics & industrial', 'Hotel', 'PBSA transactions', 'Storage'] },
  { group: 'Parking', sets: ['Rental listings', 'Sales listings'] },
]

const figure = (n: number) => (n < 100 ? n.toFixed(1) : format(n))

function SetCard({ t, set, seen }: { t: number; set: (typeof SETS)[number]; seen: number }) {
  const narrow = ramp(t, AT.narrow, 1000)
  const { wide, tight } = set
  return (
    <section className="motion-card" style={{ opacity: wide ? 1 : 0.7 }}>
      <p>
        <strong>{set.name}</strong>
        <Working t={t}>AI searching</Working>
      </p>
      <span className="motion-range">
        <i className="motion-sweep" style={{ left: `${((t / 1300) % 1) * 125 - 25}%`, opacity: 0.35 }} />
        {wide && <i className="motion-mark" style={{ left: `${50 * seen}%`, opacity: seen }} />}
      </span>
      {wide && tight && seen > 0 ? (
        <div className="journey-figures" style={{ opacity: seen }}>
          {['25th percentile', `Median · ${set.unit}`, '75th percentile'].map((label, i) => (
            <span key={label}>
              {label}
              <b>{figure((wide[i] + (tight[i] - wide[i]) * narrow) * (0.8 + 0.2 * seen))}</b>
            </span>
          ))}
        </div>
      ) : (
        <Blanks t={t} widths={[4.5, 6, 4.5]} className="journey-figures" />
      )}
    </section>
  )
}

export function Comparables({ t }: { t: number }) {
  const time = t - AT.comps
  const narrow = ramp(t, AT.narrow, 1000)
  const seen = (i: number) => ramp(time, FOUND_AT[i] + 500, 700)
  return (
    <div className="motion-columns">
      <aside className="motion-side" style={{ opacity: ramp(time, 0, 350) }}>
        <p data-on>
          <LayoutGrid />
          <span>
            <b>Relevant comps</b>
            <small>Summary of all sets</small>
          </span>
        </p>
        {SETS.map((set, i) => {
          const found = ramp(time, FOUND_AT[i], 800)
          return (
            <p
              key={set.name}
              data-hover={(i === 1 && t > AT.set - 300 && t < AT.evidence + 300) || undefined}
              data-pressed={i === 1 ? pressed(t, AT.set) : undefined}
            >
              <span>
                <b>{set.name}</b>
                <small>
                  <Spinner t={t} />
                  {found > 0 ? `${format(set.found * found - (set.found - set.kept) * narrow)} matched · not scored` : 'Running'}
                </small>
              </span>
              <ChevronRight />
            </p>
          )
        })}
        <div className="motion-others">
          <h6>Other comps available</h6>
          <small>The agent is still working on this asset. Run is available when it finishes.</small>
          {OTHERS.map(({ group, sets }) => (
            <div key={group}>
              <h6>{group}</h6>
              {sets.map((name) => (
                <p key={name} className="motion-between">
                  {name}
                  <span>
                    <Play /> Run
                  </span>
                </p>
              ))}
            </div>
          ))}
        </div>
      </aside>
      <div className="motion-body" style={rise(ramp(time, 100, 450))}>
        <div className="motion-between">
          <span className="motion-soft">4 comp sets</span>
          <span className="motion-actions">
            <span className="motion-pill">
              <BookOpen /> Playbook
            </span>
            <span className="motion-button">
              <Plus /> New <ChevronDown />
            </span>
          </span>
        </div>
        <p className="journey-note">
          <i style={{ opacity: 0.55 + 0.45 * Math.sin(t / 200) }} />
          Agent is working on New-build sales listings, Rental listings, Existing sales listings, Existing sales transactions
        </p>
        <h6>Residential</h6>
        <h6>Rentals</h6>
        <SetCard t={t} set={SETS[0]} seen={seen(0)} />
        <h6>Sales</h6>
        <div className="journey-pair">
          <SetCard t={t} set={SETS[1]} seen={seen(1)} />
          <SetCard t={t} set={SETS[2]} seen={0} />
        </div>
      </div>
    </div>
  )
}

const ASSUMPTIONS = [
  ['Type of acquisition', 'Existing building'],
  ['Hold period', '10 years'],
  ['Occupied discount', '10%'],
  ['Capex lines', 'No lines'],
]
const BUILDS = ['Rental valuation (ERV)', 'Asset valuation', 'Business plan']

export function Financials({ t }: { t: number }) {
  const time = t - AT.financials
  return (
    <div className="motion-columns">
      <aside className="motion-side">
        <p data-on>
          <LayoutGrid />
          <span>
            <b>Summary</b>
            <small>Summary of all sections</small>
          </span>
        </p>
        {BUILDS.map((name) => (
          <p key={name}>
            <b>{name}</b>
            <small>Nothing saved yet</small>
          </p>
        ))}
      </aside>
      <div className="motion-body">
        <div className="motion-between">
          <strong>Assumptions</strong>
          <span className="motion-pill">
            <BookOpen /> Playbook
          </span>
        </div>
        <dl className="journey-assumptions">
          {ASSUMPTIONS.map(([name, value], i) => (
            <div key={name} className="motion-card" style={rise(ramp(time, 150 + i * 130, 400))}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="journey-more">
          View all 54 assumptions <ChevronDown />
        </p>
        <div className="journey-pair">
          {BUILDS.map((name, i) => (
            <section key={name} className="motion-card journey-build" style={rise(ramp(time, 700 + i * 250, 450))}>
              <div className="motion-between">
                <p>
                  <strong>{name}</strong>
                  <span className="motion-chip">Nothing saved yet</span>
                </p>
                <span className="motion-button">
                  Open details <ArrowRight />
                </span>
              </div>
              <Working t={t}>Building a new version</Working>
              <Blanks t={t + i * 300} widths={[9.5, 14.3, 11.9]} className="journey-lines" />
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

export function SubjectNote() {
  return (
    <p className="motion-soft">
      <MapPin /> 10 Downing Street: the asset this chat is about.
    </p>
  )
}
