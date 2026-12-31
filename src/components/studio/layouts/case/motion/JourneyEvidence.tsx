import { ChevronDown, ChevronLeft, ExternalLink, FileSpreadsheet, ListFilter, Map, Minus, Plus, Square, X } from 'lucide-react'
import { format, ramp } from './clock'
import { AT, pressed } from './journeyTimes'
import { Spinner, Working } from './parts'

const LISTINGS = [
  { name: 'Millbank Quarter, London SW1P', away: 262, site: 'onthemarket.com', baths: 2 },
  { name: 'Millbank Quarter, London SW1P', away: 262, site: 'onthemarket.com', baths: 2 },
  { name: '9 Millbank, Westminster, London SW1P', away: 262, site: 'rightmove.co.uk', baths: 2 },
  { name: 'Millbank, Millbank, SW1P', away: 262, site: 'rightmove.co.uk', price: 2010, size: 1132, baths: 2 },
  { name: '9 Millbank, Westminster, London, SW1P', away: 273, site: 'rightmove.co.uk', price: 1891, size: 1216, baths: 2 },
  { name: 'Whitehall Court, London, SW1A', away: 293, site: 'rightmove.co.uk', price: 1580, size: 2500, baths: 2 },
  { name: 'Whitehall Court, London, SW1A', away: 327, site: 'rightmove.co.uk', price: 1458, size: 1200, baths: 2 },
  { name: 'Whitehall, London', away: 349, site: 'rightmove.co.uk', price: 1264, size: 1345, baths: 3 },
  { name: 'Matthew Parker Street, London, SW1', away: 376, site: 'stirlingackroyd.com', price: 1075, size: 1395, baths: 2 },
  { name: 'Matthew Parker Street, Westminster', away: 376, site: 'rightmove.co.uk', price: 1024, size: 1415, baths: 2 },
  { name: 'Wellington House, 70 Buckingham Gate', away: 408, site: 'primelocation.com', baths: 2 },
  { name: 'Old Queen Street, Westminster', away: 415, site: 'rightmove.co.uk', price: 1718, size: 873, baths: 2 },
  { name: 'Park Street, London PO19', away: 431, site: 'primelocation.com', price: 350, size: 657, baths: 1 },
  { name: 'Nicholson Square, Bow', away: 431, site: 'rightmove.co.uk', price: 572, size: 874, baths: 2 },
  { name: 'Bryant Apartments, College Road HA1', away: 431, site: 'zoopla.co.uk', price: 711, size: 682, baths: 1 },
]
const COLUMNS = ['Match', 'Property', 'Selection reasoning', 'Listing', '£/ft²', 'Surface', 'Beds', 'Baths']

/** The listings behind one set, open to browse while the agent is still scoring them. */
export default function JourneyEvidence({ t }: { t: number }) {
  const time = t - AT.evidence
  const scroll = 6.8 * ramp(time, 1500, 1500)
  const pulse = (time / 1800) % 1
  return (
    <div className="journey-evidence">
      <header className="motion-between">
        <p>
          <span data-pressed={pressed(t, AT.back)}>
            <ChevronLeft /> Back
          </span>
          <strong>Residential · Existing sales listings</strong>
          <Working t={t}>AI refining</Working>
        </p>
        <X />
      </header>
      <div className="journey-facts">
        <section className="motion-card">
          <span className="motion-range">
            <i className="motion-mark" style={{ left: '50%' }} />
          </span>
          <div className="journey-figures">
            <span>
              25th percentile<b>970</b>
            </span>
            <span>
              Median · £/ft²<b>1,179</b>
            </span>
            <span>
              75th percentile<b>1,597</b>
            </span>
          </div>
        </section>
        <section className="motion-card journey-run">
          <div>
            <p>
              <b className="journey-dots">
                {[0, 1, 2].map((i) => (
                  <i key={i} style={{ transform: `translateY(${-0.25 * Math.max(0, Math.sin(t / 160 - i * 0.9))}em)` }} />
                ))}
              </b>{' '}
              <small>kept</small>
            </p>
            <p className="journey-scoring">Scoring in the background</p>
            <small>Scoring the comparables against the subject.</small>
          </div>
          <div>
            <p>
              <span className="motion-label">Filters applied</span>
              <span className="motion-chip" data-agent>
                Playbook defaults
              </span>
            </p>
            <p className="journey-filters">
              <span>
                Radius <b>830 m</b>
              </span>
              <span>
                Typology <b>any</b>
              </span>
              <span>
                Size <b>0–2,508 ft²</b>
              </span>
            </p>
          </div>
          <span className="motion-pill">
            <Square /> Stop the run
          </span>
          <i className="motion-sweep" style={{ left: `${((time / 1600) % 1) * 130 - 30}%` }} />
        </section>
      </div>
      <div className="journey-results">
        <div className="motion-table">
          <p className="motion-tabs">
            <span className="motion-segments">
              <span data-on>
                In the set <b>202</b>
              </span>
              <span>
                Excluded <b>0</b>
              </span>
              <span>
                All <b>202</b>
              </span>
            </span>
            <span className="journey-browse">
              <Spinner t={t} /> Scoring in the background — browse the matches now
            </span>
            <span className="motion-pill">
              <FileSpreadsheet /> Export <ChevronDown />
            </span>
          </p>
          <p className="motion-row motion-head">
            {COLUMNS.map((name, i) => (
              <span key={name}>
                {name} {i > 0 && i !== 2 && i < 6 && <ListFilter />}
              </span>
            ))}
          </p>
          <div className="motion-rows">
            <div style={{ transform: `translateY(${-scroll}em)` }}>
              {LISTINGS.map((row, i) => (
                <div
                  key={i}
                  className="motion-row"
                  data-hover={(time > 900 && Math.floor((12.9 + scroll) / 3.4) === i) || undefined}
                  style={{ opacity: ramp(time, 250 + i * 60, 350) }}
                >
                  <i className="motion-blank" style={{ opacity: 0.6 + 0.4 * Math.sin(t / 220 - i * 0.7) }} />
                  <span>
                    {row.name}
                    <small>
                      <b>{row.away} m</b> away
                    </small>
                  </span>
                  <small>Matched by the playbook. The agent hasn’t scored it yet.</small>
                  <span className="motion-teal">
                    <ExternalLink /> {row.site}
                  </span>
                  <b>{row.price ? format(row.price) : '—'}</b>
                  <span>{row.size ? `${format(row.size)} ft²` : '—'}</span>
                  <span>2</span>
                  <span>{row.baths}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="journey-map">
          <span className="motion-pill">
            <Map /> Hide map
          </span>
          <i style={{ transform: `translate(-50%, -50%) scale(${0.2 + pulse})`, opacity: 0.5 * (1 - pulse) }} />
          <b />
          <span className="journey-zoom">
            <Plus />
            <Minus />
          </span>
          <small>Coloured pins are kept. Grey pins are out of the set.</small>
        </div>
      </div>
    </div>
  )
}
