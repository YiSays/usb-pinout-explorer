import type { Connector, Pin } from '../types'

const pin = (
  id: string,
  label: string,
  category: Pin['category'],
  description: string,
  x: number,
  y: number,
  voltageRange?: string,
): Pin => ({ id, label, category, description, position: { x, y }, voltageRange })

export const usbA2: Connector = {
  id: 'usb-a-2.0',
  name: 'USB Type-A 2.0',
  shortName: 'USB-A 2.0',
  description: '经典四针 USB-A 接口，覆盖基础供电和 USB 2.0 数据传输。',
  pinCount: 4,
  pins: [
    pin('1', 'VBUS', 'power', '总线电源正极，为设备提供标准 USB 供电。', 270, 145, '5V 标准值'),
    pin(
      '2',
      'D−',
      'usb2-data',
      'USB 2.0 差分数据负线，与 D+ 共同传输低速、全速或高速数据。',
      350,
      145,
    ),
    pin('3', 'D+', 'usb2-data', 'USB 2.0 差分数据正线，与 D− 组成一对差分信号。', 430, 145),
    pin('4', 'GND', 'ground', '电源和信号参考地，也是 VBUS 的回流路径。', 510, 145),
  ],
}
