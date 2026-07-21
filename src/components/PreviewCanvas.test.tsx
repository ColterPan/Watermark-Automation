import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PreviewCanvas } from './PreviewCanvas'
import { DEFAULT_WATERMARK_SETTINGS } from '../lib/watermark/types'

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

function makeFile(name: string, type: string): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type })
}

describe('PreviewCanvas', () => {
  it('prompts for both a logo and a photo when either is missing', () => {
    render(<PreviewCanvas photo={null} logo={null} settings={DEFAULT_WATERMARK_SETTINGS} />)
    expect(screen.getByText(/upload a logo and at least one product photo/i)).toBeInTheDocument()
  })

  it('renders a preview image once both a photo and logo are provided', async () => {
    const photo = makeFile('product.jpg', 'image/jpeg')
    const logo = makeFile('logo.png', 'image/png')

    render(<PreviewCanvas photo={photo} logo={logo} settings={DEFAULT_WATERMARK_SETTINGS} />)

    expect(await screen.findByAltText('Watermarked preview')).toBeInTheDocument()
  })

  it('shows an error message when the photo cannot be decoded', async () => {
    const photo = makeFile('product.heic', 'image/heic')
    const logo = makeFile('logo.png', 'image/png')

    render(<PreviewCanvas photo={photo} logo={logo} settings={DEFAULT_WATERMARK_SETTINGS} />)

    expect(await screen.findByText(/unsupported image type/i)).toBeInTheDocument()
  })
})
