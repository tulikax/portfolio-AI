import type { CaseTheme } from '../data'

/** A stop on the section scroller: a theme, and where on the page it begins. */
export type Section = { id: string; label: CaseTheme }

/** The page's opening, which always begins the context. */
export const INTRO_ID = 'part-intro'
/** A summary's findings and results. */
export const FINDINGS_ID = 'part-findings'

/** "What I’d test" becomes "part-what-id-test" */
export const partId = (label: string) =>
  `part-${label
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')}`

/** One stop for each theme, at the first part that belongs to it. A part that names none carries on the last. */
export function toSections(parts: { id: string; theme?: CaseTheme }[]): Section[] {
  const sections: Section[] = [{ id: INTRO_ID, label: 'Context' }]
  for (const { id, theme } of parts) {
    if (theme && theme !== sections[sections.length - 1].label) sections.push({ id, label: theme })
  }
  return sections
}
