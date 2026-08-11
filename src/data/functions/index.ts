import type { UsbFunction } from '../types'

export const usbFunctions: UsbFunction[] = [
  {
    id: 'power-5v',
    name: '基础供电',
    category: '供电',
    description: '通过 VBUS 和 GND 建立 USB 的基础电源回路。Type-C 的更高电压需要额外的 PD 协商。',
    requiredPins: [
      { connectorId: 'usb-a-2.0', pinIds: ['1', '4'] },
      { connectorId: 'usb-a-3.0', pinIds: ['1', '4'] },
      { connectorId: 'usb-c', pinIds: ['A1', 'A4', 'A9', 'A12', 'B1', 'B4', 'B9', 'B12'] },
    ],
    notes: '仅凭测到 VBUS 电压不能证明设备已经完成枚举或支持某种快充协议。',
  },
  {
    id: 'usb2-data',
    name: 'USB 2.0 数据',
    category: '数据',
    description: 'USB 2.0 使用 D+ 与 D− 差分对传输低速、全速或高速数据。',
    requiredPins: [
      { connectorId: 'usb-a-2.0', pinIds: ['2', '3'] },
      { connectorId: 'usb-a-3.0', pinIds: ['2', '3'] },
      { connectorId: 'usb-c', pinIds: ['A6', 'A7', 'B6', 'B7'] },
    ],
  },
  {
    id: 'superspeed-data',
    name: 'SuperSpeed 数据',
    category: '高速数据',
    description: 'USB 3.x 使用独立的发送和接收差分对实现全双工高速传输。',
    requiredPins: [
      { connectorId: 'usb-a-3.0', pinIds: ['5', '6', '7', '8', '9'] },
      {
        connectorId: 'usb-c',
        pinIds: ['A2', 'A3', 'A10', 'A11', 'B2', 'B3', 'B10', 'B11'],
      },
    ],
    notes:
      'USB-C 的高速通道需要结合正反插方向和通道切换器理解，静态引脚名不等于固定的 TX/RX 角色。',
  },
  {
    id: 'pd-negotiation',
    name: 'USB PD 协商',
    category: '供电协商',
    description: 'CC 引脚负责角色检测、线缆识别，并承载 USB Power Delivery 的双向通信。',
    requiredPins: [{ connectorId: 'usb-c', pinIds: ['A5', 'B5'] }],
    notes: '正反插时通常只有一个 CC 通道处于有效通信路径；另一个 CC 可能用于 VCONN。',
  },
  {
    id: 'video-dp-altmode',
    name: 'DisplayPort Alt Mode',
    category: '视频 / Alt Mode',
    description:
      'DisplayPort Alt Mode 复用 USB-C 的 SuperSpeed 高速通道，并使用 SBU 传输辅助信号。',
    requiredPins: [
      {
        connectorId: 'usb-c',
        pinIds: ['A2', 'A3', 'A8', 'A10', 'A11', 'B2', 'B3', 'B8', 'B10', 'B11'],
      },
    ],
    notes: '视频能力取决于设备、线缆、方向切换和 Alt Mode 协商，不能仅凭连接器外形判断。',
  },
  {
    id: 'analog-audio-accessory',
    name: '模拟音频附件',
    category: '附件模式',
    description: '部分 USB-C 模拟音频附件会复用 SBU 和 CC 相关触点，具体行为由附件模式定义。',
    requiredPins: [{ connectorId: 'usb-c', pinIds: ['A5', 'B5', 'A8', 'B8'] }],
    notes: '并非所有 USB-C 设备都支持模拟音频附件；请以设备规格和实测为准。',
  },
]
