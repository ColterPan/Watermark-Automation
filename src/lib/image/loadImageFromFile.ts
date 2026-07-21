const SUPPORTED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

export class UnsupportedImageError extends Error {
  readonly fileName: string
  readonly mimeType: string

  constructor(fileName: string, mimeType: string) {
    super(
      `Unsupported image type "${mimeType || 'unknown'}" for file "${fileName}". ` +
        'Supported formats: JPEG, PNG, WebP. HEIC/HEIF is not reliably decodable in-browser — convert it first.',
    )
    this.name = 'UnsupportedImageError'
    this.fileName = fileName
    this.mimeType = mimeType
  }
}

export class ImageDecodeError extends Error {
  readonly fileName: string

  constructor(fileName: string, cause: unknown) {
    super(
      `Failed to decode image "${fileName}": ${cause instanceof Error ? cause.message : String(cause)}`,
    )
    this.name = 'ImageDecodeError'
    this.fileName = fileName
  }
}

export function isSupportedImageType(mimeType: string): boolean {
  return SUPPORTED_MIME_TYPES.has(mimeType)
}

/**
 * Decodes a File into an ImageBitmap using EXIF-aware orientation so photos from
 * phones/cameras don't silently end up rotated (which would also throw off watermark
 * placement). Prefer this over `new Image()` everywhere in the app.
 */
export async function loadImageFromFile(file: File): Promise<ImageBitmap> {
  if (!isSupportedImageType(file.type)) {
    throw new UnsupportedImageError(file.name, file.type)
  }

  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch (cause) {
    throw new ImageDecodeError(file.name, cause)
  }
}
