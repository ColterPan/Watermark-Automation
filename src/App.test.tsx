import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'

beforeEach(() => {
  vi.stubGlobal('URL', {
    ...URL,
    createObjectURL: vi.fn(() => 'blob:fake'),
    revokeObjectURL: vi.fn(),
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  window.localStorage.clear()
})

function makeFile(name: string, type: string): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type })
}

describe('App', () => {
  it('keeps the batch disabled until a logo and at least one photo are uploaded', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: /process all/i })).toBeDisabled()
  })

  it('runs the full flow: upload logo + photos, process the batch, see results and a zip download', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.upload(screen.getByLabelText('Logo file'), makeFile('logo.png', 'image/png'))
    await user.upload(screen.getByLabelText('Product photo files'), [
      makeFile('product-1.jpg', 'image/jpeg'),
      makeFile('product-2.png', 'image/png'),
    ])

    const processButton = screen.getByRole('button', { name: /process all/i })
    expect(processButton).toBeEnabled()
    await user.click(processButton)

    expect(
      await screen.findByRole('button', { name: /download all \(2\) as zip/i }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Done')).toHaveLength(2)
  })

  it('resets prior batch results when the photo selection changes', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.upload(screen.getByLabelText('Logo file'), makeFile('logo.png', 'image/png'))
    await user.upload(
      screen.getByLabelText('Product photo files'),
      makeFile('product.jpg', 'image/jpeg'),
    )
    await user.click(screen.getByRole('button', { name: /process all/i }))
    expect(await screen.findByText('Done')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Remove' }))

    expect(screen.queryByText('Done')).not.toBeInTheDocument()
  })
})
