import { useState } from 'react'
import { BatchQueue } from './components/BatchQueue'
import { DownloadAllButton } from './components/DownloadAllButton'
import { LogoUploader } from './components/LogoUploader'
import { PhotoBatchUploader } from './components/PhotoBatchUploader'
import { PreviewCanvas } from './components/PreviewCanvas'
import { ResultsGallery } from './components/ResultsGallery'
import { WatermarkControls } from './components/WatermarkControls'
import { useBatchProcessing } from './hooks/useBatchProcessing'
import { useWatermarkSettings } from './hooks/useWatermarkSettings'
import { loadImageFromFile } from './lib/image/loadImageFromFile'

function App() {
  const [logo, setLogo] = useState<File | null>(null)
  const [photos, setPhotos] = useState<File[]>([])
  const [processError, setProcessError] = useState<string | null>(null)

  const { settings, updateSettings } = useWatermarkSettings()
  const { status, total, completed, items, run, reset } = useBatchProcessing()

  const handleLogoChange = (file: File | null) => {
    setLogo(file)
    reset()
  }

  const handlePhotosChange = (files: File[]) => {
    setPhotos(files)
    reset()
  }

  const handleProcess = async () => {
    if (!logo || photos.length === 0) return
    setProcessError(null)
    let logoBitmap: ImageBitmap | undefined
    try {
      logoBitmap = await loadImageFromFile(logo)
      await run(photos, logoBitmap, settings)
    } catch (err) {
      setProcessError(err instanceof Error ? err.message : 'Failed to decode the logo image')
    } finally {
      logoBitmap?.close()
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Watermark Automation</h1>
        <p>
          Upload your logo and product photos, batch-watermark them, and download the results — no
          server, no sign-up.
        </p>
        <span className="privacy-note">
          Runs entirely in your browser. Photos are never uploaded anywhere.
        </span>
      </header>

      <div className="app-grid">
        <div>
          <LogoUploader logo={logo} onChange={handleLogoChange} />
          <PhotoBatchUploader photos={photos} onChange={handlePhotosChange} />
          <WatermarkControls settings={settings} onChange={updateSettings} />
        </div>

        <div>
          <PreviewCanvas photo={photos[0] ?? null} logo={logo} settings={settings} />
          <BatchQueue
            photos={photos}
            items={items}
            status={status}
            total={total}
            completed={completed}
            canProcess={Boolean(logo) && photos.length > 0}
            onProcess={handleProcess}
          />
          {processError && <p className="error-text">{processError}</p>}
          <ResultsGallery items={items} />
          <DownloadAllButton items={items} />
        </div>
      </div>
    </div>
  )
}

export default App
