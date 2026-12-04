import { create } from 'zustand'
import { STORAGE_KEYS, readString, writeString } from '../lib/storage'
import { useNarrow } from '../lib/media'

export type PanelTab = 'scenes' | 'sources'

/** Which panel is shown when the screen is too narrow for both (remembered by this browser). */
export const useLayout = create<{ tab: PanelTab; setTab: (tab: PanelTab) => void }>()((set) => ({
  tab: readString(STORAGE_KEYS.panelTab) === 'sources' ? 'sources' : 'scenes',
  setTab: (tab) => {
    set({ tab })
    writeString(STORAGE_KEYS.panelTab, tab)
  },
}))

/** False while the Scenes panel is hidden behind the Sources tab, so its previews can pause. */
export function useScenesVisible() {
  const narrow = useNarrow()
  const tab = useLayout((s) => s.tab)
  return !narrow || tab === 'scenes'
}
