import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { BatchQueue } from './BatchQueue'

function makeFile(name: string): File {
  return new File(['x'], name, { type: 'image/jpeg' })
}

describe('BatchQueue', () => {
  it('disables Process all when canProcess is false', () => {
    render(
      <BatchQueue
        photos={[]}
        items={[]}
        status="idle"
        total={0}
        completed={0}
        canProcess={false}
        onProcess={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: /process all/i })).toBeDisabled()
  })

  it('calls onProcess when clicked and enabled', async () => {
    const user = userEvent.setup()
    const onProcess = vi.fn()
    render(
      <BatchQueue
        photos={[makeFile('a.jpg')]}
        items={[]}
        status="idle"
        total={0}
        completed={0}
        canProcess={true}
        onProcess={onProcess}
      />,
    )

    await user.click(screen.getByRole('button', { name: /process all/i }))
    expect(onProcess).toHaveBeenCalled()
  })

  it('shows a progress bar while processing', () => {
    render(
      <BatchQueue
        photos={[makeFile('a.jpg'), makeFile('b.jpg')]}
        items={[{ fileName: 'a.jpg', status: 'done' }]}
        status="processing"
        total={2}
        completed={1}
        canProcess={true}
        onProcess={vi.fn()}
      />,
    )
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
  })

  it('shows per-item status badges, defaulting to Queued for items not yet started', () => {
    render(
      <BatchQueue
        photos={[makeFile('a.jpg'), makeFile('b.jpg')]}
        items={[{ fileName: 'a.jpg', status: 'error', errorMessage: 'boom' }]}
        status="processing"
        total={2}
        completed={1}
        canProcess={true}
        onProcess={vi.fn()}
      />,
    )
    expect(screen.getByText('Error')).toBeInTheDocument()
    expect(screen.getByText('Queued')).toBeInTheDocument()
  })
})
