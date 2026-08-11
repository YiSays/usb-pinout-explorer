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

export const usbA3: Connector = {
  id: 'usb-a-3.0',
  name: 'USB Type-A 3.0 / USB 3.1 Gen 1',
  shortName: 'USB-A 3.x',
  description: '九针 USB-A 高速接口，在四个基础引脚外增加 SuperSpeed 差分通道。',
  pinCount: 9,
  pins: [
    pin('1', 'VBUS', 'power', '总线电源正极，为设备提供标准 USB 供电。', 190, 145, '5V 标准值'),
    pin('2', 'D−', 'usb2-data', 'USB 2.0 差分数据负线。', 260, 145),
    pin('3', 'D+', 'usb2-data', 'USB 2.0 差分数据正线。', 330, 145),
    pin('4', 'GND', 'ground', 'USB 2.0 电源和信号参考地。', 400, 145),
    pin('5', 'SSRX−', 'superspeed-data', 'SuperSpeed 接收差分对负线。', 470, 145),
    pin('6', 'SSRX+', 'superspeed-data', 'SuperSpeed 接收差分对正线。', 540, 145),
    pin(
      '7',
      'GND_DRAIN',
      'ground',
      'SuperSpeed 屏蔽 / 排流参考地，帮助控制高速信号回流。',
      610,
      145,
    ),
    pin('8', 'SSTX−', 'superspeed-data', 'SuperSpeed 发送差分对负线。', 680, 145),
    pin('9', 'SSTX+', 'superspeed-data', 'SuperSpeed 发送差分对正线。', 750, 145),
  ],
}
