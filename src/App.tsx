import { useEffect, useMemo, useState } from 'react'
import { connectors } from './data/connectors'
import { getFunctionsForConnector, getFunctionsForPin, getPinsForFunction } from './lib/lookup'
import { ConnectorTabs } from './components/ConnectorTabs'
import { DetailPanel } from './components/DetailPanel'
import { FunctionPicker } from './components/FunctionPicker'
import { Legend } from './components/Legend'
import { PinDiagram } from './components/PinDiagram'
import { getConnectorText, getUi } from './i18n'
import type { Language } from './i18n'
import './index.css'

type Theme = 'light' | 'dark' | 'system'

function getStoredTheme(): Theme {
  try {
    const savedTheme = window.localStorage?.getItem('usb-pinout-theme')
    return savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system'
      ? savedTheme
      : 'system'
  } catch {
    return 'system'
  }
}

function App() {
  const [connectorId, setConnectorId] = useState<(typeof connectors)[number]['id']>('usb-c')
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null)
  const [selectedFunctionId, setSelectedFunctionId] = useState<string | null>(null)
  const [theme, setTheme] = useState<Theme>(getStoredTheme)
  const [language, setLanguage] = useState<Language>('zh')

  useEffect(() => {
    document.documentElement.dataset.theme = theme === 'system' ? '' : theme
    try {
      window.localStorage?.setItem('usb-pinout-theme', theme)
    } catch {
      // Storage can be unavailable in privacy-restricted browsers.
    }
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en'
  }, [language])

  const connector = connectors.find((candidate) => candidate.id === connectorId) ?? connectors[0]
  const copy = getUi(language)
  const localizedConnector = getConnectorText(connector, language)
  const availableFunctions = useMemo(() => getFunctionsForConnector(connector.id), [connector.id])
  const selectedPin = connector.pins.find((pin) => pin.id === selectedPinId) ?? null
  const selectedFunction =
    availableFunctions.find((usbFunction) => usbFunction.id === selectedFunctionId) ?? null
  const pinFunctions = selectedPin ? getFunctionsForPin(connector.id, selectedPin.id) : []
  const highlightedPinIds = new Set(
    selectedFunction
      ? getPinsForFunction(connector.id, selectedFunction.id).map((pin) => pin.id)
      : selectedPin
        ? [selectedPin.id]
        : [],
  )

  const handleConnectorChange = (nextConnectorId: (typeof connectors)[number]['id']) => {
    setConnectorId(nextConnectorId)
    setSelectedPinId(null)
    setSelectedFunctionId(null)
  }

  const handleSelectPin = (pinId: string) => {
    setSelectedPinId(pinId)
    setSelectedFunctionId(null)
  }

  const handleSelectFunction = (functionId: string) => {
    setSelectedFunctionId(functionId)
    setSelectedPinId(null)
  }

  const clearSelection = () => {
    setSelectedPinId(null)
    setSelectedFunctionId(null)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label={copy.home}>
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>
            <strong>USB / PINOUT</strong>
            <small>EXPLORER</small>
          </span>
        </a>
        <div className="topbar-actions">
          <div className="theme-control" aria-label={copy.theme}>
            <span className="control-label" aria-hidden="true">
              ◐
            </span>
            {(Object.keys(copy.themeLabels) as Theme[]).map((option) => (
              <button
                className={theme === option ? 'is-active' : ''}
                key={option}
                type="button"
                aria-pressed={theme === option}
                aria-label={`${copy.theme}: ${copy.themeLabels[option]}`}
                onClick={() => setTheme(option)}
              >
                {copy.themeLabels[option]}
              </button>
            ))}
          </div>
          <button
            className="language-button"
            type="button"
            aria-label={language === 'zh' ? copy.switchToEnglish : copy.switchToChinese}
            onClick={() => setLanguage((current) => (current === 'zh' ? 'en' : 'zh'))}
          >
            <span className={language === 'zh' ? 'is-active' : ''}>汉</span>
            <span aria-hidden="true">/</span>
            <span className={language === 'en' ? 'is-active' : ''}>Eng</span>
          </button>
          <div className="topbar-status">
            <span className="live-dot" aria-hidden="true" />
            <span>PHASE 01 · MVP</span>
            <span className="topbar-separator">/</span>
            <span>DATASET 0.1</span>
          </div>
        </div>
      </header>

      <main className="page-content">
        <section className="hero">
          <div>
            <span className="eyebrow">{copy.reference}</span>
            <h1>
              {copy.heroTitle}
              <br />
              <em>{copy.heroAccent}</em>
            </h1>
          </div>
          <p className="hero-copy">
            {copy.heroCopy}
            <br />
            {copy.heroAction}
          </p>
        </section>

        <ConnectorTabs
          connectors={connectors}
          activeConnectorId={connector.id}
          onChange={handleConnectorChange}
          language={language}
        />

        <section className="workspace-card" aria-label={copy.workspace}>
          <div className="workspace-head">
            <div>
              <span className="eyebrow">CONNECTOR / {connector.shortName}</span>
              <h2>{localizedConnector.name}</h2>
              <p>{localizedConnector.description}</p>
            </div>
            <div className="workspace-index">
              <span>INDEX</span>
              <strong>{String(connectors.indexOf(connector) + 1).padStart(2, '0')}</strong>
            </div>
          </div>
          <div className="workspace-grid">
            <div className="diagram-column">
              <PinDiagram
                connector={connector}
                highlightedPinIds={highlightedPinIds}
                selectedPinId={selectedPinId}
                onSelectPin={handleSelectPin}
                language={language}
              />
              <Legend language={language} />
            </div>
            <DetailPanel
              connector={connector}
              selectedPin={selectedPin}
              selectedFunction={selectedFunction}
              pinFunctions={pinFunctions}
              onSelectFunction={handleSelectFunction}
              language={language}
              onClear={clearSelection}
            />
          </div>
        </section>

        <section className="lower-grid">
          <FunctionPicker
            functions={availableFunctions}
            selectedFunctionId={selectedFunctionId}
            onSelect={handleSelectFunction}
            language={language}
          />
          <aside className="accuracy-card">
            <span className="eyebrow">{copy.fieldNote}</span>
            <h2>
              {copy.fieldTitle[0]}
              <br />
              {copy.fieldTitle[1]}
            </h2>
            <p>{copy.fieldCopy}</p>
            <div className="accuracy-rule" />
            <span className="accuracy-footer">{copy.fieldFooter}</span>
          </aside>
        </section>
      </main>

      <footer className="footer">
        <span>USB PINOUT EXPLORER</span>
        <span>{copy.footer}</span>
      </footer>
    </div>
  )
}

export default App
