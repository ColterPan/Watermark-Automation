/**
 * Triggers a browser download for an in-memory blob via a temporary object URL.
 * No server involved — this is the only way a fully client-side app can hand the
 * user a file.
 */
export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
