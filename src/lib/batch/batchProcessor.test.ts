import { describe, expect, it, vi } from 'vitest'
import { makeBitmap } from '../../../tests/helpers/makeBitmap'
import { processBatch } from './batchProcessor'
import { DEFAULT_WATERMARK_SETTINGS } from '../watermark/types'

function makeFile(name: string, type: string): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type })
}

describe('processBatch', () => {
  it('processes every photo and reports done status with an output filename', async () => {
    const logo = makeBitmap(100, 50)
    const photos = [makeFile('a.jpg', 'image/jpeg'), makeFile('b.png', 'image/png')]

    const result = await processBatch(photos, logo, DEFAULT_WATERMARK_SETTINGS)

    expect(result.items).toHaveLength(2)
    expect(result.items.every((item) => item.status === 'done')).toBe(true)
    expect(result.items[0].outputFileName).toBe('a-watermarked.jpg')
    expect(result.items[1].outputFileName).toBe('b-watermarked.png')
    expect(result.items[0].blob).toBeInstanceOf(Blob)
  })

  it('records a per-item error without aborting the rest of the batch', async () => {
    const logo = makeBitmap(100, 50)
    const photos = [
      makeFile('good.jpg', 'image/jpeg'),
      makeFile('bad.heic', 'image/heic'),
      makeFile('also-good.png', 'image/png'),
    ]

    const result = await processBatch(photos, logo, DEFAULT_WATERMARK_SETTINGS)

    expect(result.items.map((item) => item.status)).toEqual(['done', 'error', 'done'])
    expect(result.items[1].errorMessage).toMatch(/unsupported/i)
    expect(result.items[1].blob).toBeUndefined()
  })

  it('dedupes output filenames within the same batch', async () => {
    const logo = makeBitmap(100, 50)
    const photos = [makeFile('IMG_0001.jpg', 'image/jpeg'), makeFile('IMG_0001.jpg', 'image/jpeg')]

    const result = await processBatch(photos, logo, DEFAULT_WATERMARK_SETTINGS)

    const outputNames = result.items.map((item) => item.outputFileName)
    expect(new Set(outputNames).size).toBe(2)
  })

  it('reports progress for each item as processing then a terminal status', async () => {
    const logo = makeBitmap(100, 50)
    const photos = [makeFile('a.jpg', 'image/jpeg')]
    const onProgress = vi.fn()

    await processBatch(photos, logo, DEFAULT_WATERMARK_SETTINGS, onProgress)

    expect(onProgress).toHaveBeenCalledWith(0, 1, expect.objectContaining({ status: 'processing' }))
    expect(onProgress).toHaveBeenCalledWith(0, 1, expect.objectContaining({ status: 'done' }))
  })
})
