import type { CaseStudy } from '../data'

/** A project's impact figures, side by side above `lg` and stacked below. */
export default function ImpactStats({ impact }: { impact: CaseStudy['impact'] }) {
  return (
    <div className="case-stats" style={{ ['--stat-count' as string]: String(impact.length) }}>
      {impact.map((stat) => (
        <div key={stat.title} className="case-stat">
          <span className="case-figure">{stat.figure}</span>
          <h3 className="case-stat-title">{stat.title}</h3>
          <p style={{ margin: 0, fontSize: 15, color: 'var(--color-muted)', lineHeight: 1.5 }}>
            {stat.body}
          </p>
        </div>
      ))}
    </div>
  )
}
