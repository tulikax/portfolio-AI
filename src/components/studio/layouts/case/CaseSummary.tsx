import type { CaseSummary as Summary, Project } from '../data'

/** What people asked for, what shipped against each, and what moved. */
export function SummaryEvidence({ summary }: { summary: Summary }) {
  return (
    <div className="case-visual case-summary">
      <section>
        <div className="case-summary-row case-summary-head">
          <div>
            <h2 className="case-summary-heading">What I found</h2>
            <p className="case-visual-caption">{summary.research}</p>
          </div>
          <h2 className="case-summary-heading">What shipped against each</h2>
        </div>
        <ol className="case-summary-needs">
          {summary.needs.map((need) => (
            <li key={need.quote} className="case-summary-row">
              <blockquote>{need.quote}</blockquote>
              <p>{need.shipped}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="case-summary-heading">Results</h2>
        <ul className="case-summary-results">
          {summary.results.map((result) => (
            <li key={result.label}>
              <strong>{result.figure}</strong>
              <span>{result.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="case-summary-learned">
        <h2 className="case-summary-heading">What I learned</h2>
        <p>
          <strong>{summary.learned.lead}</strong> {summary.learned.body}
        </p>
      </section>
    </div>
  )
}

/**
 * The opening card when a project has a summary: everything needed to decide
 * whether to keep going, on one screen. The story on the left, the evidence on
 * the right — what people asked for, what shipped against each, what moved.
 */
export default function CaseSummary({ project, summary }: { project: Project; summary: Summary }) {
  return (
    <>
      <div className="case-deck-text case-summary-text">
        <div>
          <p className="case-deck-label">{project.company}</p>
          {/* The page's h1 carries the same sentence, outside the deck */}
          <p className="case-summary-headline" aria-hidden="true">
            {project.caseStudy.headline ?? project.headline}
          </p>
          <p className="case-summary-meta">{summary.meta}</p>
        </div>

        <div className="case-deck-text-main">
          <h2 className="case-summary-heading">The problem</h2>
          <p className="case-deck-body">{summary.problem}</p>
          <p className="case-summary-brief">{summary.brief}</p>
        </div>
      </div>

      <div className="case-deck-media">
        <SummaryEvidence summary={summary} />
      </div>
    </>
  )
}
