import type { Connector, ConnectorId, Pin, PinCategory, UsbFunction } from './data/types'

export type Language = 'zh' | 'en'

export const ui = {
  zh: {
    theme: '颜色主题',
    themeLabels: { light: '浅色', dark: '深色', system: '系统' },
    switchToEnglish: '切换到 English',
    switchToChinese: '切换到中文',
    home: 'USB Pinout Explorer 首页',
    reference: 'INTERACTIVE USB REFERENCE',
    heroTitle: '看懂每一个触点',
    heroAccent: '从引脚开始。',
    heroCopy: '一份面向维修、开发与学习的 USB 引脚百科。',
    heroAction: '选一个接口，点开触点，或从功能反查它需要哪些引脚。',
    connectorTabs: '选择连接器',
    workspace: '引脚查询工作区',
    index: 'INDEX',
    pinDetail: 'PIN DETAIL',
    functionDetail: 'FUNCTION DETAIL',
    clear: '清除选择',
    waiting: '等待选择一个引脚',
    waitingCopy: '点击左侧图上的彩色触点，查看编号、信号类别、电气说明，以及它参与的 USB 功能。',
    currentPins: '当前接口涉及引脚',
    involvedFunctions: '参与的功能',
    noFunctions: '当前数据中还没有记录这个引脚参与的功能。',
    referenceRange: '参考电气范围',
    functionToPins: 'FUNCTION → PINS',
    functionPickerTitle: '按功能反查引脚',
    functionPickerCopy: '选择一项能力，在图上高亮它涉及的全部引脚。',
    items: '项',
    fieldNote: 'FIELD NOTE / 001',
    fieldTitle: ['先确认角色，', '再判断电压。'],
    fieldCopy:
      'USB-C 的 VBUS 默认是 5V。更高电压需要经过 CC 上的 USB PD 协商；静态电压读数不能替代协议分析。',
    fieldFooter: '参考工具 · 不能替代规范与安全测量',
    footer: '数据用于学习与初步排查，请以官方规范和实测为准。',
    pinMap: 'PIN MAP',
    contacts: 'CONTACTS',
    diagramHint: '点击圆点查看详情',
    surfaceA: 'A 面',
    surfaceB: 'B 面',
    contactsLabel: '触点',
    diagramFootnote: '图示按 USB-IF 触点编号展示；实际测量请确认接口朝向。',
    pins: 'pins',
  },
  en: {
    theme: 'Color theme',
    themeLabels: { light: 'Light', dark: 'Dark', system: 'System' },
    switchToEnglish: 'Switch to English',
    switchToChinese: '切换到中文',
    home: 'USB Pinout Explorer home',
    reference: 'INTERACTIVE USB REFERENCE',
    heroTitle: 'Make sense of every contact',
    heroAccent: 'Start with the pins.',
    heroCopy: 'An interactive USB pin reference for repair, development, and learning.',
    heroAction: 'Choose a connector, inspect a pin, or find the pins required by a function.',
    connectorTabs: 'Choose connector',
    workspace: 'Pin lookup workspace',
    index: 'INDEX',
    pinDetail: 'PIN DETAIL',
    functionDetail: 'FUNCTION DETAIL',
    clear: 'Clear selection',
    waiting: 'Select a pin to view details',
    waitingCopy:
      'Click a colored pin to see its number, signal category, electrical notes, and related USB functions.',
    currentPins: 'Pins on this connector',
    involvedFunctions: 'Related functions',
    noFunctions: 'No functions are recorded for this pin yet.',
    referenceRange: 'Reference electrical range',
    functionToPins: 'FUNCTION → PINS',
    functionPickerTitle: 'Find pins by function',
    functionPickerCopy: 'Select a capability to highlight every pin it uses in the diagram.',
    items: 'items',
    fieldNote: 'FIELD NOTE / 001',
    fieldTitle: ['Identify the role,', 'then interpret the voltage.'],
    fieldCopy:
      'USB-C VBUS defaults to 5V. Higher voltages require USB PD negotiation over CC; a static voltage reading cannot replace protocol analysis.',
    fieldFooter: 'Reference tool · Not a substitute for specifications or safe measurements',
    footer:
      'For learning and initial troubleshooting; always refer to official specifications and verify with measurements.',
    pinMap: 'PIN MAP',
    contacts: 'CONTACTS',
    diagramHint: 'Click a dot for details',
    surfaceA: 'A-side',
    surfaceB: 'B-side',
    contactsLabel: 'Contacts',
    diagramFootnote:
      'Diagram uses USB-IF contact numbering; confirm connector orientation before measuring.',
    pins: 'pins',
  },
} as const

const connectorCopy: Record<ConnectorId, { name: string; description: string }> = {
  'usb-c': {
    name: 'USB Type-C',
    description:
      'A reversible 24-pin connector carrying power, USB 2.0, high-speed lanes, CC, and SBU signals.',
  },
  'usb-a-2.0': {
    name: 'USB Type-A 2.0',
    description: 'The classic four-pin USB-A connector for basic power and USB 2.0 data transfer.',
  },
  'usb-a-3.0': {
    name: 'USB Type-A 3.0 / USB 3.1 Gen 1',
    description:
      'A nine-pin high-speed USB-A connector that adds SuperSpeed differential lanes to the four basic pins.',
  },
}

const categoryLabels: Record<PinCategory, string> = {
  power: 'Power',
  ground: 'Ground',
  'usb2-data': 'USB 2.0 data',
  'superspeed-data': 'SuperSpeed data',
  config: 'Configuration & negotiation',
  sideband: 'Sideband / Alt Mode',
}

const pinDescriptions: Record<ConnectorId, Record<string, string>> = {
  'usb-a-2.0': {
    '1': 'Bus power positive rail providing standard USB power to the device.',
    '2': 'USB 2.0 differential data negative line, used with D+ for low-, full-, or high-speed data.',
    '3': 'USB 2.0 differential data positive line, paired with D−.',
    '4': 'Power and signal reference ground, also the VBUS return path.',
  },
  'usb-a-3.0': {
    '1': 'Bus power positive rail providing standard USB power to the device.',
    '2': 'USB 2.0 differential data negative line.',
    '3': 'USB 2.0 differential data positive line.',
    '4': 'USB 2.0 power and signal reference ground.',
    '5': 'SuperSpeed receive differential pair negative line.',
    '6': 'SuperSpeed receive differential pair positive line.',
    '7': 'SuperSpeed shield / drain reference ground for controlled high-speed return current.',
    '8': 'SuperSpeed transmit differential pair negative line.',
    '9': 'SuperSpeed transmit differential pair positive line.',
  },
  'usb-c': {
    A1: 'Ground on the A-side; together with the other GND pins, it forms a low-impedance return path.',
    A2: 'High-speed TX1 positive line; its transmit/receive role depends on plug orientation.',
    A3: 'High-speed TX1 negative line, paired with TX1+.',
    A4: 'VBUS on the A-side; multiple VBUS contacts are paralleled to support higher current.',
    A5: 'Configuration channel 1 for orientation, role detection, and USB PD communication.',
    A6: 'USB 2.0 D+; side A and side B D+ contacts are connected inside the connector.',
    A7: 'USB 2.0 D−; side A and side B D− contacts are connected inside the connector.',
    A8: 'Sideband-use (SBU) channel 1, commonly used by DisplayPort Alt Mode or analog audio accessories.',
    A9: 'Second side A VBUS contact.',
    A10: 'High-speed RX2 negative line; its role depends on plug orientation.',
    A11: 'High-speed RX2 positive line, paired with RX2−.',
    A12: 'Second side A power ground contact.',
    B1: 'Ground on the B-side; it maintains the ground return when the plug is reversed.',
    B2: 'High-speed TX2 positive line; its role depends on plug orientation.',
    B3: 'High-speed TX2 negative line, paired with TX2+.',
    B4: 'Side B VBUS contact, paralleled with the other VBUS contacts.',
    B5: 'Configuration channel 2 for role detection and PD communication in the other orientation.',
    B6: 'USB 2.0 D+; the same logic signal works in either orientation.',
    B7: 'USB 2.0 D−; the same logic signal works in either orientation.',
    B8: 'Sideband-use (SBU) channel 2, commonly used by DisplayPort Alt Mode or analog audio accessories.',
    B9: 'Second side B VBUS contact.',
    B10: 'High-speed RX1 negative line; its role depends on plug orientation.',
    B11: 'High-speed RX1 positive line, paired with RX1−.',
    B12: 'Second side B power ground contact.',
  },
}

const functionCopy: Record<
  string,
  { name: string; category: string; description: string; notes?: string }
> = {
  'power-5v': {
    name: 'Basic power',
    category: 'Power',
    description:
      'VBUS and GND establish the basic USB power circuit. Higher Type-C voltages require additional PD negotiation.',
    notes:
      'Measuring VBUS alone does not prove enumeration or support for a fast-charging protocol.',
  },
  'usb2-data': {
    name: 'USB 2.0 data',
    category: 'Data',
    description:
      'USB 2.0 uses the D+ and D− differential pair for low-, full-, and high-speed data.',
  },
  'superspeed-data': {
    name: 'SuperSpeed data',
    category: 'High-speed data',
    description:
      'USB 3.x uses independent transmit and receive differential pairs for full-duplex high-speed transfer.',
    notes:
      'USB-C high-speed lanes depend on plug orientation and lane switching; static pin names do not imply fixed TX/RX roles.',
  },
  'pd-negotiation': {
    name: 'USB PD negotiation',
    category: 'Power negotiation',
    description:
      'CC pins detect roles and cable identity and carry bidirectional USB Power Delivery communication.',
    notes:
      'With a reversible plug, usually one CC channel carries active communication while the other may be used for VCONN.',
  },
  'video-dp-altmode': {
    name: 'DisplayPort Alt Mode',
    category: 'Video / Alt Mode',
    description:
      'DisplayPort Alt Mode repurposes USB-C SuperSpeed lanes and uses SBU for auxiliary signals.',
    notes:
      'Video support depends on the device, cable, orientation switching, and Alt Mode negotiation—not the connector shape alone.',
  },
  'analog-audio-accessory': {
    name: 'Analog audio accessory',
    category: 'Accessory mode',
    description:
      'Some USB-C analog audio accessories repurpose SBU and CC contacts; exact behavior is defined by the accessory mode.',
    notes:
      'Not every USB-C device supports analog audio accessories; check device specifications and measurements.',
  },
}

export function getUi(language: Language) {
  return ui[language]
}

export function getConnectorText(connector: Connector, language: Language) {
  return language === 'en' ? connectorCopy[connector.id] : connector
}

export function getPinText(connectorId: ConnectorId, pin: Pin, language: Language) {
  if (language === 'en') {
    return {
      ...pin,
      description: pinDescriptions[connectorId][pin.id] ?? pin.description,
      voltageRange:
        pin.voltageRange === '5V 默认；PD 协商后可变'
          ? '5V default; variable after PD negotiation'
          : pin.voltageRange === '5V 标准值'
            ? '5V standard'
            : pin.voltageRange === '逻辑配置信号'
              ? 'Logic/configuration signal'
              : pin.voltageRange,
    }
  }
  return pin
}

export function getFunctionText(usbFunction: UsbFunction, language: Language) {
  return language === 'en' ? (functionCopy[usbFunction.id] ?? usbFunction) : usbFunction
}

export function getCategoryLabel(category: PinCategory, language: Language) {
  return language === 'en' ? categoryLabels[category] : undefined
}
