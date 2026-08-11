export type PinCategory =
  'power' | 'ground' | 'usb2-data' | 'superspeed-data' | 'config' | 'sideband'

export type ConnectorId = 'usb-a-2.0' | 'usb-a-3.0' | 'usb-c'

export interface Pin {
  id: string
  label: string
  category: PinCategory
  voltageRange?: string
  description: string
  position: { x: number; y: number }
}

export interface Connector {
  id: ConnectorId
  name: string
  shortName: string
  description: string
  pinCount: number
  pins: Pin[]
}

export interface RequiredPins {
  connectorId: ConnectorId
  pinIds: string[]
}

export interface UsbFunction {
  id: string
  name: string
  category: string
  description: string
  requiredPins: RequiredPins[]
  notes?: string
}
