import type { OutputFormat } from '../watermark/types'

const PRESERVABLE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])

const EXTENSION_BY_MIME_TYPE: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
}

/**
 * Resolves the actual mime type to encode to. 'auto' preserves the source photo's
 * format when it's one canvas can safely re-encode, otherwise falls back to PNG
 * (lossless, universally supported, safe default for anything unexpected).
 */
export function selectOutputMimeType(originalMimeType: string, override: OutputFormat): string {
  if (override !== 'auto') {
    return override
  }
  return PRESERVABLE_MIME_TYPES.has(originalMimeType) ? originalMimeType : 'image/png'
}

export function extensionForMimeType(mimeType: string): string {
  return EXTENSION_BY_MIME_TYPE[mimeType] ?? 'png'
}

/**
 * Builds the output filename for a watermarked photo, replacing the original
 * extension with one matching the resolved output mime type.
 */
export function buildOutputFilename(
  originalName: string,
  mimeType: string,
  suffix = '-watermarked',
): string {
  const dotIndex = originalName.lastIndexOf('.')
  const baseName = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName
  return `${baseName}${suffix}.${extensionForMimeType(mimeType)}`
}
