import type { Connector, Pin, UsbFunction } from '../data/types'
import { pinCategoryMeta } from '../data/categories'
import type { Language } from '../i18n'
import { getCategoryLabel, getFunctionText, getPinText, getUi } from '../i18n'

interface DetailPanelProps {
  connector: Connector
  selectedPin: Pin | null
  selectedFunction: UsbFunction | null
  pinFunctions: UsbFunction[]
  onSelectFunction: (functionId: string) => void
  language: Language
  onClear: () => void
}

function FunctionLinks({
  functions,
  onSelectFunction,
  language,
}: {
  functions: UsbFunction[]
  onSelectFunction: (functionId: string) => void
  language: Language
}) {
  const copy = getUi(language)

  if (functions.length === 0) {
    return <p className="muted-copy">{copy.noFunctions}</p>
  }

  return (
    <div className="detail-function-links">
      {functions.map((usbFunction) => (
        <button
          className="detail-function-link"
          key={usbFunction.id}
          type="button"
          onClick={() => onSelectFunction(usbFunction.id)}
        >
          <span>{getFunctionText(usbFunction, language).name}</span>
          <span aria-hidden="true">↗</span>
        </button>
      ))}
    </div>
  )
}

export function DetailPanel({
  connector,
  selectedPin,
  selectedFunction,
  pinFunctions,
  onSelectFunction,
  language,
  onClear,
}: DetailPanelProps) {
  const copy = getUi(language)

  if (selectedFunction) {
    const localizedFunction = getFunctionText(selectedFunction, language)
    const pins = connector.pins.filter((pin) =>
      selectedFunction.requiredPins
        .find((required) => required.connectorId === connector.id)
        ?.pinIds.includes(pin.id),
    )

    return (
      <section className="detail-panel" aria-labelledby="detail-title">
        <div className="detail-kicker">
          <span className="eyebrow">{copy.functionDetail}</span>
          <button className="text-button" type="button" onClick={onClear}>
            {copy.clear}
          </button>
        </div>
        <h2 id="detail-title">{localizedFunction.name}</h2>
        <span className="detail-category">{localizedFunction.category}</span>
        <p className="detail-description">{localizedFunction.description}</p>
        <div className="detail-divider" />
        <div className="detail-label-row">
          <span>{copy.currentPins}</span>
          <strong>{pins.length}</strong>
        </div>
        <div className="pin-chip-list">
          {pins.map((pin) => (
            <span className="pin-chip" key={pin.id}>
              <i style={{ backgroundColor: pinCategoryMeta[pin.category].color }} />
              {pin.id} · {getPinText(connector.id, pin, language).label}
            </span>
          ))}
        </div>
        {localizedFunction.notes && (
          <div className="detail-note">
            <span aria-hidden="true">i</span>
            <p>{localizedFunction.notes}</p>
          </div>
        )}
      </section>
    )
  }

  if (!selectedPin) {
    return (
      <section className="detail-panel detail-empty" aria-labelledby="detail-title">
        <span className="empty-orbit" aria-hidden="true">
          +
        </span>
        <span className="eyebrow">{copy.pinDetail}</span>
        <h2 id="detail-title">{copy.waiting}</h2>
        <p>{copy.waitingCopy}</p>
      </section>
    )
  }

  const category = pinCategoryMeta[selectedPin.category]
  const localizedPin = getPinText(connector.id, selectedPin, language)

  return (
    <section className="detail-panel" aria-labelledby="detail-title">
      <div className="detail-kicker">
        <span className="eyebrow">
          {copy.pinDetail} / {selectedPin.id}
        </span>
        <button className="text-button" type="button" onClick={onClear}>
          {copy.clear}
        </button>
      </div>
      <div className="pin-title-row">
        <span className="large-pin-marker" style={{ backgroundColor: category.color }}>
          {selectedPin.id}
        </span>
        <div>
          <h2 id="detail-title">{localizedPin.label}</h2>
          <span className="detail-category">
            {getCategoryLabel(selectedPin.category, language) ?? category.label}
          </span>
        </div>
      </div>
      <p className="detail-description">{localizedPin.description}</p>
      {localizedPin.voltageRange && (
        <div className="voltage-card">
          <span>{copy.referenceRange}</span>
          <strong>{localizedPin.voltageRange}</strong>
        </div>
      )}
      <div className="detail-divider" />
      <div className="detail-label-row">
        <span>{copy.involvedFunctions}</span>
        <strong>{pinFunctions.length}</strong>
      </div>
      <FunctionLinks
        functions={pinFunctions}
        onSelectFunction={onSelectFunction}
        language={language}
      />
    </section>
  )
}
