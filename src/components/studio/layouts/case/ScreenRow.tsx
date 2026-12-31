import type { CSSProperties } from 'react'
import type { CaseScreen } from '../data'
import LiveWatch from './watch/LiveWatch'

/**
 * A row of product screens, as large as the card allows.
 *
 * Each screen takes its share of the width by its own shape, capped by the
 * height, so phones and watches sit in one row without either being cropped. A phone
 * enlarges on click; a live watch keeps its taps for itself and enlarges from
 * the control beneath it.
 */
export default function ScreenRow({
  screens,
  onOpen,
}: {
  screens: CaseScreen[]
  onOpen: (index: number) => void
}) {
  const totalRatio = screens.reduce((sum, screen) => sum + screen.ratio, 0)

  return (
    <div className="case-screens">
      <ul style={{ ['--total' as string]: totalRatio, ['--gaps' as string]: screens.length - 1 } as CSSProperties}>
        {screens.map((screen, i) => (
          <li key={screen.name} style={{ ['--ratio' as string]: screen.ratio } as CSSProperties}>
            {screen.live ? (
              <LiveWatch start={screen.live} onEnlarge={() => onOpen(i)} />
            ) : (
              <>
                <button
                  type="button"
                  className="case-screen studio-alt-press"
                  onClick={() => onOpen(i)}
                  aria-label={`Enlarge ${screen.name}`}
                >
                  <img src={screen.src} alt={screen.alt} draggable={false} />
                </button>
                <span className="case-screen-name" aria-hidden="true">
                  {screen.name}
                </span>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
