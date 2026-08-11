import { useMemo, useState } from 'react'
import { connectors } from './data/connectors'
import { getFunctionsForConnector, getFunctionsForPin, getPinsForFunction } from './lib/lookup'
import { ConnectorTabs } from './components/ConnectorTabs'
import { DetailPanel } from './components/DetailPanel'
import { FunctionPicker } from './components/FunctionPicker'
import { Legend } from './components/Legend'
import { PinDiagram } from './components/PinDiagram'
import './index.css'

function App() {
  const [connectorId, setConnectorId] = useState<(typeof connectors)[number]['id']>('usb-c')
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null)
  const [selectedFunctionId, setSelectedFunctionId] = useState<string | null>(null)

  const connector = connectors.find((candidate) => candidate.id === connectorId) ?? connectors[0]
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
        <a className="brand" href="/" aria-label="USB Pinout Explorer 首页">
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
        <div className="topbar-status">
          <span className="live-dot" aria-hidden="true" />
          <span>PHASE 01 · MVP</span>
          <span className="topbar-separator">/</span>
          <span>DATASET 0.1</span>
        </div>
      </header>

      <main className="page-content">
        <section className="hero">
          <div>
            <span className="eyebrow">INTERACTIVE USB REFERENCE</span>
            <h1>
              看懂每一个触点
              <br />
              <em>从引脚开始。</em>
            </h1>
          </div>
          <p className="hero-copy">
            一份面向维修、开发与学习的 USB 引脚百科。
            <br />
            选一个接口，点开触点，或从功能反查它需要哪些引脚。
          </p>
        </section>

        <ConnectorTabs
          connectors={connectors}
          activeConnectorId={connector.id}
          onChange={handleConnectorChange}
        />

        <section className="workspace-card" aria-label="引脚查询工作区">
          <div className="workspace-head">
            <div>
              <span className="eyebrow">CONNECTOR / {connector.shortName}</span>
              <h2>{connector.name}</h2>
              <p>{connector.description}</p>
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
              />
              <Legend />
            </div>
            <DetailPanel
              connector={connector}
              selectedPin={selectedPin}
              selectedFunction={selectedFunction}
              pinFunctions={pinFunctions}
              onSelectFunction={handleSelectFunction}
              onClear={clearSelection}
            />
          </div>
        </section>

        <section className="lower-grid">
          <FunctionPicker
            functions={availableFunctions}
            selectedFunctionId={selectedFunctionId}
            onSelect={handleSelectFunction}
          />
          <aside className="accuracy-card">
            <span className="eyebrow">FIELD NOTE / 001</span>
            <h2>
              先确认角色，
              <br />
              再判断电压。
            </h2>
            <p>
              USB-C 的 VBUS 默认是 5V。更高电压需要经过 CC 上的 USB PD
              协商；静态电压读数不能替代协议分析。
            </p>
            <div className="accuracy-rule" />
            <span className="accuracy-footer">参考工具 · 不能替代规范与安全测量</span>
          </aside>
        </section>
      </main>

      <footer className="footer">
        <span>USB PINOUT EXPLORER</span>
        <span>数据用于学习与初步排查，请以官方规范和实测为准。</span>
      </footer>
    </div>
  )
}

export default App
