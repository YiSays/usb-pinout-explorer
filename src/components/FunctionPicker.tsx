import { pinCategoryMeta } from '../data/categories'
import type { UsbFunction } from '../data/types'

interface FunctionPickerProps {
  functions: UsbFunction[]
  selectedFunctionId: string | null
  onSelect: (functionId: string) => void
}

export function FunctionPicker({ functions, selectedFunctionId, onSelect }: FunctionPickerProps) {
  return (
    <section className="function-picker" aria-labelledby="function-picker-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">FUNCTION → PINS</span>
          <h2 id="function-picker-title">按功能反查引脚</h2>
        </div>
        <span className="result-count">{functions.length} 项</span>
      </div>
      <p className="section-intro">选择一项能力，在图上高亮它涉及的全部引脚。</p>
      <div className="function-list">
        {functions.map((usbFunction) => {
          const active = usbFunction.id === selectedFunctionId
          const accent =
            usbFunction.id === 'power-5v'
              ? pinCategoryMeta.power.color
              : usbFunction.id === 'usb2-data'
                ? pinCategoryMeta['usb2-data'].color
                : usbFunction.id === 'superspeed-data'
                  ? pinCategoryMeta['superspeed-data'].color
                  : usbFunction.id === 'pd-negotiation'
                    ? pinCategoryMeta.config.color
                    : pinCategoryMeta.sideband.color

          return (
            <button
              className={`function-option ${active ? 'is-active' : ''}`}
              key={usbFunction.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(usbFunction.id)}
              style={{ '--function-accent': accent } as React.CSSProperties}
            >
              <span className="function-dot" aria-hidden="true" />
              <span className="function-copy">
                <strong>{usbFunction.name}</strong>
                <small>{usbFunction.category}</small>
              </span>
              <span className="function-arrow" aria-hidden="true">
                →
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
