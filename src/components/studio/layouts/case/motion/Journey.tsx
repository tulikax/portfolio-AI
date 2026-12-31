import { ArrowUp, Check, ChevronUp, History, House, Plus, X } from 'lucide-react'
import AssetPage from './AssetPage'
import { ramp } from './clock'
import JourneyAssets from './JourneyAssets'
import JourneyEvidence from './JourneyEvidence'
import { Comparables, Financials, Overview, SubjectNote } from './JourneyTabs'
import { AT, JOURNEY_LENGTH, pressed } from './journeyTimes'
import { Logo, Spinner } from './parts'
import Pointer from './Pointer'

const POINTER = [
  { at: 0, x: 60, y: 52 },
  { at: AT.menu, x: 9, y: 9.9, click: true },
  { at: AT.create, x: 9, y: 13.8, click: true },
  { at: AT.open, x: 52, y: 40, click: true },
  { at: 5300, x: 40, y: 34 },
  { at: AT.run, x: 88.5, y: 20.6, click: true },
  { at: 9000, x: 58, y: 50 },
  { at: AT.set, x: 12.7, y: 20.6, click: true },
  { at: 13000, x: 36, y: 30.5 },
  { at: AT.back, x: 7.5, y: 1.8, click: true },
  { at: AT.tab, x: 27.2, y: 9.6, click: true },
  { at: 18600, x: 50, y: 40 },
  { at: 20800, x: 60, y: 46 },
]

const RUN = ['Comparables types', 'Unit roll file (optional)', 'Comparables by type', 'Read the unit roll']

/** The agent's progress, beside the page it is filling in. */
function Assistant({ t }: { t: number }) {
  const sets = [AT.back, AT.back, AT.financials + 900, AT.financials + 1700].filter((at) => t > at).length
  const step = 3 + Math.round(4 * ramp(t, AT.financials + 1700, 1200))
  const done = (i: number) => (i < 2 ? t > AT.comps + 400 + i * 350 : sets === 4)
  return (
    <aside className="journey-panel" style={{ marginRight: `${-26 * (1 - ramp(t, AT.comps, 550))}em` }}>
      <p className="motion-between">
        <span>
          <House /> Comparables: 10 Downing Street
        </span>
        <span>
          <History /> <X />
        </span>
      </p>
      <section className="motion-card">
        <p className="motion-between">
          <b>Asset created: comparables …</b>
          <small>
            Step {step} of 15 <ChevronUp />
          </small>
        </p>
        {RUN.map((name, i) => (
          <p key={name} data-done={done(i) || i === 2 || undefined}>
            {done(i) ? <Check /> : i === 2 ? <Spinner t={t} /> : <i className="journey-todo" />}
            <span>
              {name}
              {i === 2 && <small>{sets}/4</small>}
            </span>
          </p>
        ))}
      </section>
      <p>
        <b>Asset created: comparables and valuation</b> · 10 Downing Street
      </p>
      <p>Build-to-rent, Existing sales listings, Existing sales transactions, New-build sales listings</p>
      <span className="journey-thinking" style={{ opacity: 0.5 + 0.5 * Math.sin(t / 280) }}>
        <Logo />
      </span>
      <div>
        <SubjectNote />
        <div className="motion-card">
          <span className="motion-soft">Ask about this asset, or anything else</span>
          <p className="motion-between">
            <Plus />
            <b>
              <ArrowUp />
            </b>
          </p>
        </div>
      </div>
    </aside>
  )
}

/** Adding one building and following the agent from its checklist to the valuations it starts. */
export default function Journey({ t }: { t: number }) {
  // Dips to the background between the end of one loop and the start of the next
  const loop = ramp(t, 0, 280) * (1 - ramp(t, JOURNEY_LENGTH - 280, 280))
  const opened = ramp(t, AT.overview, 350)
  const tab = t < AT.comps ? 'Overview' : t < AT.financials ? 'Comparables' : 'Financials'
  const slide = (t < AT.back + 100 ? ramp(t, AT.evidence, 550) : 1 - ramp(t, AT.back + 100, 450)) || 0

  return (
    <div className="journey" style={{ opacity: loop }}>
      {opened < 1 && <JourneyAssets t={t} />}
      {opened > 0 && (
        <div className="journey-asset" style={{ opacity: opened }}>
          <AssetPage
            name="10 Downing Street"
            kind="Residential · Apartment · New build · Build to rent · Single unit"
            tab={tab}
            pressing={{ tab: 'Financials', by: pressed(t, AT.tab) }}
            assistant={tab !== 'Overview'}
          >
            {tab === 'Overview' ? <Overview t={t} /> : tab === 'Comparables' ? <Comparables t={t} /> : <Financials t={t} />}
          </AssetPage>
          <Assistant t={t} />
          {slide > 0 && (
            <>
              <span className="journey-scrim" style={{ opacity: 0.45 * slide }} />
              <div className="journey-sheet" style={{ transform: `translateX(${(1 - slide) * 100}%)` }}>
                <JourneyEvidence t={t} />
              </div>
            </>
          )}
        </div>
      )}
      <Pointer t={t} stops={POINTER} />
    </div>
  )
}
