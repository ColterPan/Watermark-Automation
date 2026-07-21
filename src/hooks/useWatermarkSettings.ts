import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_WATERMARK_SETTINGS, type WatermarkSettings } from '../lib/watermark/types'

const STORAGE_KEY = 'watermark-automation:settings'

function loadPersistedSettings(): WatermarkSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_WATERMARK_SETTINGS
    return { ...DEFAULT_WATERMARK_SETTINGS, ...JSON.parse(raw) }
  } catch {
    // Corrupt storage or storage disabled (private browsing) — fall back to defaults.
    return DEFAULT_WATERMARK_SETTINGS
  }
}

/**
 * Watermark settings with a soft localStorage persistence layer, so a returning
 * user keeps their last anchor/scale/opacity/format without any backend.
 */
export function useWatermarkSettings() {
  const [settings, setSettings] = useState<WatermarkSettings>(loadPersistedSettings)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Storage can throw when full or disabled; settings remain usable in-memory.
    }
  }, [settings])

  const updateSettings = useCallback((partial: Partial<WatermarkSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_WATERMARK_SETTINGS)
  }, [])

  return { settings, updateSettings, resetSettings }
}
