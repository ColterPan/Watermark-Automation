import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { AnchorGrid } from './AnchorGrid'

describe('AnchorGrid', () => {
  it('renders nine radio options with the current value checked', () => {
    render(<AnchorGrid value="bottom-right" onChange={vi.fn()} />)
    const options = screen.getAllByRole('radio')
    expect(options).toHaveLength(9)
    expect(screen.getByRole('radio', { name: 'Bottom right' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })

  it('calls onChange when a different position is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<AnchorGrid value="bottom-right" onChange={onChange} />)

    await user.click(screen.getByRole('radio', { name: 'Top left' }))

    expect(onChange).toHaveBeenCalledWith('top-left')
  })

  it('moves selection right with ArrowRight from the currently focused option', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<AnchorGrid value="top-left" onChange={onChange} />)

    screen.getByRole('radio', { name: 'Top left' }).focus()
    await user.keyboard('{ArrowRight}')

    expect(onChange).toHaveBeenCalledWith('top-center')
  })

  it('wraps around with ArrowLeft from the first option', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<AnchorGrid value="top-left" onChange={onChange} />)

    screen.getByRole('radio', { name: 'Top left' }).focus()
    await user.keyboard('{ArrowLeft}')

    expect(onChange).toHaveBeenCalledWith('bottom-right')
  })

  it('moves selection down a row with ArrowDown', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<AnchorGrid value="top-left" onChange={onChange} />)

    screen.getByRole('radio', { name: 'Top left' }).focus()
    await user.keyboard('{ArrowDown}')

    expect(onChange).toHaveBeenCalledWith('middle-left')
  })

  it('only the checked option is tab-reachable (roving tabindex)', () => {
    render(<AnchorGrid value="middle-center" onChange={vi.fn()} />)
    const options = screen.getAllByRole('radio')
    const tabbable = options.filter((el) => el.getAttribute('tabindex') === '0')
    expect(tabbable).toHaveLength(1)
    expect(tabbable[0]).toHaveAccessibleName('Middle center')
  })
})
