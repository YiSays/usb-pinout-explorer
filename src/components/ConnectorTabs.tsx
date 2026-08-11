import type { Connector } from '../data/types'

interface ConnectorTabsProps {
  connectors: Connector[]
  activeConnectorId: Connector['id']
  onChange: (connectorId: Connector['id']) => void
}

export function ConnectorTabs({ connectors, activeConnectorId, onChange }: ConnectorTabsProps) {
  return (
    <div className="connector-tabs" role="tablist" aria-label="选择连接器">
      {connectors.map((connector) => (
        <button
          className={`connector-tab ${connector.id === activeConnectorId ? 'is-active' : ''}`}
          key={connector.id}
          type="button"
          role="tab"
          aria-selected={connector.id === activeConnectorId}
          onClick={() => onChange(connector.id)}
        >
          <span>{connector.shortName}</span>
          <small>{connector.pinCount} pins</small>
        </button>
      ))}
    </div>
  )
}
