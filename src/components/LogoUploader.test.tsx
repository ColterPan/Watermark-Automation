import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LogoUploader } from './LogoUploader'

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

describe('LogoUploader', () => {
  it('accepts a supported image file and calls onChange', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<LogoUploader logo={null} onChange={onChange} />)

    const file = new File(['x'], 'logo.png', { type: 'image/png' })
    const input = screen.getByLabelText('Logo file')
    await user.upload(input, file)

    expect(onChange).toHaveBeenCalledWith(file)
  })

  it('rejects an unsupported file type with an inline error and does not call onChange', () => {
    // Uses fireEvent (not user.upload) because user-event's upload() faithfully
    // simulates the native OS file-picker `accept` filter and would silently
    // exclude this file before it ever reaches the component. Real drag-and-drop
    // isn't filtered by `accept`, which is exactly the path this validation guards.
    const onChange = vi.fn()
    render(<LogoUploader logo={null} onChange={onChange} />)

    const file = new File(['x'], 'logo.heic', { type: 'image/heic' })
    const input = screen.getByLabelText('Logo file')
    fireEvent.change(input, { target: { files: [file] } })

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByText(/isn't a supported image type/i)).toBeInTheDocument()
  })

  it('shows a preview thumbnail once a logo is set', () => {
    const file = new File(['x'], 'logo.png', { type: 'image/png' })
    render(<LogoUploader logo={file} onChange={vi.fn()} />)

    expect(screen.getByAltText('Logo preview')).toBeInTheDocument()
    expect(screen.getByText('logo.png')).toBeInTheDocument()
  })
})
