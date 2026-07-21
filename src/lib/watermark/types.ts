export type Anchor =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'middle-left'
  | 'middle-center'
  | 'middle-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

export const ANCHORS: readonly Anchor[] = [
  'top-left',
  'top-center',
  'top-right',
  'middle-left',
  'middle-center',
  'middle-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
]

/** 'auto' preserves the source photo's format (falling back to PNG for anything not safely re-encodable). */
export type OutputFormat = 'auto' | 'image/png' | 'image/jpeg' | 'image/webp'

export interface WatermarkSettings {
  anchor: Anchor
  /** Distance in pixels from the chosen edge(s) of the photo. */
  paddingPx: number
  /** Watermark width as a percentage of the photo's shorter dimension (1-100). */
  scalePercent: number
  /** Watermark opacity as a percentage (0-100). */
  opacityPercent: number
  outputFormat: OutputFormat
  /** JPEG re-encode quality (0-1), only used when the output format is JPEG. */
  jpegQuality: number
}

export const DEFAULT_WATERMARK_SETTINGS: WatermarkSettings = {
  anchor: 'bottom-right',
  paddingPx: 24,
  scalePercent: 20,
  opacityPercent: 80,
  outputFormat: 'auto',
  jpegQuality: 0.92,
}
