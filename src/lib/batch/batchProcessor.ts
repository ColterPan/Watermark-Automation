import { loadImageFromFile } from '../image/loadImageFromFile'
import { buildOutputFilename, selectOutputMimeType } from '../image/outputFormat'
import { renderWatermarkedImage } from '../watermark/renderWatermarkedImage'
import type { WatermarkSettings } from '../watermark/types'
import { resolveFilename } from './filenameCollision'

export type BatchItemStatus = 'processing' | 'done' | 'error'

export interface BatchItemResult {
  fileName: string
  status: BatchItemStatus
  outputFileName?: string
  blob?: Blob
  errorMessage?: string
}

export interface BatchResult {
  items: BatchItemResult[]
}

export type BatchProgressListener = (index: number, total: number, result: BatchItemResult) => void

function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

/**
 * Processes a batch of photos against a single logo/settings pair sequentially.
 * Each photo is decoded, composited and encoded, then its decoded bitmap is
 * discarded immediately (never holding every decoded photo in memory at once).
 * A failure on one photo is caught and recorded per-item rather than aborting the
 * whole batch. Yields to the event loop between items so the UI stays responsive.
 */
export async function processBatch(
  photos: File[],
  logo: ImageBitmap,
  settings: WatermarkSettings,
  onProgress?: BatchProgressListener,
): Promise<BatchResult> {
  const usedOutputNames = new Set<string>()
  const items: BatchItemResult[] = []

  for (let index = 0; index < photos.length; index += 1) {
    const file = photos[index]
    onProgress?.(index, photos.length, { fileName: file.name, status: 'processing' })

    let result: BatchItemResult
    let bitmap: ImageBitmap | undefined

    try {
      bitmap = await loadImageFromFile(file)
      const blob = await renderWatermarkedImage({
        photo: bitmap,
        photoMimeType: file.type,
        logo,
        settings,
      })

      const mimeType = selectOutputMimeType(file.type, settings.outputFormat)
      const outputFileName = resolveFilename(
        usedOutputNames,
        buildOutputFilename(file.name, mimeType),
      )

      result = { fileName: file.name, status: 'done', outputFileName, blob }
    } catch (error) {
      result = {
        fileName: file.name,
        status: 'error',
        errorMessage: error instanceof Error ? error.message : String(error),
      }
    } finally {
      bitmap?.close()
    }

    items.push(result)
    onProgress?.(index, photos.length, result)

    await yieldToEventLoop()
  }

  return { items }
}
