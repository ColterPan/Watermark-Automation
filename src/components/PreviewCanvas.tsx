import { useEffect, useRef, useState } from 'react'
import { loadImageFromFile } from '../lib/image/loadImageFromFile'
import { renderWatermarkedImage } from '../lib/watermark/renderWatermarkedImage'
import type { WatermarkSettings } from '../lib/watermark/types'
import { useObjectUrl } from '../hooks/useObjectUrl'

export interface PreviewCanvasProps {
  photo: File | null
  logo: File | null
  settings: WatermarkSettings
}

const DEBOUNCE_MS = 150

/**
 * Live preview of the first uploaded photo with the current watermark settings.
 * Reuses the exact same `renderWatermarkedImage` function the batch pipeline uses,
 * so the preview and the final downloaded output can never drift apart. Debounced
 * so dragging a slider doesn't re-render on every intermediate value.
 */
export function PreviewCanvas({ photo, logo, settings }: PreviewCanvasProps) {
  const [blob, setBlob] = useState<Blob | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isRendering, setIsRendering] = useState(false)
  const requestId = useRef(0)
  const previewUrl = useObjectUrl(blob)

  useEffect(() => {
    if (!photo || !logo) {
      setBlob(null)
      setError(null)
      return
    }

    const currentRequest = ++requestId.current
    setIsRendering(true)

    const timeoutId = window.setTimeout(() => {
      void (async () => {
        try {
          const [photoBitmap, logoBitmap] = await Promise.all([
            loadImageFromFile(photo),
            loadImageFromFile(logo),
          ])
          try {
            const result = await renderWatermarkedImage({
              photo: photoBitmap,
              photoMimeType: photo.type,
              logo: logoBitmap,
              settings,
            })
            if (requestId.current === currentRequest) {
              setBlob(result)
              setError(null)
            }
          } finally {
            photoBitmap.close()
            logoBitmap.close()
          }
        } catch (err) {
          if (requestId.current === currentRequest) {
            setError(err instanceof Error ? err.message : 'Failed to render preview')
          }
        } finally {
          if (requestId.current === currentRequest) {
            setIsRendering(false)
          }
        }
      })()
    }, DEBOUNCE_MS)

    return () => window.clearTimeout(timeoutId)
  }, [photo, logo, settings])

  return (
    <div className="panel">
      <h2>Live preview</h2>
      <p className="panel-hint">
        Shows how the first uploaded photo will look with the current settings.
      </p>
      <div className="preview-frame">
        {!photo || !logo ? (
          <p>Upload a logo and at least one product photo to see a preview.</p>
        ) : error ? (
          <p className="error-text">{error}</p>
        ) : previewUrl ? (
          <img src={previewUrl} alt="Watermarked preview" />
        ) : (
          <p>{isRendering ? 'Rendering preview…' : 'Preparing preview…'}</p>
        )}
      </div>
    </div>
  )
}
