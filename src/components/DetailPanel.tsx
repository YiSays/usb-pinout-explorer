import type { Connector, Pin, UsbFunction } from '../data/types'
import { pinCategoryMeta } from '../data/categories'

interface DetailPanelProps {
  connector: Connector
  selectedPin: Pin | null
  selectedFunction: UsbFunction | null
  pinFunctions: UsbFunction[]
  onSelectFunction: (functionId: string) => void
  onClear: () => void
}

function FunctionLinks({
  functions,
  onSelectFunction,
}: {
  functions: UsbFunction[]
  onSelectFunction: (functionId: string) => void
}) {
  if (functions.length === 0) {
    return <p className="muted-copy">当前数据中还没有记录这个引脚参与的功能。</p>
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
          <span>{usbFunction.name}</span>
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
  onClear,
}: DetailPanelProps) {
  if (selectedFunction) {
    const pins = connector.pins.filter((pin) =>
      selectedFunction.requiredPins
        .find((required) => required.connectorId === connector.id)
        ?.pinIds.includes(pin.id),
    )

    return (
      <section className="detail-panel" aria-labelledby="detail-title">
        <div className="detail-kicker">
          <span className="eyebrow">FUNCTION DETAIL</span>
          <button className="text-button" type="button" onClick={onClear}>
            清除选择
          </button>
        </div>
        <h2 id="detail-title">{selectedFunction.name}</h2>
        <span className="detail-category">{selectedFunction.category}</span>
        <p className="detail-description">{selectedFunction.description}</p>
        <div className="detail-divider" />
        <div className="detail-label-row">
          <span>当前接口涉及引脚</span>
          <strong>{pins.length}</strong>
        </div>
        <div className="pin-chip-list">
          {pins.map((pin) => (
            <span className="pin-chip" key={pin.id}>
              <i style={{ backgroundColor: pinCategoryMeta[pin.category].color }} />
              {pin.id} · {pin.label}
            </span>
          ))}
        </div>
        {selectedFunction.notes && (
          <div className="detail-note">
            <span aria-hidden="true">i</span>
            <p>{selectedFunction.notes}</p>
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
        <span className="eyebrow">PIN DETAIL</span>
        <h2 id="detail-title">等待选择一个引脚</h2>
        <p>点击左侧图上的彩色触点，查看编号、信号类别、电气说明，以及它参与的 USB 功能。</p>
      </section>
    )
  }

  const category = pinCategoryMeta[selectedPin.category]

  return (
    <section className="detail-panel" aria-labelledby="detail-title">
      <div className="detail-kicker">
        <span className="eyebrow">PIN DETAIL / {selectedPin.id}</span>
        <button className="text-button" type="button" onClick={onClear}>
          清除选择
        </button>
      </div>
      <div className="pin-title-row">
        <span className="large-pin-marker" style={{ backgroundColor: category.color }}>
          {selectedPin.id}
        </span>
        <div>
          <h2 id="detail-title">{selectedPin.label}</h2>
          <span className="detail-category">{category.label}</span>
        </div>
      </div>
      <p className="detail-description">{selectedPin.description}</p>
      {selectedPin.voltageRange && (
        <div className="voltage-card">
          <span>参考电气范围</span>
          <strong>{selectedPin.voltageRange}</strong>
        </div>
      )}
      <div className="detail-divider" />
      <div className="detail-label-row">
        <span>参与的功能</span>
        <strong>{pinFunctions.length}</strong>
      </div>
      <FunctionLinks functions={pinFunctions} onSelectFunction={onSelectFunction} />
    </section>
  )
}
