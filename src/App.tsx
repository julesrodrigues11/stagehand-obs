import { useEffect } from 'react'
import { useConnection } from './store/connection'
import { loadHostInfo } from './store/host'
import { resumeSession } from './store/session'
import { StatusBar } from './components/StatusBar'
import { ConnectForm } from './components/ConnectForm'
import { ScenesPanel } from './features/scenes/ScenesPanel'
import { SourcesPanel } from './features/sources/SourcesPanel'
import { PanelTabs } from './components/PanelTabs'
import { useNarrow } from './lib/media'
import { useLayout } from './store/layout'

export default function App() {
  const status = useConnection((s) => s.status)
  const server = useConnection((s) => s.server)
  const error = useConnection((s) => s.error)
  const narrow = useNarrow() // e.g. an iPad in portrait: one panel at a time, chosen with tabs
  const tab = useLayout((s) => s.tab)

  // Find out whether we're served by the host server (e.g. on the OBS PC).
  useEffect(() => {
    void loadHostInfo()
    resumeSession() // reconnect if the page was reloaded while connected
  }, [])

  // Keep showing the (stale) panels while reconnecting, with a banner on top.
  const showPanels = status === 'connected' || status === 'reconnecting'

  return (
    <div className="app">
      <StatusBar />

      {status === 'reconnecting' && (
        <div className="banner banner--warn">
          Lost connection to OBS. Reconnecting… {error && <span className="muted">({error})</span>}
        </div>
      )}
      {status === 'connected' && server && !server.supportsSettingsEvents && (
        <div className="banner">
          This OBS has obs-websocket {server.obsWebSocketVersion}. Changes made directly in OBS won’t
          appear here live. Updating OBS fixes this.
        </div>
      )}

      {showPanels ? (
        <>
          {narrow && <PanelTabs />}
          {/* Both panels stay mounted when tabbed, so open editors and typed text survive a tab switch. */}
          <main className={`panels ${narrow ? 'panels--tabbed' : ''}`} data-tab={narrow ? tab : undefined}>
            <ScenesPanel />
            <SourcesPanel />
          </main>
        </>
      ) : (
        <main className="center">
          <ConnectForm />
        </main>
      )}
    </div>
  )
}
