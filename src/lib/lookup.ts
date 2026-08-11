import { connectors } from '../data/connectors'
import { usbFunctions } from '../data/functions'
import type { ConnectorId, Pin, UsbFunction } from '../data/types'

export function getFunctionsForPin(connectorId: ConnectorId, pinId: string): UsbFunction[] {
  return usbFunctions.filter((usbFunction) =>
    usbFunction.requiredPins.some(
      (required) => required.connectorId === connectorId && required.pinIds.includes(pinId),
    ),
  )
}

export function getPinsForFunction(connectorId: ConnectorId, functionId: string): Pin[] {
  const usbFunction = usbFunctions.find((candidate) => candidate.id === functionId)
  const pinIds =
    usbFunction?.requiredPins.find((required) => required.connectorId === connectorId)?.pinIds ?? []
  const connector = connectors.find((candidate) => candidate.id === connectorId)

  return connector?.pins.filter((pin) => pinIds.includes(pin.id)) ?? []
}

export function getFunctionsForConnector(connectorId: ConnectorId): UsbFunction[] {
  return usbFunctions.filter((usbFunction) =>
    usbFunction.requiredPins.some((required) => required.connectorId === connectorId),
  )
}
