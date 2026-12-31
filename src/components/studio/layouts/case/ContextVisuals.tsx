import type { CaseVisual } from '../data'
import './context.css'

type People = Extract<CaseVisual, { kind: 'people' }>
type Handover = Extract<CaseVisual, { kind: 'handover' }>

/** What each person does with a number, drawn without any real figures. */
const SKETCHES: Record<People['people'][number]['sketch'], React.ReactNode> = {
  shortlist: (
    <>
      {[8, 22, 36, 50, 64].map((y, i) => (
        <rect key={y} className={i === 1 || i === 3 ? 'is-key' : undefined} x="8" y={y} width={[96, 112, 84, 104, 90][i]} height="7" rx="3.5" />
      ))}
      <path className="is-line" d="M124 25.5h14M124 53.5h14M133 21l5 4.5-5 4.5M133 49l5 4.5-5 4.5" />
    </>
  ),
  range: (
    <>
      <path className="is-soft-line" d="M8 62h144" />
      <path className="is-area" d="M8 62c34 0 42-48 72-48s38 48 72 48z" />
      <path className="is-line" d="M80 10v58" />
      <circle className="is-key" cx="80" cy="62" r="5" />
    </>
  ),
  scheme: (
    <>
      {[20, 34, 26].map((h, i) => (
        <rect key={h} x={8 + i * 26} y={72 - h} width="20" height={h} rx="3" />
      ))}
      <rect className="is-outline" x="90" y="16" width="30" height="56" rx="3" />
      <path className="is-soft-line" d="M98 28h14M98 40h14M98 52h14" />
      <path className="is-line" d="M4 34h148" strokeDasharray="4 4" />
    </>
  ),
  rents: (
    <>
      <path className="is-soft-line" d="M8 72h144M8 44h144M8 16h144" />
      <path className="is-line" d="m8 60 28-8 28 4 28-18 28 2 28-18" />
      <circle className="is-key" cx="148" cy="22" r="5" />
    </>
  ),
}

/** Who a product is for, one card each. */
export function PeopleVisual({ visual }: { visual: People }) {
  return (
    <div className="case-visual case-people">
      <ul>
        {visual.people.map(({ title, body, sketch }) => (
          <li key={title}>
            <svg viewBox="0 0 160 80" aria-hidden="true">
              {SKETCHES[sketch]}
            </svg>
            <strong>{title}</strong>
            <span>{body}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A job that starts in one tool and leaves it halfway. */
export function HandoverVisual({ visual }: { visual: Handover }) {
  return (
    <div className="case-visual case-handover">
      {[visual.inside, visual.outside].map((side, i) => (
        <section key={side.place} data-side={i ? 'outside' : 'inside'}>
          <h3>{side.place}</h3>
          <ol>
            {side.steps.map((step) => (
              <li key={step.title}>
                <strong>{step.title}</strong>
                <span>{step.body}</span>
              </li>
            ))}
          </ol>
          <p>{side.sum}</p>
        </section>
      ))}
      <p className="case-handover-exit">
        <span>{visual.exit}</span>
        <svg viewBox="0 0 40 12" aria-hidden="true">
          <path d="M1 6h37M33 1l5 5-5 5" />
        </svg>
      </p>
    </div>
  )
}
