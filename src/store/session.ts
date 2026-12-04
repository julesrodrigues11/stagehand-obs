import { STORAGE_KEYS, readString, removeKey, writeString } from '../lib/storage'
import { useConnection } from './connection'
import { useProfiles, type Profile } from './profiles'

/** Connect using a saved profile. `password` overrides the stored one (for profiles that don't save it). */
export async function connectProfile(p: Profile, password: string) {
  useConnection.getState().setSettings({ host: p.host.trim(), port: p.port, password, profileId: p.id, profileName: p.name })
  useProfiles.getState().markUsed(p.id)
  await useConnection.getState().connect()
}

/*
 * Resume after a reload. While connected, this browser remembers which connection is in use.
 * If the page is reloaded or closed without pressing Disconnect (a refresh, a crash, an iPad
 * that reloaded the page after sleeping), the next load connects to it again by itself.
 * Pressing Disconnect forgets it, so Stagehand never connects when you didn't expect it.
 */
useConnection.subscribe((state, prev) => {
  if (state.status === prev.status) return
  if (state.status === 'connected' && state.settings.profileId) writeString(STORAGE_KEYS.resume, state.settings.profileId)
  // 'disconnected' only follows the Disconnect button (failures end in 'error' or 'reconnecting').
  if (state.status === 'disconnected') removeKey(STORAGE_KEYS.resume)
})

let tried = false

/**
 * Called once when the app starts. Only resumes connections whose password is saved: one that
 * asks for its password each time stays on the connection list instead.
 */
export function resumeSession() {
  if (tried) return // React's development mode runs start-up effects twice
  tried = true
  const id = readString(STORAGE_KEYS.resume)
  if (!id || useConnection.getState().status !== 'disconnected') return
  const profile = useProfiles.getState().profiles.find((p) => p.id === id)
  if (!profile || !profile.savePassword || !profile.password) return
  void connectProfile(profile, profile.password)
}

/** Tests only: let the next render "start the app" again. */
export function resetResumeForTests() {
  tried = false
}
