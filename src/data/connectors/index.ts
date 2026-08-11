import type { Connector, ConnectorId } from '../types'
import { usbA2 } from './usbA2'
import { usbA3 } from './usbA3'
import { usbC } from './usbC'

export const connectors: Connector[] = [usbA2, usbA3, usbC]

export const getConnector = (connectorId: ConnectorId): Connector | undefined =>
  connectors.find((connector) => connector.id === connectorId)

export { usbA2, usbA3, usbC }
