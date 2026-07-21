import { useState } from 'react'
import type { BatchItemResult } from '../lib/batch/batchProcessor'
import { triggerDownload } from '../lib/zip/download'
import { buildZip } from '../lib/zip/packageZip'

export interface DownloadAllButtonProps {
  items: BatchItemResult[]
  zipFilename?: string
}

interface CompletedItem {
  outputFileName: string
  blob: Blob
}

function completedItems(items: BatchItemResult[]): CompletedItem[] {
  return items.flatMap((item) =>
    item.status === 'done' && item.blob && item.outputFileName
      ? [{ outputFileName: item.outputFileName, blob: item.blob }]
      : [],
  )
}

export function DownloadAllButton({
  items,
  zipFilename = 'watermarked-photos.zip',
}: DownloadAllButtonProps) {
  const [isZipping, setIsZipping] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const done = completedItems(items)

  if (done.length === 0) {
    return null
  }

  const handleClick = async () => {
    setError(null)
    setIsZipping(true)
    try {
      const zipBlob = await buildZip(
        done.map((item) => ({ name: item.outputFileName, blob: item.blob })),
      )
      triggerDownload(zipBlob, zipFilename)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build the zip file')
    } finally {
      setIsZipping(false)
    }
  }

  return (
    <div className="toolbar">
      <button type="button" className="button" onClick={handleClick} disabled={isZipping}>
        {isZipping ? 'Zipping…' : `Download all (${done.length}) as ZIP`}
      </button>
      {error && <p className="error-text">{error}</p>}
    </div>
  )
}
