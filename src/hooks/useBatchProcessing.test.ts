import { act, renderHook, waitFor } from '@testing-library/react'
import { makeBitmap } from '../../tests/helpers/makeBitmap'
import { describe, expect, it } from 'vitest'
import { useBatchProcessing } from './useBatchProcessing'
import { DEFAULT_WATERMARK_SETTINGS } from '../lib/watermark/types'

function makeFile(name: string, type: string): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type })
}

describe('useBatchProcessing', () => {
  it('starts idle with no items', () => {
    const { result } = renderHook(() => useBatchProcessing())
    expect(result.current.status).toBe('idle')
    expect(result.current.items).toEqual([])
  })

  it('transitions to processing then done, tracking per-item results', async () => {
    const { result } = renderHook(() => useBatchProcessing())
    const logo = makeBitmap(50, 50)
    const photos = [makeFile('a.jpg', 'image/jpeg'), makeFile('b.png', 'image/png')]

    let runPromise: Promise<void>
    act(() => {
      runPromise = result.current.run(photos, logo, DEFAULT_WATERMARK_SETTINGS)
    })

    await act(async () => {
      await runPromise
    })

    expect(result.current.status).toBe('done')
    expect(result.current.total).toBe(2)
    expect(result.current.completed).toBe(2)
    expect(result.current.items.map((item) => item.status)).toEqual(['done', 'done'])
  })

  it('resets back to idle', async () => {
    const { result } = renderHook(() => useBatchProcessing())
    const logo = makeBitmap(50, 50)

    await act(async () => {
      await result.current.run([makeFile('a.jpg', 'image/jpeg')], logo, DEFAULT_WATERMARK_SETTINGS)
    })

    act(() => {
      result.current.reset()
    })

    expect(result.current.status).toBe('idle')
    expect(result.current.items).toEqual([])
  })

  it('eventually settles even when one item errors', async () => {
    const { result } = renderHook(() => useBatchProcessing())
    const logo = makeBitmap(50, 50)
    const photos = [makeFile('good.jpg', 'image/jpeg'), makeFile('bad.heic', 'image/heic')]

    await act(async () => {
      await result.current.run(photos, logo, DEFAULT_WATERMARK_SETTINGS)
    })

    await waitFor(() => expect(result.current.status).toBe('done'))
    expect(result.current.items.map((item) => item.status)).toEqual(['done', 'error'])
  })
})
