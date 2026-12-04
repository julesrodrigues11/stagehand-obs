import { useConnection } from '../store/connection'
import { useLayout, type PanelTab } from '../store/layout'
import { useShowMode } from '../store/showMode'
import { LockIcon } from './icons'

const TABS: { id: PanelTab; label: string }[] = [
  { id: 'scenes', label: 'Scenes' },
  { id: 'sources', label: 'Sources' },
]

/**
 * Scenes | Sources tabs, shown instead of the side-by-side panels when the screen is narrow
 * (an iPad in portrait). What's live stays visible whichever tab is open.
 */
export function PanelTabs() {
  const tab = useLayout((s) => s.tab)
  const setTab = useLayout((s) => s.setTab)
  const programScene = useConnection((s) => s.programScene)
  const showMode = useShowMode((s) => s.on)

  return (
    <nav className="tabs" aria-label="Panels">
      <div role="tablist" className="tabs__list">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            className={`tabs__tab ${tab === t.id ? 'is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {programScene && (
        <span className="tabs__live" title="The scene that is on air">
          <span className="badge badge--live">LIVE</span> {programScene}
          {showMode && <span className="tabs__protected" title="Show mode: protected"><LockIcon /></span>}
        </span>
      )}
    </nav>
  )
}
