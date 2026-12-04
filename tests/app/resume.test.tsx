import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from '../../src/App'
import { useConnection } from '../../src/store/connection'
import { useProfiles } from '../../src/store/profiles'
import { resetResumeForTests } from '../../src/store/session'
import { renderConnected, waitForLoaded } from '../helpers'

const KEY = 'obs-web-controller:resume'
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * Simulate the page being reloaded (or an iPad discarding it) while connected: the app and its
 * connection disappear without anyone pressing Disconnect, then the page loads again.
 */
async function reloadPage() {
  const remembered = localStorage.getItem(KEY)
  await useConnection.getState().disconnect() // the old page's connection goes away…
  if (remembered) localStorage.setItem(KEY, remembered) // …but nobody pressed Disconnect
  cleanup()
  resetResumeForTests()
  render(<App />)
}

test('after a reload while connected, Stagehand reconnects by itself', async () => {
  await renderConnected()
  expect(localStorage.getItem(KEY)).toBe('test')
  await reloadPage()
  await waitForLoaded()
  expect(useConnection.getState().settings.profileName).toBe('Test OBS')
})

test('pressing Disconnect means the next load stays on the connection list', async () => {
  const { user } = await renderConnected()
  await user.click(screen.getByRole('button', { name: 'Disconnect' }))
  await waitFor(() => expect(localStorage.getItem(KEY)).toBeNull())
  await reloadPage()
  await sleep(300)
  expect(useConnection.getState().status).toBe('disconnected')
})

test('a connection that asks for its password each time is never resumed', async () => {
  await renderConnected()
  useProfiles.setState({ profiles: useProfiles.getState().profiles.map((p) => ({ ...p, savePassword: false, password: '' })) })
  await reloadPage()
  await sleep(300)
  expect(useConnection.getState().status).toBe('disconnected')
})
