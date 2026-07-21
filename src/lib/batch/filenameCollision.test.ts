import { describe, expect, it } from 'vitest'
import { resolveFilename } from './filenameCollision'

describe('resolveFilename', () => {
  it('returns the desired name unchanged when there is no collision', () => {
    const used = new Set<string>()
    expect(resolveFilename(used, 'photo.png')).toBe('photo.png')
  })

  it('appends -1 on first collision, preserving the extension', () => {
    const used = new Set(['photo.png'])
    expect(resolveFilename(used, 'photo.png')).toBe('photo-1.png')
  })

  it('keeps incrementing until a free name is found', () => {
    const used = new Set(['photo.png', 'photo-1.png', 'photo-2.png'])
    expect(resolveFilename(used, 'photo.png')).toBe('photo-3.png')
  })

  it('handles names with no extension', () => {
    const used = new Set(['photo'])
    expect(resolveFilename(used, 'photo')).toBe('photo-1')
  })

  it('mutates the provided set so subsequent calls see prior results', () => {
    const used = new Set<string>()
    const first = resolveFilename(used, 'photo.png')
    const second = resolveFilename(used, 'photo.png')
    expect(first).toBe('photo.png')
    expect(second).toBe('photo-1.png')
    expect(used.has('photo.png')).toBe(true)
    expect(used.has('photo-1.png')).toBe(true)
  })
})
