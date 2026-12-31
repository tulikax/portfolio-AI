import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SiteFooter, SiteHeader } from '../Chrome'
import { getNextProject, getProject } from '../data'
import { useLayoutSearch } from '../../useStudioLayout'
import CaseDeck from './CaseDeck'

const container: React.CSSProperties = {
  maxWidth: 'var(--container-max)',
  margin: '0 auto',
  paddingInline: 'var(--space-page-x)',
  paddingTop: 12,
}

/**
 * Back to the homepage, carrying which project to return the reader to.
 *
 * The layout param rides along so the reader lands back in the layout they
 * left, rather than whichever one localStorage happens to hold.
 */
function BackLink({ slug }: { slug: string }) {
  const [params] = useSearchParams()
  const layout = params.get('layout')

  return (
    <Link
      to={{ pathname: '/studio', search: layout ? `?layout=${layout}` : '' }}
      state={{ scrollToProject: slug }}
      className="case-bar-link"
    >
      <span aria-hidden="true" className="case-bar-arrow case-bar-arrow--back">
        ←
      </span>
      All work
    </Link>
  )
}

/** Shares the deck's one bar with the back link, so the page has a single header. */
function Wordmark() {
  const layoutSearch = useLayoutSearch()

  return (
    <Link to={`/studio${layoutSearch}`} className="case-bar-wordmark">
      Tulika Singh
    </Link>
  )
}

/**
 * The page's h1, kept out of the deck so it is still there once the intro card
 * has been swiped away. The intro card shows the same headline to sighted
 * readers.
 */
function CaseHeading({ project }: { project: ReturnType<typeof getProject> & object }) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Arriving on the page, the reader should start at the title, not mid-scroll
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    headingRef.current?.focus()
  }, [project.slug])

  return (
    <h1 ref={headingRef} tabIndex={-1} className="studio-alt-sr">
      {project.company}: {project.caseStudy.headline ?? project.headline}
    </h1>
  )
}

function NextProject({ slug }: { slug: string }) {
  const next = getNextProject(slug)
  const layoutSearch = useLayoutSearch()

  return (
    <Link
      to={`/studio/${next.slug}${layoutSearch}`}
      className="case-bar-link"
      aria-label={`Next project: ${next.company}, ${next.shortTitle}`}
    >
      <span aria-hidden="true" className="case-bar-kicker">
        Next project
      </span>
      <span aria-hidden="true" className="case-bar-company">
        {next.company}
      </span>
      <span aria-hidden="true" className="case-bar-arrow case-bar-arrow--next">
        →
      </span>
    </Link>
  )
}

function CaseNotFound() {
  useEffect(() => {
    document.title = 'Case study not found | Tulika Singh'
  }, [])

  return (
    <div className="studio-alt">
      <SiteHeader nav={false} />
      <main style={container}>
        <h1
          style={{
            margin: 'var(--space-section) 0 0',
            fontFamily: 'var(--font-display)',
            fontWeight: 400,
            fontSize: 'clamp(34px, 5vw, 64px)',
            lineHeight: 1.04,
          }}
        >
          That case study doesn&rsquo;t exist.
        </h1>
        <p style={{ color: 'var(--color-muted)', marginTop: 14 }}>
          It may have been renamed or removed.
        </p>
        <Link to="/studio" className="studio-alt-link">
          Back to all work
        </Link>
      </main>
      <SiteFooter />
    </div>
  )
}

/** The case study deck, used by the Pocket stack and Bento layouts. */
export default function CasePage({ slug }: { slug: string }) {
  const project = getProject(slug)

  useEffect(() => {
    if (project) document.title = `${project.company} case study | Tulika Singh`
  }, [project])

  if (!project) return <CaseNotFound />

  return (
    <div className="studio-alt">
      <CaseDeck
        key={project.slug}
        project={project}
        heading={<CaseHeading project={project} />}
        wordmark={<Wordmark />}
        back={<BackLink slug={project.slug} />}
        next={<NextProject slug={slug} />}
      />
    </div>
  )
}
