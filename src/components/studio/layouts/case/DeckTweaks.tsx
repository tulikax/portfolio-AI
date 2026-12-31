import { useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import type { DeckTweaks as Tweaks } from './useDeckTweaks'

type Control = { key: keyof Tweaks; label: string; min: number; max: number; step: number; unit: string }

const GROUPS: { title: string; controls: Control[] }[] = [
  {
    title: 'Timing',
    controls: [
      { key: 'enterDuration', label: 'Enter duration', min: 0.1, max: 2, step: 0.05, unit: 's' },
      { key: 'exitDuration', label: 'Exit duration', min: 0.1, max: 2, step: 0.05, unit: 's' },
      { key: 'bounce', label: 'Bounce', min: 0, max: 0.6, step: 0.01, unit: '' },
    ],
  },
  {
    title: 'Incoming card starts at',
    controls: [
      { key: 'enterX', label: 'X', min: -100, max: 100, step: 1, unit: '%' },
      { key: 'enterY', label: 'Y', min: -300, max: 300, step: 2, unit: 'px' },
      { key: 'enterScale', label: 'Scale', min: 0.5, max: 1.3, step: 0.01, unit: '' },
      { key: 'enterOpacity', label: 'Opacity', min: 0, max: 1, step: 0.05, unit: '' },
      { key: 'enterFlip', label: 'Flip', min: -180, max: 180, step: 1, unit: '°' },
      { key: 'enterTilt', label: 'Tilt', min: -30, max: 30, step: 0.5, unit: '°' },
    ],
  },
  {
    title: 'Outgoing card ends at',
    controls: [
      { key: 'exitX', label: 'X', min: -100, max: 100, step: 1, unit: '%' },
      { key: 'exitY', label: 'Y', min: -300, max: 300, step: 2, unit: 'px' },
      { key: 'exitScale', label: 'Scale', min: 0.5, max: 1.3, step: 0.01, unit: '' },
      { key: 'exitOpacity', label: 'Opacity', min: 0, max: 1, step: 0.05, unit: '' },
      { key: 'exitFlip', label: 'Flip', min: -180, max: 180, step: 1, unit: '°' },
      { key: 'exitTilt', label: 'Tilt', min: -30, max: 30, step: 0.5, unit: '°' },
    ],
  },
]

/**
 * A floating panel for tuning the deck's card transition by eye. A design
 * tool rather than part of the page, so the deck only mounts it in development
 * or with `?tweak` in the URL.
 */
export default function DeckTweaks({
  tweaks,
  onChange,
  onReset,
  onPreview,
}: {
  tweaks: Tweaks
  onChange: <K extends keyof Tweaks>(key: K, value: Tweaks[K]) => void
  onReset: () => void
  onPreview: () => void
}) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  function copy() {
    void navigator.clipboard.writeText(JSON.stringify(tweaks, null, 2)).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    })
  }

  return (
    <div className="deck-tweaks">
      {open && (
        <div className="deck-tweaks-panel" role="dialog" aria-label="Card transition settings">
          <div className="deck-tweaks-head">
            <span>Card transition</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close settings">
              <X size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <div className="deck-tweaks-body">
            {GROUPS.map((group) => (
              <fieldset key={group.title}>
                <legend>{group.title}</legend>
                {group.controls.map((control) => (
                  <label key={control.key} className="deck-tweaks-row">
                    <span>{control.label}</span>
                    <input
                      type="range"
                      min={control.min}
                      max={control.max}
                      step={control.step}
                      value={tweaks[control.key]}
                      onChange={(e) => onChange(control.key, Number(e.target.value))}
                    />
                    <output>
                      {tweaks[control.key]}
                      {control.unit}
                    </output>
                  </label>
                ))}
              </fieldset>
            ))}
          </div>

          <div className="deck-tweaks-actions">
            <button type="button" onClick={onPreview}>
              Preview
            </button>
            <button type="button" onClick={onReset}>
              Reset
            </button>
            <button type="button" onClick={copy}>
              {copied ? 'Copied' : 'Copy values'}
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        className="deck-tweaks-toggle studio-alt-press"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Card transition settings"
      >
        <SlidersHorizontal size={17} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  )
}
