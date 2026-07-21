import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DownloadAllButton } from './DownloadAllButton'
import type { BatchItemResult } from '../lib/batch/batchProcessor'

beforeEach(() => {
  vi.stubGlobal('URL', {
    ...URL,
    createObjectURL: vi.fn(() => 'blob:fake'),
    revokeObjectURL: vi.fn(),
  })
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const doneItem: BatchItemResult = {
  fileName: 'a.jpg',
  status: 'done',
  outputFileName: 'a-watermarked.jpg',
  blob: new Blob(['x'], { type: 'image/jpeg' }),
}

describe('DownloadAllButton', () => {
  it('renders nothing when there are no completed items', () => {
    const { container } = render(
      <DownloadAllButton items={[{ fileName: 'a.jpg', status: 'error' }]} />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('shows a count of completed items and triggers a zip download on click', async () => {
    const user = userEvent.setup()
    render(<DownloadAllButton items={[doneItem]} />)

    const button = screen.getByRole('button', { name: /download all \(1\) as zip/i })
    await user.click(button)

    expect(await screen.findByRole('button', { name: /download all \(1\) as zip/i })).toBeEnabled()
  })

  it('excludes error items from the completed count', () => {
    render(<DownloadAllButton items={[doneItem, { fileName: 'bad.heic', status: 'error' }]} />)
    expect(screen.getByRole('button', { name: /download all \(1\) as zip/i })).toBeInTheDocument()
  })
})
