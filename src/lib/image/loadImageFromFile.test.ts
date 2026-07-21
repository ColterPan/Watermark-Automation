import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ImageDecodeError,
  UnsupportedImageError,
  isSupportedImageType,
  loadImageFromFile,
} from './loadImageFromFile'

function makeFile(name: string, type: string): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type })
}

describe('isSupportedImageType', () => {
  it('accepts jpeg, png and webp', () => {
    expect(isSupportedImageType('image/jpeg')).toBe(true)
    expect(isSupportedImageType('image/png')).toBe(true)
    expect(isSupportedImageType('image/webp')).toBe(true)
  })

  it('rejects everything else, including HEIC and empty types', () => {
    expect(isSupportedImageType('image/heic')).toBe(false)
    expect(isSupportedImageType('')).toBe(false)
  })
})

describe('loadImageFromFile', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('throws UnsupportedImageError for an unsupported type without attempting to decode', async () => {
    const decodeSpy = vi.fn()
    vi.stubGlobal('createImageBitmap', decodeSpy)

    const file = makeFile('photo.heic', 'image/heic')
    await expect(loadImageFromFile(file)).rejects.toBeInstanceOf(UnsupportedImageError)
    expect(decodeSpy).not.toHaveBeenCalled()
  })

  it('decodes supported files with EXIF-aware orientation', async () => {
    const fakeBitmap = { width: 10, height: 10, close: vi.fn() } as unknown as ImageBitmap
    const decodeSpy = vi.fn().mockResolvedValue(fakeBitmap)
    vi.stubGlobal('createImageBitmap', decodeSpy)

    const file = makeFile('photo.jpg', 'image/jpeg')
    const result = await loadImageFromFile(file)

    expect(result).toBe(fakeBitmap)
    expect(decodeSpy).toHaveBeenCalledWith(file, { imageOrientation: 'from-image' })
  })

  it('wraps decode failures in an ImageDecodeError', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('corrupt data')))

    const file = makeFile('photo.png', 'image/png')
    await expect(loadImageFromFile(file)).rejects.toBeInstanceOf(ImageDecodeError)
  })
})
