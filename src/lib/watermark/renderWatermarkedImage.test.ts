import { describe, expect, it } from 'vitest'
import { renderWatermarkedImage } from './renderWatermarkedImage'
import { DEFAULT_WATERMARK_SETTINGS } from './types'
import { makeBitmap } from '../../../tests/helpers/makeBitmap'

describe('renderWatermarkedImage', () => {
  it('produces a blob using the resolved output mime type', async () => {
    const photo = makeBitmap(800, 600)
    const logo = makeBitmap(200, 100)

    const blob = await renderWatermarkedImage({
      photo,
      photoMimeType: 'image/jpeg',
      logo,
      settings: DEFAULT_WATERMARK_SETTINGS,
    })

    expect(blob).toBeInstanceOf(Blob)
    expect(blob.type).toBe('image/jpeg')
  })

  it('respects an explicit output format override', async () => {
    const photo = makeBitmap(400, 400)
    const logo = makeBitmap(50, 50)

    const blob = await renderWatermarkedImage({
      photo,
      photoMimeType: 'image/jpeg',
      logo,
      settings: { ...DEFAULT_WATERMARK_SETTINGS, outputFormat: 'image/png' },
    })

    expect(blob.type).toBe('image/png')
  })

  it('throws when the photo has no positive dimensions (invalid upstream state)', async () => {
    const photo = makeBitmap(0, 0)
    const logo = makeBitmap(50, 50)

    await expect(
      renderWatermarkedImage({
        photo,
        photoMimeType: 'image/png',
        logo,
        settings: DEFAULT_WATERMARK_SETTINGS,
      }),
    ).rejects.toThrow()
  })
})
