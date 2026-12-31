import type { ReactNode } from 'react'
import type { CaseVisual as Visual } from '../data'
import { HandoverVisual, PeopleVisual } from './ContextVisuals'

type Compare = Extract<Visual, { kind: 'compare' }>
type Flow = Extract<Visual, { kind: 'flow' }>
type Matrix = Extract<Visual, { kind: 'matrix' }>

function CompareVisual({ visual }: { visual: Compare }) {
  const [before, after] = visual.columns
  return (
    <div className="case-visual case-visual--compare">
      <table className="case-compare">
        <thead>
          <tr>
            <td />
            <th scope="col">{before}</th>
            <th scope="col" className="is-after">
              {after}
            </th>
          </tr>
        </thead>
        <tbody>
          {visual.rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{row.before}</td>
              <td className="is-after">{row.after}</td>
            </tr>
          ))}
          <tr className="case-compare-outcome">
            <th scope="row">{visual.outcome.label}</th>
            <td>{visual.outcome.before}</td>
            <td className="is-after">{visual.outcome.after}</td>
          </tr>
        </tbody>
      </table>

      {visual.audience && (
        <div className="case-compare-audience">
          <p className="case-visual-caption">{visual.audience.label}</p>
          <ul>
            {visual.audience.people.map((person) => (
              <li key={person.title}>
                <strong>{person.title}</strong>
                <span>{person.body}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="case-compare-legend">
        <span className="case-compare-swatch" aria-hidden="true" />
        {visual.legend}
        {visual.note && <span className="case-compare-note">{visual.note}</span>}
      </p>
    </div>
  )
}

function Phase({
  title,
  body,
  className,
  children,
}: {
  title: string
  body: string
  className: string
  children?: ReactNode
}) {
  return (
    <div className={`case-flow-phase ${className}`}>
      <strong>{title}</strong>
      <p>{body}</p>
      {children}
    </div>
  )
}

function FlowVisual({ visual }: { visual: Flow }) {
  const { today, designed } = visual
  return (
    <div className="case-visual case-visual--flow">
      <section>
        <p className="case-visual-caption">{today.caption}</p>
        <ol className="case-flow-steps">
          {today.steps.map((step) => (
            <li key={step.title}>
              <strong>{step.title}</strong>
              <span>{step.body}</span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <p className="case-visual-caption">{designed.caption}</p>
        {/* Laid out as the diagram reads: review in the middle, with refinement looping back up into it */}
        <div className="case-flow-graph">
          <Phase className="is-launch" title={designed.launch.title} body={designed.launch.body}>
            <ul className="case-flow-checks">
              {designed.launch.checks.map((check) => (
                <li key={check.label} data-status={check.status}>
                  {check.label}
                </li>
              ))}
            </ul>
          </Phase>
          <span className="case-flow-arrow is-to-review" aria-hidden="true" />
          <Phase className="is-review" title={designed.review.title} body={designed.review.body}>
            <p className="case-flow-quote">{designed.review.quote}</p>
          </Phase>
          <span className="case-flow-arrow is-to-output" aria-hidden="true">
            {designed.yes}
          </span>
          <Phase className="is-output" title={designed.output.title} body={designed.output.body} />
          <div className="case-flow-loop" aria-hidden="true">
            <span className="case-flow-arrow is-down">{designed.no}</span>
            <span className="case-flow-arrow is-up">{designed.loop}</span>
          </div>
          <Phase className="is-refine" title={designed.refine.title} body={designed.refine.body} />
        </div>
        <p className="studio-alt-sr">
          If the review is accepted the flow moves on to output; if not, it goes to refinement, and {designed.loop}{' '}
          back into review.
        </p>
      </section>
    </div>
  )
}

function MatrixVisual({ visual }: { visual: Matrix }) {
  return (
    <div className="case-visual case-visual--matrix">
      {visual.question && <p className="case-matrix-question">{visual.question}</p>}
      <table className="case-matrix">
        <thead>
          <tr>
            {visual.columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visual.rows.map((row) => (
            <tr key={row.cells[0]} className={row.open ? 'is-open' : undefined}>
              {row.cells.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={i}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function CaseVisual({ visual }: { visual: Visual }) {
  if (visual.kind === 'people') return <PeopleVisual visual={visual} />
  if (visual.kind === 'handover') return <HandoverVisual visual={visual} />
  if (visual.kind === 'compare') return <CompareVisual visual={visual} />
  if (visual.kind === 'flow') return <FlowVisual visual={visual} />
  return <MatrixVisual visual={visual} />
}
