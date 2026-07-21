import { describe, expect, it } from 'vitest'
import { buildOutputFilename, extensionForMimeType, selectOutputMimeType } from './outputFormat'

describe('selectOutputMimeType', () => {
  it('preserves the original mime type on auto for PNG/JPEG/WebP', () => {
    expect(selectOutputMimeType('image/png', 'auto')).toBe('image/png')
    expect(selectOutputMimeType('image/jpeg', 'auto')).toBe('image/jpeg')
    expect(selectOutputMimeType('image/webp', 'auto')).toBe('image/webp')
  })

  it('falls back to PNG on auto for anything not preservable', () => {
    expect(selectOutputMimeType('image/gif', 'auto')).toBe('image/png')
    expect(selectOutputMimeType('', 'auto')).toBe('image/png')
  })

  it('respects an explicit override regardless of the source type', () => {
    expect(selectOutputMimeType('image/png', 'image/jpeg')).toBe('image/jpeg')
    expect(selectOutputMimeType('image/jpeg', 'image/webp')).toBe('image/webp')
  })
})

describe('extensionForMimeType', () => {
  it('maps known mime types to extensions', () => {
    expect(extensionForMimeType('image/png')).toBe('png')
    expect(extensionForMimeType('image/jpeg')).toBe('jpg')
    expect(extensionForMimeType('image/webp')).toBe('webp')
  })

  it('defaults to png for unknown mime types', () => {
    expect(extensionForMimeType('image/gif')).toBe('png')
  })
})

describe('buildOutputFilename', () => {
  it('replaces the extension and appends the suffix', () => {
    expect(buildOutputFilename('product-01.jpeg', 'image/png')).toBe('product-01-watermarked.png')
  })

  it('handles filenames with no extension', () => {
    expect(buildOutputFilename('product-01', 'image/jpeg')).toBe('product-01-watermarked.jpg')
  })

  it('handles filenames with multiple dots by only stripping the last extension', () => {
    expect(buildOutputFilename('my.product.v2.png', 'image/png')).toBe(
      'my.product.v2-watermarked.png',
    )
  })

  it('supports a custom suffix', () => {
    expect(buildOutputFilename('logo.png', 'image/png', '-wm')).toBe('logo-wm.png')
  })
})
