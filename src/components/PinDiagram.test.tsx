import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { usbC } from '../data/connectors/usbC'
import { PinDiagram } from './PinDiagram'

describe('PinDiagram', () => {
  it('为每个引脚提供无障碍标签，并在点击后通知父组件', () => {
    const onSelectPin = vi.fn()

    render(
      <PinDiagram
        connector={usbC}
        highlightedPinIds={new Set(['A5'])}
        selectedPinId={null}
        onSelectPin={onSelectPin}
      />,
    )

    const cc1 = screen.getByRole('button', { name: '引脚 A5，CC1' })
    expect(cc1).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(cc1)
    expect(onSelectPin).toHaveBeenCalledWith('A5')
  })

  it('支持用键盘激活引脚', () => {
    const onSelectPin = vi.fn()

    render(
      <PinDiagram
        connector={usbC}
        highlightedPinIds={new Set()}
        selectedPinId={null}
        onSelectPin={onSelectPin}
      />,
    )

    fireEvent.keyDown(screen.getByRole('button', { name: '引脚 B5，CC2' }), { key: 'Enter' })
    expect(onSelectPin).toHaveBeenCalledWith('B5')
  })
})
