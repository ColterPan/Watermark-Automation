import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { isSupportedImageType } from '../lib/image/loadImageFromFile'
import { useObjectUrl } from '../hooks/useObjectUrl'

export interface LogoUploaderProps {
  logo: File | null
  onChange: (file: File | null) => void
}

export function LogoUploader({ logo, onChange }: LogoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const previewUrl = useObjectUrl(logo)

  const acceptFile = (file: File | undefined) => {
    if (!file) return
    if (!isSupportedImageType(file.type)) {
      setError(`"${file.name}" isn't a supported image type. Use PNG, JPEG or WebP.`)
      return
    }
    setError(null)
    onChange(file)
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    acceptFile(event.target.files?.[0])
    event.target.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    acceptFile(event.dataTransfer.files?.[0])
  }

  return (
    <div className="panel">
      <h2>Logo</h2>
      <p className="panel-hint">
        Upload your company logo. A PNG with a transparent background works best.
      </p>
      <div
        className={`dropzone${isDragging ? ' is-dragging' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Upload logo image"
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
          accept="image/png,image/jpeg,image/webp"
          aria-label="Logo file"
          onChange={handleChange}
        />
        <span className="dropzone-label">
          {logo ? 'Click or drop to replace the logo' : 'Click or drop a logo image here'}
        </span>
      </div>
      {error && <p className="error-text">{error}</p>}
      {logo && previewUrl && (
        <div className="thumbnail-row">
          <img className="thumbnail" src={previewUrl} alt="Logo preview" />
          <span>{logo.name}</span>
        </div>
      )}
    </div>
  )
}
