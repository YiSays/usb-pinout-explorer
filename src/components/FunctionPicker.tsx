import { pinCategoryMeta } from '../data/categories'
import type { UsbFunction } from '../data/types'
import type { Language } from '../i18n'
import { getFunctionText, getUi } from '../i18n'

interface FunctionPickerProps {
  functions: UsbFunction[]
  selectedFunctionId: string | null
  onSelect: (functionId: string) => void
  language: Language
}

export function FunctionPicker({
  functions,
  selectedFunctionId,
  onSelect,
  language,
}: FunctionPickerProps) {
  const copy = getUi(language)

  return (
    <section className="function-picker" aria-labelledby="function-picker-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{copy.functionToPins}</span>
          <h2 id="function-picker-title">{copy.functionPickerTitle}</h2>
        </div>
        <span className="result-count">
          {functions.length} {copy.items}
        </span>
      </div>
      <p className="section-intro">{copy.functionPickerCopy}</p>
      <div className="function-list">
        {functions.map((usbFunction) => {
          const active = usbFunction.id === selectedFunctionId
          const localizedFunction = getFunctionText(usbFunction, language)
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
                <strong>{localizedFunction.name}</strong>
                <small>{localizedFunction.category}</small>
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
