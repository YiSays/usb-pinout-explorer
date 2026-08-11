import type { PinCategory } from './types'

export const pinCategoryMeta: Record<
  PinCategory,
  { label: string; color: string; className: string }
> = {
  power: { label: '电源', color: '#f26b5e', className: 'category-power' },
  ground: { label: '接地', color: '#94a3b8', className: 'category-ground' },
  'usb2-data': { label: 'USB 2.0 数据', color: '#42c98b', className: 'category-usb2' },
  'superspeed-data': {
    label: 'SuperSpeed 数据',
    color: '#5ca9ff',
    className: 'category-superspeed',
  },
  config: { label: '配置与协商', color: '#f5b942', className: 'category-config' },
  sideband: { label: '边带 / Alt Mode', color: '#bb86fc', className: 'category-sideband' },
}
