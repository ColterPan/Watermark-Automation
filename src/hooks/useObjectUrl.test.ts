import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useObjectUrl } from './useObjectUrl'

describe('useObjectUrl', () => {
  let createObjectURL: ReturnType<typeof vi.fn>
  let revokeObjectURL: ReturnType<typeof vi.fn>

  beforeEach(() => {
    let counter = 0
    createObjectURL = vi.fn(() => `blob:fake-${counter++}`)
    revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns null when there is no blob', () => {
    const { result } = renderHook(() => useObjectUrl(null))
    expect(result.current).toBeNull()
    expect(createObjectURL).not.toHaveBeenCalled()
  })

  it('creates an object URL for a blob and revokes it on unmount', () => {
    const blob = new Blob(['x'])
    const { result, unmount } = renderHook(() => useObjectUrl(blob))

    expect(result.current).toBe('blob:fake-0')
    expect(createObjectURL).toHaveBeenCalledWith(blob)

    unmount()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:fake-0')
  })

  it('revokes the previous URL when the blob changes', () => {
    const blobA = new Blob(['a'])
    const blobB = new Blob(['b'])
    const { result, rerender } = renderHook(({ blob }) => useObjectUrl(blob), {
      initialProps: { blob: blobA as Blob | null },
    })

    expect(result.current).toBe('blob:fake-0')

    rerender({ blob: blobB })
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:fake-0')
    expect(result.current).toBe('blob:fake-1')
  })
})
