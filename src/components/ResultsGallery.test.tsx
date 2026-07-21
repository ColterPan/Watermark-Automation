import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ResultsGallery } from './ResultsGallery'
import type { BatchItemResult } from '../lib/batch/batchProcessor'

beforeEach(() => {
  vi.stubGlobal('URL', {
    ...URL,
    createObjectURL: vi.fn(() => 'blob:fake'),
    revokeObjectURL: vi.fn(),
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ResultsGallery', () => {
  it('renders nothing when there are no completed items', () => {
    const items: BatchItemResult[] = [{ fileName: 'a.jpg', status: 'error', errorMessage: 'boom' }]
    const { container } = render(<ResultsGallery items={items} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders a card with a download link for each completed item', () => {
    const items: BatchItemResult[] = [
      {
        fileName: 'a.jpg',
        status: 'done',
        outputFileName: 'a-watermarked.jpg',
        blob: new Blob(['x'], { type: 'image/jpeg' }),
      },
    ]
    render(<ResultsGallery items={items} />)

    const link = screen.getByRole('link', { name: 'a-watermarked.jpg' })
    expect(link).toHaveAttribute('download', 'a-watermarked.jpg')
    expect(screen.getByAltText('a-watermarked.jpg')).toBeInTheDocument()
  })

  it('skips error items in the gallery', () => {
    const items: BatchItemResult[] = [
      { fileName: 'bad.heic', status: 'error', errorMessage: 'unsupported' },
      {
        fileName: 'good.jpg',
        status: 'done',
        outputFileName: 'good-watermarked.jpg',
        blob: new Blob(['x'], { type: 'image/jpeg' }),
      },
    ]
    render(<ResultsGallery items={items} />)
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })
})
