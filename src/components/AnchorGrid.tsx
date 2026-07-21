import { useRef, type KeyboardEvent } from 'react'
import { ANCHORS, type Anchor } from '../lib/watermark/types'

export interface AnchorGridProps {
  value: Anchor
  onChange: (anchor: Anchor) => void
}

const LABELS: Record<Anchor, string> = {
  'top-left': 'Top left',
  'top-center': 'Top center',
  'top-right': 'Top right',
  'middle-left': 'Middle left',
  'middle-center': 'Middle center',
  'middle-right': 'Middle right',
  'bottom-left': 'Bottom left',
  'bottom-center': 'Bottom center',
  'bottom-right': 'Bottom right',
}

/**
 * A 3x3 watermark-position picker implemented as a proper ARIA radiogroup with
 * roving-tabindex arrow-key navigation, rather than a bespoke grid of plain divs.
 */
export function AnchorGrid({ value, onChange }: AnchorGridProps) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  const selectIndex = (index: number) => {
    const wrapped = (index + ANCHORS.length) % ANCHORS.length
    onChange(ANCHORS[wrapped])
    buttonRefs.current[wrapped]?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        selectIndex(index + 1)
        break
      case 'ArrowLeft':
        event.preventDefault()
        selectIndex(index - 1)
        break
      case 'ArrowDown':
        event.preventDefault()
        selectIndex(index + 3)
        break
      case 'ArrowUp':
        event.preventDefault()
        selectIndex(index - 3)
        break
    }
  }

  return (
    <div className="anchor-grid" role="radiogroup" aria-label="Watermark position">
      {ANCHORS.map((anchor, index) => (
        <button
          key={anchor}
          ref={(el) => {
            buttonRefs.current[index] = el
          }}
          type="button"
          role="radio"
          aria-checked={anchor === value}
          aria-label={LABELS[anchor]}
          tabIndex={anchor === value ? 0 : -1}
          onClick={() => onChange(anchor)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        />
      ))}
    </div>
  )
}
