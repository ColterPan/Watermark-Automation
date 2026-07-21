import type { Anchor } from './types'

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function clampScalePercent(value: number): number {
  return clamp(value, 1, 100)
}

export function clampOpacityPercent(value: number): number {
  return clamp(value, 0, 100)
}

export interface WatermarkRect {
  x: number
  y: number
  width: number
  height: number
}

export interface ComputeWatermarkRectInput {
  canvasWidth: number
  canvasHeight: number
  logoWidth: number
  logoHeight: number
  anchor: Anchor
  /** Percentage of the canvas's shorter dimension, not the logo's native pixel size. */
  scalePercent: number
  paddingPx: number
}

type VerticalAnchor = 'top' | 'middle' | 'bottom'
type HorizontalAnchor = 'left' | 'center' | 'right'

function parseAnchor(anchor: Anchor): [VerticalAnchor, HorizontalAnchor] {
  const [vertical, horizontal] = anchor.split('-') as [string, string]
  return [vertical as VerticalAnchor, horizontal as HorizontalAnchor]
}

/**
 * Pure geometry: given a photo canvas size and a logo's aspect ratio, computes where
 * to draw the logo. Scale is expressed relative to the photo's shorter side so the
 * watermark looks consistently sized across photos of different resolutions.
 */
export function computeWatermarkRect(input: ComputeWatermarkRectInput): WatermarkRect {
  const { canvasWidth, canvasHeight, logoWidth, logoHeight, anchor, scalePercent, paddingPx } =
    input

  if (canvasWidth <= 0 || canvasHeight <= 0) {
    throw new Error('canvasWidth and canvasHeight must be positive')
  }
  if (logoWidth <= 0 || logoHeight <= 0) {
    throw new Error('logoWidth and logoHeight must be positive')
  }

  const shorterSide = Math.min(canvasWidth, canvasHeight)
  const width = shorterSide * (clampScalePercent(scalePercent) / 100)
  const height = width * (logoHeight / logoWidth)
  const padding = Math.max(0, paddingPx)

  const xByHorizontal: Record<HorizontalAnchor, number> = {
    left: padding,
    center: (canvasWidth - width) / 2,
    right: canvasWidth - width - padding,
  }
  const yByVertical: Record<VerticalAnchor, number> = {
    top: padding,
    middle: (canvasHeight - height) / 2,
    bottom: canvasHeight - height - padding,
  }

  const [vertical, horizontal] = parseAnchor(anchor)

  return {
    x: xByHorizontal[horizontal],
    y: yByVertical[vertical],
    width,
    height,
  }
}
