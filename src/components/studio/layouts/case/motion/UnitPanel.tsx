import {
  Bath,
  BedDouble,
  CalendarDays,
  CircleCheck,
  DoorOpen,
  Leaf,
  MapPin,
  PanelRight,
  SquareParking,
  Sofa,
  TriangleAlert,
  X,
} from 'lucide-react'
import { ramp } from './clock'

const DETAILS = [
  { icon: CircleCheck, name: 'Status', value: 'In the set' },
  { icon: DoorOpen, name: 'Rooms', value: '2' },
  { icon: BedDouble, name: 'Bedrooms', value: '1' },
  { icon: Bath, name: 'Bathrooms', value: '1' },
  { icon: Leaf, name: 'Energy rating (DPE)', value: 'E' },
  { icon: Sofa, name: 'Furnished', value: 'Not recorded' },
  { icon: SquareParking, name: 'Parking', value: 'No' },
  { icon: CalendarDays, name: 'Listed', value: 'Nov 2025' },
  { icon: MapPin, name: 'District', value: 'Paris 11e' },
]

const enter = (seen: number) => ({ opacity: seen, transform: `translateY(${(1 - seen) * 0.8}em)` })

/** One listing from the set: the agent's reason first, then what is known about it. */
export default function UnitPanel({ t, open }: { t: number; open: number }) {
  const at = (delay: number) => enter(ramp(t, 100 + delay, 420))
  return (
    <>
      <span className="journey-scrim" style={{ opacity: open * 0.28 }} />
      <aside className="unit-panel" style={{ transform: `translateX(${(1 - open) * 105}%)` }}>
        <p className="motion-between">
          <strong>
            <PanelRight /> Unit details
          </strong>
          <X />
        </p>
        <section className="unit-why" style={at(0)}>
          <p className="motion-between">
            <span className="motion-label">Selection reasoning</span>
            <span className="motion-chip" data-warm>
              Similarity 57 · weak <TriangleAlert />
            </span>
          </p>
          <p>
            Kept, but a weak match. Gaps: 708 m from the subject, smaller than most of the set, energy rating E. Not
            recorded: furnishing.
          </p>
        </section>
        <div style={at(180)}>
          <span className="motion-label">Paris 11e</span>
          <p className="unit-name">46 Rue Oberkampf</p>
        </div>
        <div className="unit-facts" style={at(300)}>
          <p className="motion-card">
            <span className="motion-label">Surface</span>
            <b>57 m²</b>
          </p>
          <p className="motion-card">
            <span className="motion-label">From the subject</span>
            <b>708 m</b>
          </p>
        </div>
        <dl className="motion-card">
          {DETAILS.map(({ icon: Icon, name, value }, i) => (
            <div key={name} style={at(420 + i * 70)}>
              <dt>
                <Icon /> {name}
              </dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </>
  )
}
