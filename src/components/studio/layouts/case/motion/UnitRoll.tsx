import { CircleCheck, Download, FileSpreadsheet, Upload } from 'lucide-react'
import AssetPage from './AssetPage'
import { format, ramp } from './clock'
import { Spinner } from './parts'
import Pointer from './Pointer'

const BEDS = (area: number) => (area < 600 ? 1 : area < 950 ? 2 : 3)

/** Areas in ft², from the top floor down. */
const FLOORS = [
  { name: 'Floor 8', units: [921, 917, 916, 921] },
  { name: 'Floor 7', units: [926, 923, 922, 926] },
  { name: 'Floor 6', units: [551, 958, 791, 574, 677, 574, 791, 958, 551] },
  { name: 'Floor 5', units: [551, 958, 791, 574, 677, 575, 791, 958, 551] },
  { name: 'Floor 4', units: [551, 958, 791, 574, 677, 575, 791, 958, 551] },
  { name: 'Floor 3', units: [551, 958, 791, 574, 677, 575, 791, 958, 551] },
  { name: 'Floor 2', units: [551, 958, 791, 574, 677, 575, 791, 958, 551] },
  { name: 'Floor 1', units: [551, 958, 791, 574, 677, 575, 791, 961, 551] },
  { name: 'Ground floor', units: [787, 572, 572, 787] },
].map((floor) => ({ ...floor, area: floor.units.reduce((sum, unit) => sum + unit, 0) }))

const WIDEST = Math.max(...FLOORS.map((floor) => floor.area))
const UNITS = FLOORS.flatMap((floor) => floor.units.map((area) => ({ floor: floor.name, area, beds: BEDS(area) })))
const TOTAL = UNITS.reduce((sum, unit) => sum + unit.area, 0)
const MIX = [1, 2, 3].map((beds) => ({ beds, count: UNITS.filter((unit) => unit.beds === beds).length }))

const DROP = 1500
const READ = 2000
const BUILD = 4500
const FLOOR = 330
const BUILT = BUILD + FLOORS.length * FLOOR + 500
const FILTER = 9700
export const UNIT_ROLL_LENGTH = 13200
/** The whole building standing. */
export const UNIT_ROLL_SETTLED = 9000

const POINTER = [
  { at: 0, x: 88, y: 60 },
  { at: DROP, x: 55, y: 42 },
  { at: 3400, x: 84, y: 50 },
  { at: BUILT + 300, x: 64, y: 35.8 },
  { at: FILTER, x: 25.3, y: 28.1, click: true },
  { at: 12800, x: 88, y: 60 },
]

/** The file as it arrives: one line for every flat. */
function Sheet({ t }: { t: number }) {
  const scan = ramp(t, READ + 300, BUILD - READ - 900)
  return (
    <div
      className="roll-sheet"
      style={{ opacity: ramp(t, READ, 300) * (1 - ramp(t, BUILD - 400, 400)), transform: `scale(${1 - 0.04 * ramp(t, BUILD - 400, 400)})` }}
    >
      <p>
        <span />
        {['A', 'B', 'C', 'D'].map((letter) => (
          <span key={letter}>{letter}</span>
        ))}
      </p>
      <p>
        <span>1</span>
        {['Floor', 'Type', 'Area (ft²)', 'Status'].map((name) => (
          <b key={name}>{name}</b>
        ))}
      </p>
      {UNITS.slice(0, 17).map((unit, i) => (
        <p key={i} data-read={scan * 17 > i || undefined}>
          <span>{i + 2}</span>
          <span>{unit.floor}</span>
          <span>{unit.beds} bed</span>
          <span>{unit.area}</span>
          <span>Vacant</span>
        </p>
      ))}
    </div>
  )
}

/** An uploaded unit roll, read line by line and redrawn as the building it describes. */
export default function UnitRoll({ t }: { t: number }) {
  const count = (total: number) => total * ramp(t, READ + 300, BUILT - READ - 300)
  const reading = t >= READ && t < BUILT
  const loaded = t >= READ
  const only = t > FILTER && t < 12300 ? 3 : null
  const settling = ramp(t, 0, 250) * (1 - ramp(t, UNIT_ROLL_LENGTH - 250, 250))

  return (
    <div className="journey-asset" style={{ opacity: settling }}>
      <AssetPage name="Broad Street" kind="Residential · Apartment · New build · Build to rent" tab="Overview">
        <div className="motion-body">
          <section className="motion-card roll-ready">
            <strong>Get this asset valuation-ready</strong>
            <span className="journey-bar">
              <i style={{ transform: `scaleX(${0.2 + 0.2 * ramp(t, BUILT, 600)})` }} />
            </span>
            <small>{t < BUILT ? 1 : 2} of 5 done</small>
          </section>
          <section className="motion-card roll">
            <div className="motion-between">
              <p>
                <strong>Unit roll</strong>
                {reading ? (
                  <small>
                    <Spinner t={t} /> Reading Unit roll.xlsx
                  </small>
                ) : (
                  loaded && (
                    <small>
                      <CircleCheck className="motion-teal" /> Ingested 01/10/2026
                    </small>
                  )
                )}
              </p>
              <span className="motion-pill" style={{ opacity: ramp(t, BUILT, 400) }}>
                <Download /> Download the source file
              </span>
            </div>
            <dl>
              {[
                ['Units', loaded ? format(count(UNITS.length)) : '–'],
                ['Occupied', loaded ? '0' : '–'],
                ['Vacant', loaded ? format(count(UNITS.length)) : '–'],
                ['Total area', loaded ? `${format(count(TOTAL))} ft²` : '–'],
              ].map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {t >= BUILD && (
              <p className="roll-mix" style={{ opacity: ramp(t, BUILD, 500) }}>
                {MIX.map(({ beds, count: homes }) => (
                  <span key={beds} className="motion-pill" data-beds={beds} data-on={only === beds || undefined}>
                    <i /> {beds} bed <b>{homes}</b>
                  </span>
                ))}
                <small>Dashed outline = vacant</small>
                <span className="motion-switch">
                  <span>Fill</span>
                  <span data-on>True scale</span>
                </span>
              </p>
            )}

            <div className="roll-stage">
              {t < READ + 300 && (
                <div className="roll-drop" data-over={t > DROP - 300 || undefined} style={{ opacity: 1 - ramp(t, READ, 300) }}>
                  <Upload />
                  <b>Drop a unit roll here</b>
                </div>
              )}
              {loaded && t < BUILD && <Sheet t={t} />}
              {t >= BUILD && (
                <div className="roll-building">
                  {FLOORS.map((floor, f) => {
                    const starts = BUILD + 200 + (FLOORS.length - 1 - f) * FLOOR
                    const hover = floor.name === 'Floor 7' && t > BUILT + 100 && t < FILTER - 700
                    return (
                      <div key={floor.name} className="roll-floor" data-hover={hover || undefined}>
                        <span style={{ opacity: ramp(t, starts, 350) }}>
                          <b>{floor.name}</b>
                          <small>{format(floor.area)} ft²</small>
                        </span>
                        <div>
                          {floor.units.map((area, i) => {
                            const seen = ramp(t, starts + i * 35, 380)
                            const beds = BEDS(area)
                            return (
                              <span
                                key={i}
                                data-beds={beds}
                                data-dim={(only !== null && only !== beds) || undefined}
                                style={{
                                  width: `${(area / WIDEST) * 95}%`,
                                  opacity: seen,
                                  transform: `translateY(${(seen - 1) * 1.6}em)`,
                                }}
                              >
                                <span>
                                  <i />
                                  <b>
                                    {beds}
                                    <em> bed</em>
                                  </b>
                                  <small>{area} ft²</small>
                                </span>
                              </span>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>
        </div>
      </AssetPage>

      {t < READ && (
        <span
          className="roll-file"
          style={{
            opacity: ramp(t, 200, 300) * (1 - ramp(t, DROP + 150, 300)),
            transform: `translate(${(1 - ramp(t, DROP - 850, 750)) * 33}em, ${(1 - ramp(t, DROP - 850, 750)) * 18}em) scale(${1 - 0.15 * ramp(t, DROP + 100, 300)})`,
          }}
        >
          <FileSpreadsheet /> Unit roll.xlsx
        </span>
      )}
      <Pointer t={t} stops={POINTER} />
    </div>
  )
}
