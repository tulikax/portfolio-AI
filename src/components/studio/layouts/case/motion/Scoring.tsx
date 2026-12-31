import { Check, ChevronDown, FileSpreadsheet, Map, SlidersHorizontal } from 'lucide-react'
import map from '../../../../../assets/DoorFeed/comp-sets/map.webp'
import { format, ramp } from './clock'
import { Ring } from './parts'

const FOUND = 342
const KEPT = 27

/** Twelve of the 27 kept, best match first. */
const ROWS = [
  { name: '78 Rue de Sévigné', where: 'Paris 4e · 295 m away', score: 76, rooms: 3, surface: 76, dpe: 'D', parking: 'No', listed: '76 days ago' },
  { name: '81 Rue des Rosiers', where: 'Paris 4e · 454 m away', score: 75, rooms: 4, surface: 95, dpe: 'D', parking: 'No', listed: 'May 2026' },
  { name: '52 Rue de Rivoli', where: 'Paris 4e · 270 m away', score: 74, rooms: 2, surface: 60, dpe: 'D', parking: 'Yes', listed: 'Jan 2026' },
  { name: '47 Rue de la Roquette', where: 'Paris 11e · 464 m away', score: 74, rooms: 4, surface: 101, dpe: 'C', parking: 'No', listed: '77 days ago' },
  { name: '82 Rue des Rosiers', where: 'Paris 4e · 554 m away', score: 71, rooms: 4, surface: 98, dpe: 'D', parking: 'Yes', listed: 'Jul 2026' },
  { name: '26 Rue du Bourg-Tibourg', where: 'Paris 4e · 505 m away', score: 71, rooms: 3, surface: 77, dpe: 'D', parking: 'No', listed: '3 days ago' },
  { name: '42 Rue Beautreillis', where: 'Paris 4e · 758 m away', score: 70, rooms: 2, surface: 50, dpe: 'E', parking: 'No', listed: 'Feb 2026' },
  { name: '65 Rue Elzévir', where: 'Paris 3e · 537 m away', score: 70, rooms: 3, surface: 87, dpe: 'C', parking: 'No', listed: 'Oct 2025' },
  { name: '52 Rue de Jouy', where: 'Paris 4e · 593 m away', score: 69, rooms: 2, surface: 62, dpe: 'D', parking: 'No', listed: 'May 2026' },
  { name: '39 Rue de Rivoli', where: 'Paris 4e · 701 m away', score: 60, rooms: 2, surface: 57, dpe: 'E', parking: 'No', listed: 'May 2026' },
  { name: '43 Rue Amelot', where: 'Paris 11e · 534 m away', score: 59, rooms: 4, surface: 108, dpe: 'D', parking: 'No', listed: 'Jan 2026' },
  { name: '46 Rue Oberkampf', where: 'Paris 11e · 708 m away', score: 57, rooms: 2, surface: 57, dpe: 'E', parking: 'No', listed: 'Nov 2025' },
]

/** The order they are found in. A null is one of the listings that gets dropped. */
const ARRIVAL = [7, null, 2, 11, 0, null, 4, 9, 1, null, 6, 10, 3, null, 8, 5]

const FILTERS = [
  ['Radius', '800 m'],
  ['Published', '12 months'],
  ['Typology', 'T2, T3, and T4'],
  ['Price band', '6,476–20,723 €/m²'],
  ['Surface', '15–200 m²'],
]
const COLUMNS = ['Match', 'Property', 'Rooms', 'Beds', 'Baths', 'Surface', 'DPE', 'Parking', 'Listed']

const SCORE = 1500
const DROP = 4900
const DONE = 6300

/** The agent working through sales listings: finds them, scores them, keeps 27 and ranks them. `opening` marks the row about to be opened. */
export default function Scoring({ t, opening }: { t: number; opening: boolean }) {
  const found = FOUND * ramp(t, 0, 1300)
  const drop = ramp(t, DROP, 1200)
  const kept = FOUND - (FOUND - KEPT) * drop
  const sort = ramp(t, DROP + 300, 1000)
  const done = t >= DONE

  return (
    <div className="motion-app">
      <header className="motion-bar">
        <strong>Sales listings comparables</strong>
        <span className="motion-chip" data-agent>
          8 Rue de Lobau
        </span>
        <span className="motion-soft">
          Listed prices net of fees. Central Paris resale moves street to street, so the radius stays tight
        </span>
      </header>

      <div className="motion-count">
        <div>
          <p>
            <strong>{format(found)}</strong>
            {drop > 0 && (
              <>
                <i>→</i>
                <strong className="motion-teal">{format(kept)}</strong>
              </>
            )}
            <span>{done ? 'scored and ranked' : drop > 0 ? 'kept' : 'found'}</span>
          </p>
          <p className="motion-status" data-busy={!done || undefined}>
            {done ? 'Selection complete' : t < SCORE ? 'Agent searching' : 'Agent scoring'}
          </p>
          <small>{done ? 'Agent selected 27 of 342' : 'Scoring the comparables against the subject'}</small>
        </div>
        <div>
          <span className="motion-label">Filters applied</span>
          <dl>
            {FILTERS.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <span className="motion-pill">
          <SlidersHorizontal /> Change filters
        </span>
        <span className="motion-progress" style={{ transform: `scaleX(${Math.min(1, t / DONE)})` }} />
      </div>

      <div className="motion-split">
        <div className="motion-table">
          <p className="motion-tabs">
            <span className="motion-segments">
              <span data-on>
                In the set <b>{drop > 0 ? format(kept) : '–'}</b>
              </span>
              <span>
                Excluded <b>{drop > 0 ? format(FOUND - kept) : '–'}</b>
              </span>
              <span>
                All <b>{format(found)}</b>
              </span>
            </span>
            <span className="motion-median" style={{ opacity: ramp(t, DONE, 500) }}>
              Median <b>13,338 €/m²</b>
            </span>
            <span className="motion-pill">
              <FileSpreadsheet /> Export <ChevronDown />
            </span>
          </p>
          <p className="motion-row motion-head">
            <span />
            {COLUMNS.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </p>
          <div className="motion-rows" data-end={opening || undefined}>
            {ARRIVAL.map((id, slot) => {
              const row = id === null ? null : ROWS[id]
              const fill = ramp(t, SCORE + slot * 190, 450)
              const place = id === null ? slot : slot + (id - slot) * sort
              return (
                <div
                  key={slot}
                  className="motion-row"
                  data-hover={(opening && id === ROWS.length - 1) || undefined}
                  style={{
                    transform: `translateY(${place * 100}%)`,
                    opacity: ramp(t, 200 + slot * 60, 400) * (row ? 1 : 1 - ramp(t, DROP, 400)),
                  }}
                >
                  <span className="motion-tick" style={{ opacity: row ? ramp(t, DROP + 700, 400) : 0 }}>
                    <Check />
                  </span>
                  <Ring score={row?.score} fill={fill} />
                  {row ? (
                    <>
                      <span>
                        {row.name}
                        <small>{row.where}</small>
                      </span>
                      <span>{row.rooms}</span>
                      <span>{row.rooms - 1}</span>
                      <span>{row.rooms === 4 ? 2 : 1}</span>
                      <span>{row.surface} m²</span>
                      <span>
                        <i>{row.dpe}</i>
                      </span>
                      <span>{row.parking}</span>
                      <span>{row.listed}</span>
                    </>
                  ) : (
                    <span className="motion-blank" />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="motion-map">
          <img src={map} alt="" decoding="async" />
          <img
            src={map}
            alt=""
            decoding="async"
            style={{ clipPath: `circle(${ramp(t, 100, 1900) * 75}% at 50% 50%)`, filter: `saturate(${0.35 + 0.65 * drop})` }}
          />
          <span className="motion-pill">
            <Map /> Hide map
          </span>
          <small>© Mapbox © OpenStreetMap</small>
        </div>
      </div>
    </div>
  )
}
