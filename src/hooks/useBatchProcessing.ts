import { useCallback, useReducer } from 'react'
import { processBatch, type BatchItemResult } from '../lib/batch/batchProcessor'
import type { WatermarkSettings } from '../lib/watermark/types'

export type BatchStatus = 'idle' | 'processing' | 'done'

interface BatchState {
  status: BatchStatus
  total: number
  completed: number
  items: BatchItemResult[]
}

type BatchAction =
  | { type: 'reset' }
  | { type: 'start'; total: number }
  | { type: 'item-update'; index: number; result: BatchItemResult }
  | { type: 'finish' }

const initialState: BatchState = { status: 'idle', total: 0, completed: 0, items: [] }

function reducer(state: BatchState, action: BatchAction): BatchState {
  switch (action.type) {
    case 'reset':
      return initialState
    case 'start':
      return { status: 'processing', total: action.total, completed: 0, items: [] }
    case 'item-update': {
      const items = [...state.items]
      items[action.index] = action.result
      const completed =
        action.result.status === 'processing' ? state.completed : state.completed + 1
      return { ...state, items, completed }
    }
    case 'finish':
      return { ...state, status: 'done' }
  }
}

/**
 * React-facing wrapper around the framework-free `processBatch`. Keeps per-item
 * status as a queued -> processing -> done|error state machine via useReducer,
 * driving the BatchQueue/ResultsGallery UI without processBatch itself knowing
 * anything about React.
 */
export function useBatchProcessing() {
  const [state, dispatch] = useReducer(reducer, initialState)

  const run = useCallback(
    async (photos: File[], logo: ImageBitmap, settings: WatermarkSettings) => {
      dispatch({ type: 'start', total: photos.length })
      await processBatch(photos, logo, settings, (index, _total, result) => {
        dispatch({ type: 'item-update', index, result })
      })
      dispatch({ type: 'finish' })
    },
    [],
  )

  const reset = useCallback(() => dispatch({ type: 'reset' }), [])

  return { ...state, run, reset }
}
