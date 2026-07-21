import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PhotoBatchUploader } from './PhotoBatchUploader'

describe('PhotoBatchUploader', () => {
  it('adds newly uploaded supported files to the batch', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<PhotoBatchUploader photos={[]} onChange={onChange} />)

    const files = [
      new File(['a'], 'a.jpg', { type: 'image/jpeg' }),
      new File(['b'], 'b.png', { type: 'image/png' }),
    ]
    await user.upload(screen.getByLabelText('Product photo files'), files)

    expect(onChange).toHaveBeenCalledWith(files)
  })

  it('skips unsupported files and reports them without dropping supported ones', () => {
    // fireEvent (not user.upload) bypasses user-event's simulation of the native
    // `accept` file-picker filter, exercising the app-level validation that also
    // has to catch files arriving via drag-and-drop (which `accept` never filters).
    const onChange = vi.fn()
    render(<PhotoBatchUploader photos={[]} onChange={onChange} />)

    const files = [
      new File(['a'], 'a.jpg', { type: 'image/jpeg' }),
      new File(['b'], 'b.heic', { type: 'image/heic' }),
    ]
    fireEvent.change(screen.getByLabelText('Product photo files'), { target: { files } })

    expect(onChange).toHaveBeenCalledWith([files[0]])
    expect(screen.getByText(/skipped unsupported file/i)).toBeInTheDocument()
    expect(screen.getByText(/b\.heic/)).toBeInTheDocument()
  })

  it('does not add a duplicate of a file already in the batch', async () => {
    const user = userEvent.setup()
    const existing = new File(['a'], 'a.jpg', { type: 'image/jpeg' })
    const onChange = vi.fn()
    render(<PhotoBatchUploader photos={[existing]} onChange={onChange} />)

    await user.upload(screen.getByLabelText('Product photo files'), existing)

    expect(onChange).toHaveBeenCalledWith([existing])
  })

  it('removes a single photo from the batch', async () => {
    const user = userEvent.setup()
    const files = [
      new File(['a'], 'a.jpg', { type: 'image/jpeg' }),
      new File(['b'], 'b.jpg', { type: 'image/jpeg' }),
    ]
    const onChange = vi.fn()
    render(<PhotoBatchUploader photos={files} onChange={onChange} />)

    await user.click(screen.getAllByRole('button', { name: 'Remove' })[0])

    expect(onChange).toHaveBeenCalledWith([files[1]])
  })

  it('clears the whole batch', async () => {
    const user = userEvent.setup()
    const files = [new File(['a'], 'a.jpg', { type: 'image/jpeg' })]
    const onChange = vi.fn()
    render(<PhotoBatchUploader photos={files} onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: 'Clear all' }))

    expect(onChange).toHaveBeenCalledWith([])
  })
})
