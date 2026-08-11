import { describe, expect, it } from 'vitest'
import { getFunctionsForConnector, getFunctionsForPin, getPinsForFunction } from './lookup'

describe('getFunctionsForPin', () => {
  it('VBUS 引脚应能查到基础供电功能', () => {
    expect(getFunctionsForPin('usb-c', 'A4').map((usbFunction) => usbFunction.id)).toContain(
      'power-5v',
    )
  })

  it('CC1 应能查到 USB PD 协商功能', () => {
    expect(getFunctionsForPin('usb-c', 'A5').map((usbFunction) => usbFunction.id)).toContain(
      'pd-negotiation',
    )
  })

  it('不存在的 pinId 应返回空数组', () => {
    expect(getFunctionsForPin('usb-c', 'not-a-real-pin')).toEqual([])
  })
})

describe('getPinsForFunction', () => {
  it('基础供电功能应返回 VBUS 和 GND 引脚', () => {
    const categories = getPinsForFunction('usb-c', 'power-5v').map((pin) => pin.category)
    expect(categories).toEqual(expect.arrayContaining(['power', 'ground']))
  })

  it('USB-A 2.0 不应返回 USB 3.x 的高速引脚', () => {
    const pins = getPinsForFunction('usb-a-2.0', 'superspeed-data')
    expect(pins).toEqual([])
  })

  it('USB-A 3.x 的 GND_DRAIN 属于高速屏蔽回路而不是 VBUS 电源回路', () => {
    expect(getPinsForFunction('usb-a-3.0', 'power-5v').map((pin) => pin.id)).not.toContain('7')
    expect(getPinsForFunction('usb-a-3.0', 'superspeed-data').map((pin) => pin.id)).toContain('7')
  })

  it('不存在的 functionId 应返回空数组而不是抛错', () => {
    expect(getPinsForFunction('usb-c', 'not-a-real-function')).toEqual([])
  })
})

describe('getFunctionsForConnector', () => {
  it('USB-A 2.0 只显示该接口真正支持的功能', () => {
    const ids = getFunctionsForConnector('usb-a-2.0').map((usbFunction) => usbFunction.id)
    expect(ids).toEqual(expect.arrayContaining(['power-5v', 'usb2-data']))
    expect(ids).not.toContain('pd-negotiation')
  })
})
