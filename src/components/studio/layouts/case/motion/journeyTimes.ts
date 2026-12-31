/** When each thing happens in the opening, in milliseconds. */
export const AT = {
  menu: 900,
  create: 2000,
  open: 3500,
  overview: 3700,
  run: 7000,
  comps: 7200,
  narrow: 9700,
  set: 11600,
  evidence: 11800,
  back: 15600,
  tab: 16900,
  financials: 17100,
}

export const JOURNEY_LENGTH = 21800
/** The comp sets with their medians in: the frame that says most when nothing moves. */
export const JOURNEY_SETTLED = 11000

/** Marks something as being clicked, for the moment the click lasts. */
export const pressed = (t: number, at: number) => (t >= at && t < at + 200) || undefined

/** Fades something in as it rises into place. */
export const rise = (seen: number) => ({ opacity: seen, transform: `translateY(${(1 - seen) * 1.2}em)` })
