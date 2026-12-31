import type { ReactNode } from 'react'

export const Logo = () => (
  <svg className="motion-logo" viewBox="0 0 20 22">
    <path d="M0 2l6-2v22l-6-2zM11 2l9-2v22l-9-2z" />
  </svg>
)

export const Spinner = ({ t }: { t: number }) => (
  <i className="motion-spinner" style={{ transform: `rotate(${t * 0.4}deg)` }} />
)

/** The chip that says the agent is busy with something. */
export function Working({ t, children }: { t: number; children: ReactNode }) {
  return (
    <span className="motion-chip" data-agent>
      <Spinner t={t} />
      {children}
    </span>
  )
}

const shimmer = (t: number, i: number) => 0.55 + 0.45 * Math.sin(t / 260 - i * 0.8)

/** Grey shapes standing in for figures the agent hasn't found yet. */
export function Blanks({ t, widths, className }: { t: number; widths: number[]; className: string }) {
  return (
    <span className={className}>
      {widths.map((width, i) => (
        <i key={i} className="motion-blank" style={{ width: `${width}em`, opacity: shimmer(t, i) }} />
      ))}
    </span>
  )
}

/** A match score, drawn as a ring. A dropped listing gets a short amber ring and no figure. */
export function Ring({ score, fill, weak = !score || score < 60 }: { score?: number; fill: number; weak?: boolean }) {
  return (
    <span className="motion-ring" data-weak={weak || undefined}>
      <svg viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15" />
        <circle cx="18" cy="18" r="15" pathLength="100" strokeDasharray={`${(score ?? 24) * fill} 100`} opacity={fill && 1} />
      </svg>
      {score && fill > 0 && Math.round(score * fill)}
    </span>
  )
}
