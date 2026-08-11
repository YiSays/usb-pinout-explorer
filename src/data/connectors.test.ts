import { describe, expect, it } from 'vitest'
import { connectors } from './connectors'
import { usbFunctions } from './functions'

describe('连接器数据完整性', () => {
  it('每个 connector 的 pins 数量应与声明的 pinCount 一致', () => {
    connectors.forEach((connector) => {
      expect(connector.pins).toHaveLength(connector.pinCount)
    })
  })

  it('同一 connector 内不应有重复的 pin id', () => {
    connectors.forEach((connector) => {
      const ids = connector.pins.map((pin) => pin.id)
      expect(new Set(ids).size).toBe(ids.length)
    })
  })

  it('每个引脚都有显示信息和有效的 SVG 坐标', () => {
    connectors.forEach((connector) => {
      connector.pins.forEach((pin) => {
        expect(pin.label.length).toBeGreaterThan(0)
        expect(pin.description.length).toBeGreaterThan(0)
        expect(Number.isFinite(pin.position.x)).toBe(true)
        expect(Number.isFinite(pin.position.y)).toBe(true)
      })
    })
  })

  it('function 引用的 pinId 必须真实存在于对应 connector', () => {
    usbFunctions.forEach((usbFunction) => {
      usbFunction.requiredPins.forEach(({ connectorId, pinIds }) => {
        const connector = connectors.find((candidate) => candidate.id === connectorId)
        pinIds.forEach((pinId) => {
          expect(connector?.pins.some((pin) => pin.id === pinId)).toBe(true)
        })
      })
    })
  })
})
