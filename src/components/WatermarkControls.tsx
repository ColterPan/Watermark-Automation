import type { OutputFormat, WatermarkSettings } from '../lib/watermark/types'
import { AnchorGrid } from './AnchorGrid'

export interface WatermarkControlsProps {
  settings: WatermarkSettings
  onChange: (partial: Partial<WatermarkSettings>) => void
}

const OUTPUT_FORMAT_OPTIONS: { value: OutputFormat; label: string }[] = [
  { value: 'auto', label: 'Match source photo' },
  { value: 'image/png', label: 'PNG' },
  { value: 'image/jpeg', label: 'JPEG' },
  { value: 'image/webp', label: 'WebP' },
]

export function WatermarkControls({ settings, onChange }: WatermarkControlsProps) {
  const jpegQualityRelevant =
    settings.outputFormat === 'image/jpeg' || settings.outputFormat === 'auto'

  return (
    <div className="panel">
      <h2>Watermark settings</h2>
      <AnchorGrid value={settings.anchor} onChange={(anchor) => onChange({ anchor })} />

      <div className="field">
        <label htmlFor="padding">
          <span>Padding from edge</span>
          <span>{settings.paddingPx}px</span>
        </label>
        <input
          id="padding"
          type="range"
          min={0}
          max={200}
          value={settings.paddingPx}
          onChange={(event) => onChange({ paddingPx: Number(event.target.value) })}
        />
      </div>

      <div className="field">
        <label htmlFor="scale">
          <span>Watermark size</span>
          <span>{settings.scalePercent}%</span>
        </label>
        <input
          id="scale"
          type="range"
          min={1}
          max={100}
          value={settings.scalePercent}
          onChange={(event) => onChange({ scalePercent: Number(event.target.value) })}
        />
      </div>

      <div className="field">
        <label htmlFor="opacity">
          <span>Opacity</span>
          <span>{settings.opacityPercent}%</span>
        </label>
        <input
          id="opacity"
          type="range"
          min={0}
          max={100}
          value={settings.opacityPercent}
          onChange={(event) => onChange({ opacityPercent: Number(event.target.value) })}
        />
      </div>

      <div className="field">
        <label htmlFor="output-format">
          <span>Output format</span>
        </label>
        <select
          id="output-format"
          value={settings.outputFormat}
          onChange={(event) => onChange({ outputFormat: event.target.value as OutputFormat })}
        >
          {OUTPUT_FORMAT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {jpegQualityRelevant && (
        <div className="field">
          <label htmlFor="jpeg-quality">
            <span>JPEG quality (applies only when output is JPEG)</span>
            <span>{Math.round(settings.jpegQuality * 100)}%</span>
          </label>
          <input
            id="jpeg-quality"
            type="range"
            min={50}
            max={100}
            value={Math.round(settings.jpegQuality * 100)}
            onChange={(event) => onChange({ jpegQuality: Number(event.target.value) / 100 })}
          />
        </div>
      )}
    </div>
  )
}
