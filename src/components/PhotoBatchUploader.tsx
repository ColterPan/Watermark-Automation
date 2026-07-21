import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { isSupportedImageType } from '../lib/image/loadImageFromFile'

export interface PhotoBatchUploaderProps {
  photos: File[]
  onChange: (photos: File[]) => void
}

function isSameFile(a: File, b: File): boolean {
  return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
}

export function PhotoBatchUploader({ photos, onChange }: PhotoBatchUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [rejected, setRejected] = useState<string[]>([])

  const acceptFiles = (fileList: FileList | null) => {
    if (!fileList) return
    const incoming = Array.from(fileList)
    const supported = incoming.filter((file) => isSupportedImageType(file.type))
    const unsupported = incoming.filter((file) => !isSupportedImageType(file.type))

    const merged = [...photos]
    for (const file of supported) {
      if (!merged.some((existing) => isSameFile(existing, file))) {
        merged.push(file)
      }
    }

    setRejected(unsupported.map((file) => file.name))
    onChange(merged)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    acceptFiles(event.target.files)
    event.target.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    acceptFiles(event.dataTransfer.files)
  }

  const removeAt = (index: number) => {
    onChange(photos.filter((_, i) => i !== index))
  }

  return (
    <div className="panel">
      <h2>Product photos</h2>
      <p className="panel-hint">
        Upload as many product photos as you want watermarked in this batch.
      </p>
      <div
        className={`dropzone${isDragging ? ' is-dragging' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Upload product photos"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          aria-label="Product photo files"
          onChange={handleChange}
        />
        <span className="dropzone-label">Click or drop product photos here</span>
      </div>

      {rejected.length > 0 && (
        <p className="error-text">
          Skipped unsupported file{rejected.length > 1 ? 's' : ''}: {rejected.join(', ')}. Use PNG,
          JPEG or WebP (convert HEIC/HEIF first).
        </p>
      )}

      {photos.length > 0 && (
        <>
          <div className="toolbar queued-toolbar">
            <span>
              {photos.length} photo{photos.length > 1 ? 's' : ''} queued
            </span>
            <button type="button" className="button secondary" onClick={() => onChange([])}>
              Clear all
            </button>
          </div>
          <ul className="batch-list">
            {photos.map((file, index) => (
              <li key={`${file.name}-${file.lastModified}-${index}`} className="batch-item">
                <span className="batch-item-name">{file.name}</span>
                <button type="button" className="button secondary" onClick={() => removeAt(index)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
