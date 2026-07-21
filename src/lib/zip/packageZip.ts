import JSZip from 'jszip'

export interface ZipEntry {
  name: string
  blob: Blob
}

/**
 * Bundles watermarked images into a single downloadable zip blob. Thin wrapper
 * around JSZip so the rest of the app doesn't depend on its API directly.
 */
export async function buildZip(
  entries: ZipEntry[],
  onProgress?: (percent: number) => void,
): Promise<Blob> {
  const zip = new JSZip()
  for (const entry of entries) {
    zip.file(entry.name, entry.blob)
  }
  return zip.generateAsync({ type: 'blob' }, (metadata) => {
    onProgress?.(metadata.percent)
  })
}
