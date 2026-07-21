import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { WatermarkControls } from './WatermarkControls'
import { DEFAULT_WATERMARK_SETTINGS } from '../lib/watermark/types'

describe('WatermarkControls', () => {
  it('reports a scale change via onChange', () => {
    const onChange = vi.fn()
    render(<WatermarkControls settings={DEFAULT_WATERMARK_SETTINGS} onChange={onChange} />)

    fireEvent.change(screen.getByLabelText(/watermark size/i), { target: { value: '35' } })

    expect(onChange).toHaveBeenCalledWith({ scalePercent: 35 })
  })

  it('propagates anchor selection from the nested AnchorGrid', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<WatermarkControls settings={DEFAULT_WATERMARK_SETTINGS} onChange={onChange} />)

    await user.click(screen.getByRole('radio', { name: 'Top left' }))

    expect(onChange).toHaveBeenCalledWith({ anchor: 'top-left' })
  })

  it('shows the JPEG quality control when output format is JPEG', () => {
    render(
      <WatermarkControls
        settings={{ ...DEFAULT_WATERMARK_SETTINGS, outputFormat: 'image/jpeg' }}
        onChange={vi.fn()}
      />,
    )
    expect(screen.getByLabelText(/jpeg quality/i)).toBeInTheDocument()
  })

  it('hides the JPEG quality control when output format is a fixed non-JPEG format', () => {
    render(
      <WatermarkControls
        settings={{ ...DEFAULT_WATERMARK_SETTINGS, outputFormat: 'image/png' }}
        onChange={vi.fn()}
      />,
    )
    expect(screen.queryByLabelText(/jpeg quality/i)).not.toBeInTheDocument()
  })

  it('changes the output format via the select', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<WatermarkControls settings={DEFAULT_WATERMARK_SETTINGS} onChange={onChange} />)

    await user.selectOptions(screen.getByLabelText(/output format/i), 'image/webp')

    expect(onChange).toHaveBeenCalledWith({ outputFormat: 'image/webp' })
  })
})
