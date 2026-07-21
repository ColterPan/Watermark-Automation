import { describe, expect, it } from 'vitest'
import {
  clamp,
  clampOpacityPercent,
  clampScalePercent,
  computeWatermarkRect,
} from './anchorPosition'

describe('clamp', () => {
  it('leaves in-range values untouched', () => {
    expect(clamp(5, 0, 10)).toBe(5)
  })

  it('clamps below the minimum', () => {
    expect(clamp(-5, 0, 10)).toBe(0)
  })

  it('clamps above the maximum', () => {
    expect(clamp(15, 0, 10)).toBe(10)
  })
})

describe('clampScalePercent / clampOpacityPercent', () => {
  it('clamps scale to [1, 100]', () => {
    expect(clampScalePercent(0)).toBe(1)
    expect(clampScalePercent(150)).toBe(100)
    expect(clampScalePercent(50)).toBe(50)
  })

  it('clamps opacity to [0, 100]', () => {
    expect(clampOpacityPercent(-10)).toBe(0)
    expect(clampOpacityPercent(200)).toBe(100)
  })
})

describe('computeWatermarkRect', () => {
  const baseInput = {
    canvasWidth: 1000,
    canvasHeight: 500,
    logoWidth: 200,
    logoHeight: 100,
    scalePercent: 20,
    paddingPx: 10,
  } as const

  it('scales relative to the shorter side of the photo, not the logo pixel size', () => {
    const rect = computeWatermarkRect({ ...baseInput, anchor: 'top-left' })
    // shorter side is 500 (height); 20% of 500 = 100 width
    expect(rect.width).toBe(100)
    // logo aspect ratio is 100/200 = 0.5 -> height = 50
    expect(rect.height).toBe(50)
  })

  it('positions bottom-right with padding from both edges', () => {
    const rect = computeWatermarkRect({ ...baseInput, anchor: 'bottom-right' })
    expect(rect.x).toBe(1000 - rect.width - 10)
    expect(rect.y).toBe(500 - rect.height - 10)
  })

  it('positions top-left with padding from both edges', () => {
    const rect = computeWatermarkRect({ ...baseInput, anchor: 'top-left' })
    expect(rect.x).toBe(10)
    expect(rect.y).toBe(10)
  })

  it('centers middle-center ignoring padding', () => {
    const rect = computeWatermarkRect({ ...baseInput, anchor: 'middle-center' })
    expect(rect.x).toBe((1000 - rect.width) / 2)
    expect(rect.y).toBe((500 - rect.height) / 2)
  })

  it('treats negative padding as zero', () => {
    const rect = computeWatermarkRect({ ...baseInput, anchor: 'top-left', paddingPx: -50 })
    expect(rect.x).toBe(0)
    expect(rect.y).toBe(0)
  })

  it('produces consistent watermark width across photos of different resolutions for the same scale%', () => {
    const small = computeWatermarkRect({
      ...baseInput,
      canvasWidth: 500,
      canvasHeight: 500,
      anchor: 'top-left',
    })
    const large = computeWatermarkRect({
      ...baseInput,
      canvasWidth: 4000,
      canvasHeight: 4000,
      anchor: 'top-left',
    })
    expect(small.width / 500).toBeCloseTo(large.width / 4000)
  })

  it('throws for non-positive canvas dimensions', () => {
    expect(() =>
      computeWatermarkRect({ ...baseInput, canvasWidth: 0, anchor: 'top-left' }),
    ).toThrow()
    expect(() =>
      computeWatermarkRect({ ...baseInput, canvasHeight: -1, anchor: 'top-left' }),
    ).toThrow()
  })

  it('throws for non-positive logo dimensions', () => {
    expect(() => computeWatermarkRect({ ...baseInput, logoWidth: 0, anchor: 'top-left' })).toThrow()
  })
})
