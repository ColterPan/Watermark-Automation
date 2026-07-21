import type { BatchItemResult, BatchItemStatus } from '../lib/batch/batchProcessor'
import type { BatchStatus } from '../hooks/useBatchProcessing'

export interface BatchQueueProps {
  photos: File[]
  items: BatchItemResult[]
  status: BatchStatus
  total: number
  completed: number
  canProcess: boolean
  onProcess: () => void
}

type UiStatus = BatchItemStatus | 'queued'

const STATUS_LABEL: Record<UiStatus, string> = {
  queued: 'Queued',
  processing: 'Processing',
  done: 'Done',
  error: 'Error',
}

export function BatchQueue({
  photos,
  items,
  status,
  total,
  completed,
  canProcess,
  onProcess,
}: BatchQueueProps) {
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className="panel">
      <h2>Batch</h2>
      <p className="panel-hint">Process every queued photo with the current watermark settings.</p>

      <button
        type="button"
        className="button"
        onClick={onProcess}
        disabled={!canProcess || status === 'processing'}
      >
        {status === 'processing' ? 'Processing…' : 'Process all'}
      </button>

      {status === 'processing' && (
        <div
          className="progress-bar"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Batch progress"
        >
          <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }} />
        </div>
      )}

      {photos.length > 0 && (
        <ul className="batch-list">
          {photos.map((file, index) => {
            const itemStatus: UiStatus = items[index]?.status ?? 'queued'
            return (
              <li key={`${file.name}-${index}`} className="batch-item">
                <span className="batch-item-name">{file.name}</span>
                <span className={`status-badge ${itemStatus}`}>{STATUS_LABEL[itemStatus]}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
