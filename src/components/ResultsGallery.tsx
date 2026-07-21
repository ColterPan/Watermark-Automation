import type { BatchItemResult } from '../lib/batch/batchProcessor'
import { useObjectUrl } from '../hooks/useObjectUrl'

export interface ResultsGalleryProps {
  items: BatchItemResult[]
}

function ResultCard({ item }: { item: BatchItemResult }) {
  const url = useObjectUrl(item.blob)
  if (!item.blob || !url) return null

  const name = item.outputFileName ?? item.fileName
  return (
    <div className="result-card">
      <img src={url} alt={name} />
      <a href={url} download={name}>
        {name}
      </a>
    </div>
  )
}

export function ResultsGallery({ items }: ResultsGalleryProps) {
  const doneItems = items.filter((item) => item.status === 'done')
  if (doneItems.length === 0) return null

  return (
    <div className="panel">
      <h2>Results</h2>
      <div className="results-grid">
        {doneItems.map((item) => (
          <ResultCard key={item.outputFileName ?? item.fileName} item={item} />
        ))}
      </div>
    </div>
  )
}
