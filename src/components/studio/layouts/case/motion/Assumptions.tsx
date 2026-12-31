import { Calendar, Check, ChevronDown, Info, RotateCcw, X } from 'lucide-react'
import { ramp } from './clock'
import { MENU, OPEN, PICK, SAVE } from './evidenceTimes'

const SECTIONS = [
  { group: 'General', names: ['Asset & timeline'] },
  { group: 'Residential valuation', names: ['Valuation flags', 'Floor weighting', 'Outdoor weighting'] },
  { group: 'Residential ERV', names: ['Floor weighting', 'Outdoor weighting'] },
  { group: 'Costs', names: ['CAPEX schedule', 'Commercial OPEX', 'Residential OPEX'] },
  { group: 'Operating', names: ['Commercial lease', 'PBSA', 'Residential letting', 'Break-up'] },
]

type From = 'Firm' | 'Overridden' | 'Calculated'
type Field = { name: string; value: string; from?: From; kind: 'text' | 'pick' | 'date' | 'plain'; info?: boolean; unit?: string }

const FIELDS: Field[] = [
  { name: 'Asset name', value: '8 Rue de Lobau', from: 'Overridden', kind: 'text' },
  { name: 'Country', value: 'France', kind: 'pick' },
  { name: 'Currency', value: 'EUR', from: 'Firm', kind: 'pick' },
  { name: 'Metric unit of area', value: 'm²', from: 'Firm', kind: 'pick' },
  { name: 'Valuation date', value: '12/03/2026', from: 'Overridden', kind: 'date' },
  { name: 'Acquisition date', value: 'dd/mm/yyyy', kind: 'date', info: true },
  { name: 'Holding period (Y)', value: '5', kind: 'text', unit: 'years' },
  { name: 'Exit date', value: 'Not set', from: 'Calculated', kind: 'plain', info: true },
  { name: 'Strategy', value: 'Core', from: 'Firm', kind: 'pick' },
  { name: 'Market', value: 'Paris', kind: 'pick' },
]

const STRATEGIES = ['Core', 'Core-plus', 'Value-add', 'Opportunistic']

function Label({ from, fresh = 1 }: { from: From; fresh?: number }) {
  return (
    <span className="motion-chip" data-agent={from === 'Overridden' || undefined} style={{ transform: `scale(${0.8 + 0.2 * fresh})` }}>
      {from}
    </span>
  )
}

/** What the Playbook button above the comp sets opens: one asset's assumptions, overriding a value the firm's playbook set, and seeing it labelled. */
export default function Assumptions({ t }: { t: number }) {
  const open = t < SAVE + 100 ? ramp(t, OPEN + 100, 450) : 1 - ramp(t, SAVE + 100, 350)
  const picked = t >= PICK + 150
  const fresh = ramp(t, PICK + 150, 400)
  const menu = t < PICK + 150 ? ramp(t, MENU, 250) : 0
  const fields = FIELDS.map((field) =>
    picked && field.name === 'Strategy' ? { ...field, value: 'Value-add', from: 'Overridden' as const } : field,
  )

  if (open <= 0) return null
  return (
    <>
      <span className="journey-scrim" style={{ opacity: open * 0.4 }} />
      <section className="assume" style={{ opacity: open, transform: `translateY(${(1 - open) * 2.5}em) scale(${0.97 + 0.03 * open})` }}>
        <header>
          <p className="motion-serif">Edit assumptions – this asset</p>
          <p className="motion-soft">
            Changes here apply to this asset only and override the playbook. Reset a field to return to the playbook value.
          </p>
          <X />
        </header>
        <div>
          <aside>
            {SECTIONS.map(({ group, names }) => (
              <div key={group}>
                <h6>{group}</h6>
                {names.map((name) => (
                  <p key={name} data-on={name === 'Asset & timeline' || undefined}>
                    {name}
                  </p>
                ))}
              </div>
            ))}
          </aside>
          <div className="assume-fields">
            <strong>Asset &amp; timeline</strong>
            {fields.map((field) => {
              const strategy = field.name === 'Strategy'
              const changed = strategy && picked
              return (
                <div key={field.name} style={changed ? { backgroundColor: `rgb(75 166 165 / ${0.18 * (1 - ramp(t, PICK + 300, 1800))})` } : undefined}>
                  <span>
                    {field.name} {field.info && <Info />}
                    {field.from && <Label from={field.from} fresh={changed ? fresh : 1} />}
                  </span>
                  <span className="assume-input" data-kind={field.kind} data-focus={(strategy && menu > 0) || undefined}>
                    {field.value}
                    {field.kind === 'pick' && <ChevronDown />}
                    {field.kind === 'date' && <Calendar />}
                    {strategy && menu > 0 && (
                      <span className="assume-menu" style={{ opacity: menu, transform: `translateY(${(1 - menu) * 0.6}em)` }}>
                        {STRATEGIES.map((name) => (
                          <span key={name} data-on={(t < MENU + 600 ? name === 'Core' : name === 'Value-add') || undefined}>
                            {name}
                            {name === 'Core' && <Check />}
                          </span>
                        ))}
                      </span>
                    )}
                  </span>
                  <span className="motion-soft">{field.unit}</span>
                  {field.from === 'Overridden' && (
                    <span className="assume-reset" style={{ opacity: changed ? fresh : 1 }}>
                      <RotateCcw /> <em>Reset</em>
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <footer>
          <span>Cancel</span>
          <b>Save</b>
        </footer>
      </section>
    </>
  )
}
