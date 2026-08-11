import type { Connector } from '../data/types'
import type { Language } from '../i18n'
import { getUi } from '../i18n'

interface ConnectorTabsProps {
  connectors: Connector[]
  activeConnectorId: Connector['id']
  onChange: (connectorId: Connector['id']) => void
  language: Language
}

export function ConnectorTabs({
  connectors,
  activeConnectorId,
  onChange,
  language,
}: ConnectorTabsProps) {
  const copy = getUi(language)

  return (
    <div className="connector-tabs" role="tablist" aria-label={copy.connectorTabs}>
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
          <small>
            {connector.pinCount} {copy.pins}
          </small>
        </button>
      ))}
    </div>
  )
}
