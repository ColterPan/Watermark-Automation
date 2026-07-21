import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useWatermarkSettings } from './useWatermarkSettings'
import { DEFAULT_WATERMARK_SETTINGS } from '../lib/watermark/types'

describe('useWatermarkSettings', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    window.localStorage.clear()
  })

  it('starts with default settings when nothing is persisted', () => {
    const { result } = renderHook(() => useWatermarkSettings())
    expect(result.current.settings).toEqual(DEFAULT_WATERMARK_SETTINGS)
  })

  it('merges partial updates into the current settings', () => {
    const { result } = renderHook(() => useWatermarkSettings())

    act(() => {
      result.current.updateSettings({ opacityPercent: 50, anchor: 'top-left' })
    })

    expect(result.current.settings.opacityPercent).toBe(50)
    expect(result.current.settings.anchor).toBe('top-left')
    expect(result.current.settings.scalePercent).toBe(DEFAULT_WATERMARK_SETTINGS.scalePercent)
  })

  it('persists updates to localStorage and a new hook instance picks them up', () => {
    const { result, unmount } = renderHook(() => useWatermarkSettings())

    act(() => {
      result.current.updateSettings({ opacityPercent: 33 })
    })
    unmount()

    const { result: second } = renderHook(() => useWatermarkSettings())
    expect(second.current.settings.opacityPercent).toBe(33)
  })

  it('resets to defaults', () => {
    const { result } = renderHook(() => useWatermarkSettings())

    act(() => {
      result.current.updateSettings({ opacityPercent: 10 })
    })
    act(() => {
      result.current.resetSettings()
    })

    expect(result.current.settings).toEqual(DEFAULT_WATERMARK_SETTINGS)
  })

  it('falls back to defaults when persisted data is corrupt', () => {
    window.localStorage.setItem('watermark-automation:settings', '{not valid json')
    const { result } = renderHook(() => useWatermarkSettings())
    expect(result.current.settings).toEqual(DEFAULT_WATERMARK_SETTINGS)
  })
})
