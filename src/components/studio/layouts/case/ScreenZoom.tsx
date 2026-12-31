import { useLayoutEffect, useRef } from 'react'
import type { CaseScreen } from '../data'
import LiveWatch from './watch/LiveWatch'

/**
 * One screen at full size with its design notes, in a native `<dialog>`.
 *
 * Rendered outside the deck, so its arrow keys, wheel and swipes never reach
 * the deck's own. `showModal()` supplies the focus trap, and closing returns
 * focus to the screen that was opened.
 */
export default function ScreenZoom({
  screens,
  index,
  onChange,
  onClose,
}: {
  screens: CaseScreen[]
  index: number
  onChange: (index: number) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const screen = screens[index]

  // A layout effect, so it closes while still in the page and focus can return
  useLayoutEffect(() => {
    const el = ref.current
    el?.showModal()
    return () => el?.close()
  }, [])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowLeft' && index > 0) onChange(index - 1)
    else if (e.key === 'ArrowRight' && index < screens.length - 1) onChange(index + 1)
  }

  return (
    <dialog
      ref={ref}
      className="screen-zoom"
      aria-label={screen.name}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onKeyDown={handleKeyDown}
      // The dialog element itself is the backdrop's hit area
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <div className="screen-zoom-panel">
        <div className="screen-zoom-media" data-shape={screen.ratio === 1 ? 'watch' : 'phone'}>
          {screen.live ? (
            <LiveWatch key={screen.live} start={screen.live} tour={screen.tour?.steps.map((step) => step.face)} />
          ) : (
            <img src={screen.src} alt={screen.alt} />
          )}
        </div>

        <div className="screen-zoom-text">
          <div aria-live="polite">
            <h2 className="screen-zoom-title">{screen.name}</h2>
            <ul className="screen-zoom-notes">
              {screen.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>

          <div className="screen-zoom-controls">
            <button
              type="button"
              className="screen-zoom-button studio-alt-press"
              onClick={() => onChange(index - 1)}
              disabled={index === 0}
              aria-label="Previous screen"
            >
              ←
            </button>
            <button
              type="button"
              className="screen-zoom-button studio-alt-press"
              onClick={() => onChange(index + 1)}
              disabled={index === screens.length - 1}
              aria-label="Next screen"
            >
              →
            </button>
            <button type="button" className="screen-zoom-button is-close studio-alt-press" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </dialog>
  )
}
