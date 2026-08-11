import type { Connector, Pin } from '../data/types'
import { pinCategoryMeta } from '../data/categories'
import type { Language } from '../i18n'
import { getPinText, getUi } from '../i18n'

interface PinDiagramProps {
  connector: Connector
  highlightedPinIds: Set<string>
  selectedPinId: string | null
  onSelectPin: (pinId: string) => void
  language?: Language
}

function getFrame(connectorId: Connector['id']) {
  if (connectorId === 'usb-a-2.0') {
    return { width: 780, height: 320, bodyX: 210, bodyY: 70, bodyWidth: 360, bodyHeight: 160 }
  }

  if (connectorId === 'usb-a-3.0') {
    return { width: 900, height: 320, bodyX: 120, bodyY: 70, bodyWidth: 700, bodyHeight: 160 }
  }

  return { width: 780, height: 440, bodyX: 70, bodyY: 35, bodyWidth: 650, bodyHeight: 410 }
}

function PinButton({
  pin,
  highlighted,
  selected,
  onSelect,
  language,
  connectorId,
}: {
  pin: Pin
  highlighted: boolean
  selected: boolean
  onSelect: () => void
  language: Language
  connectorId: Connector['id']
}) {
  const meta = pinCategoryMeta[pin.category]
  const isBottomRow = pin.position.y > 240
  const localizedPin = getPinText(connectorId, pin, language)

  return (
    <g
      className={`pin-marker ${highlighted ? 'is-highlighted' : ''} ${selected ? 'is-selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={
        language === 'zh'
          ? `引脚 ${pin.id}，${localizedPin.label}`
          : `Pin ${pin.id}, ${localizedPin.label}`
      }
      aria-pressed={selected || highlighted}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
        }
      }}
    >
      <title>
        {pin.id} · {localizedPin.label}
      </title>
      <circle className="pin-halo" cx={pin.position.x} cy={pin.position.y} r="27" />
      <circle
        className="pin-circle"
        cx={pin.position.x}
        cy={pin.position.y}
        r="18"
        fill={meta.color}
      />
      <text className="pin-id" x={pin.position.x} y={pin.position.y + 4} textAnchor="middle">
        {pin.id}
      </text>
      <text
        className="pin-label"
        x={pin.position.x}
        y={isBottomRow ? pin.position.y + 48 : pin.position.y - 35}
        textAnchor="middle"
      >
        {pin.label}
      </text>
    </g>
  )
}

export function PinDiagram({
  connector,
  highlightedPinIds,
  selectedPinId,
  onSelectPin,
  language = 'zh',
}: PinDiagramProps) {
  const frame = getFrame(connector.id)
  const isUsbC = connector.id === 'usb-c'
  const copy = getUi(language)

  return (
    <div className={`pin-diagram diagram-${connector.id}`}>
      <div className="diagram-caption">
        <span className="eyebrow">
          {copy.pinMap} / {connector.pinCount} {copy.contacts}
        </span>
        <span className="diagram-hint">{copy.diagramHint}</span>
      </div>
      <svg
        aria-label={`${connector.name} ${language === 'zh' ? '引脚图' : 'pin diagram'}`}
        className="diagram-svg"
        role="img"
        viewBox={`0 0 ${frame.width} ${frame.height}`}
      >
        <defs>
          <linearGradient id="connector-shell" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#1d3149" />
            <stop offset="1" stopColor="#0b1728" />
          </linearGradient>
          <filter id="pin-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect
          className="connector-shadow"
          x={frame.bodyX + 7}
          y={frame.bodyY + 10}
          width={frame.bodyWidth}
          height={frame.bodyHeight}
          rx={isUsbC ? 90 : 22}
        />
        <rect
          className="connector-shell"
          x={frame.bodyX}
          y={frame.bodyY}
          width={frame.bodyWidth}
          height={frame.bodyHeight}
          rx={isUsbC ? 90 : 22}
          fill="url(#connector-shell)"
        />
        {isUsbC ? (
          <>
            <path className="connector-inner" d="M 120 135 H 670 M 120 345 H 670" />
            <text className="row-label" x="90" y="140" textAnchor="end">
              {copy.surfaceA}
            </text>
            <text className="row-label" x="90" y="350" textAnchor="end">
              {copy.surfaceB}
            </text>
          </>
        ) : (
          <>
            <path
              className="connector-inner"
              d={`M ${frame.bodyX + 24} 145 H ${frame.bodyX + frame.bodyWidth - 24}`}
            />
            <text className="row-label" x={frame.bodyX - 16} y="150" textAnchor="end">
              {copy.contactsLabel}
            </text>
          </>
        )}
        {connector.pins.map((pin) => (
          <PinButton
            key={pin.id}
            pin={pin}
            highlighted={highlightedPinIds.has(pin.id)}
            selected={pin.id === selectedPinId}
            onSelect={() => onSelectPin(pin.id)}
            language={language}
            connectorId={connector.id}
          />
        ))}
      </svg>
      <div className="diagram-footnote">
        <span className="status-pip" aria-hidden="true" />
        <span>{copy.diagramFootnote}</span>
      </div>
    </div>
  )
}
