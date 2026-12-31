import { ramp } from './clock'

/** Where the pointer rests, in em from the top left, and whether it clicks on arriving. */
export type PointerStop = { at: number; x: number; y: number; click?: boolean }

/** The pointer that shows what is being clicked. Wide layout only. */
export default function Pointer({ t, stops }: { t: number; stops: PointerStop[] }) {
  const next = stops.findIndex((stop) => stop.at > t)
  const to = stops.at(next)!
  const from = next < 1 ? to : stops[next - 1]
  const move = ramp(t, to.at - 850, 750)
  const click = stops.find((stop) => stop.click && t >= stop.at && t < stop.at + 500)
  const ripple = click ? ramp(t, click.at, 500) : 0
  return (
    <span
      className="journey-pointer"
      style={{ transform: `translate(${from.x + (to.x - from.x) * move}em, ${from.y + (to.y - from.y) * move}em)` }}
    >
      {click && <i style={{ transform: `scale(${ripple})`, opacity: 0.5 * (1 - ripple) }} />}
      <svg viewBox="0 0 16 20">
        <path d="M1 1v15l4-3.6L7.6 19l2.8-1.2-2.6-6H14z" />
      </svg>
    </span>
  )
}
