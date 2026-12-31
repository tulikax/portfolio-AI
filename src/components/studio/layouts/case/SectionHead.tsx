import type { CaseSlide } from '../data'

/** The label, title and paragraph that open a section of a scrolling case study. */
export default function SectionHead({ slide }: { slide: CaseSlide }) {
  return (
    <>
      <p className="story-label">{slide.label}</p>
      <h2 className="story-title">{slide.title}</h2>
      {slide.body && <p className="story-body">{slide.body}</p>}
    </>
  )
}
