import { clampOpacityPercent, computeWatermarkRect } from './anchorPosition'
import { selectOutputMimeType } from '../image/outputFormat'
import type { WatermarkSettings } from './types'

export interface RenderWatermarkedImageInput {
  photo: ImageBitmap
  /** Original photo mime type, used to resolve 'auto' output format. */
  photoMimeType: string
  logo: ImageBitmap
  settings: WatermarkSettings
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error('Canvas failed to produce an image blob'))
        }
      },
      type,
      quality,
    )
  })
}

/**
 * Thin canvas orchestration layer: draws the photo, composites the logo at the
 * position computed by the pure `computeWatermarkRect` math, and encodes the result.
 * Deliberately kept free of branching logic — real decisions live upstream in
 * computeWatermarkRect / selectOutputMimeType so they can be unit tested directly.
 *
 * Uses a real HTMLCanvasElement (not OffscreenCanvas) so this function's canvas calls
 * are covered by vitest-canvas-mock in tests, not just by the browser E2E smoke test.
 */
export async function renderWatermarkedImage({
  photo,
  photoMimeType,
  logo,
  settings,
}: RenderWatermarkedImageInput): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = photo.width
  canvas.height = photo.height

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Could not acquire a 2D canvas rendering context')
  }

  ctx.drawImage(photo, 0, 0)

  const rect = computeWatermarkRect({
    canvasWidth: photo.width,
    canvasHeight: photo.height,
    logoWidth: logo.width,
    logoHeight: logo.height,
    anchor: settings.anchor,
    scalePercent: settings.scalePercent,
    paddingPx: settings.paddingPx,
  })

  ctx.save()
  ctx.globalAlpha = clampOpacityPercent(settings.opacityPercent) / 100
  ctx.drawImage(logo, rect.x, rect.y, rect.width, rect.height)
  ctx.restore()

  const mimeType = selectOutputMimeType(photoMimeType, settings.outputFormat)
  const quality = mimeType === 'image/jpeg' ? settings.jpegQuality : undefined

  return canvasToBlob(canvas, mimeType, quality)
}
