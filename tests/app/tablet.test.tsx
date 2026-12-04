import { act, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { useUi } from '../../src/store/ui'
import { useShowMode } from '../../src/store/showMode'
import { buttonTitled, itemRow, renderConnected, sceneBox } from '../helpers'
import { setScreen } from '../screen'

const panels = () => document.querySelector('main.panels') as HTMLElement
const tab = (name: string) => screen.getByRole('tab', { name })
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

describe('narrow screens (iPad in portrait): Scenes | Sources tabs', () => {
  test('a desktop shows both panels side by side, with no tabs', async () => {
    await renderConnected()
    expect(screen.queryByRole('tablist')).toBeNull()
    expect(panels().classList.contains('panels--tabbed')).toBe(false)
  })

  test('tabs switch panels, show what\'s live, and the choice is remembered', async () => {
    setScreen({ narrow: true })
    const { user } = await renderConnected()
    expect(tab('Scenes').getAttribute('aria-selected')).toBe('true')
    expect(panels().dataset.tab).toBe('scenes')
    expect(document.querySelector('.tabs__live')!.textContent).toContain('Main')

    await user.click(tab('Sources'))
    expect(panels().dataset.tab).toBe('sources')
    expect(tab('Sources').getAttribute('aria-selected')).toBe('true')
    expect(localStorage.getItem('obs-web-controller:panel-tab')).toBe('sources')
  })

  test('the previews pause while the Sources tab is shown', async () => {
    setScreen({ narrow: true })
    const { obs, user } = await renderConnected({ preview: true })
    await waitFor(() => expect(obs.requestsOf('GetSourceScreenshot').length).toBeGreaterThan(0))
    await user.click(tab('Sources'))
    const count = obs.requestsOf('GetSourceScreenshot').length
    await sleep(1500) // longer than the 1s preview rate
    expect(obs.requestsOf('GetSourceScreenshot').length).toBe(count)

    await user.click(tab('Scenes'))
    await waitFor(() => expect(obs.requestsOf('GetSourceScreenshot').length).toBeGreaterThan(count))
  })

  test('rotating to landscape brings both panels back, keeping open editors', async () => {
    setScreen({ narrow: true })
    const { user } = await renderConnected()
    await user.click(buttonTitled(itemRow('Main', 'Chat Overlay'), 'Edit transform'))
    await waitFor(() => expect(itemRow('Main', 'Chat Overlay').querySelector('.transform')).not.toBeNull())
    act(() => setScreen({ narrow: false }))
    expect(screen.queryByRole('tablist')).toBeNull()
    expect(panels().classList.contains('panels--tabbed')).toBe(false)
    expect(itemRow('Main', 'Chat Overlay').querySelector('.transform')).not.toBeNull()
  })
})

describe('touch screens', () => {
  test('order, transform and remove move behind a ⋯ button on each item', async () => {
    setScreen({ touch: true })
    const { user } = await renderConnected()
    const row = itemRow('Main', 'Chat Overlay')
    expect(row.querySelector('button[title="Move up"]')).toBeNull()
    await user.click(buttonTitled(row, 'More actions for Chat Overlay'))
    const more = row.querySelector('.item__more') as HTMLElement
    expect(within(more).getByTitle('Move up')).toBeTruthy()
    await user.click(within(more).getByTitle('Edit transform'))
    await waitFor(() => expect(row.querySelector('.transform')).not.toBeNull())
  })

  test('scene actions are behind ⋯ too, with text labels (no tooltips on touch)', async () => {
    setScreen({ touch: true })
    const { user } = await renderConnected()
    expect(sceneBox('BRB').querySelector('button[title="Rename this scene"]')).toBeNull()
    await user.click(buttonTitled(sceneBox('BRB'), 'More actions for BRB'))
    const labels = [...sceneBox('BRB').querySelectorAll('.scene__more [data-label]')].map((b) => b.getAttribute('data-label'))
    expect(labels).toEqual(['Rename', 'Add source', 'Preview', 'Its sources', 'Delete'])
    expect(within(sceneBox('BRB')).getByRole('button', { name: 'Go live' })).toBeTruthy() // Go live stays one tap away
  })

  test('on an iPad in portrait, "Its sources" also opens the Sources tab', async () => {
    setScreen({ touch: true, narrow: true })
    const { user } = await renderConnected()
    await user.click(buttonTitled(sceneBox('BRB'), 'More actions for BRB'))
    await user.click(buttonTitled(sceneBox('BRB'), /Show only this scene's sources/))
    expect(useUi.getState().scope).toEqual({ mode: 'scene', scene: 'BRB' })
    expect(panels().dataset.tab).toBe('sources')
  })

  test('things that were only in tooltips can be read by tapping', async () => {
    const { user } = await renderConnected()
    act(() => useShowMode.getState().setOn(true))
    expect(document.querySelector('.note--show')!.textContent).toMatch(/Show mode: Main and everything on air are protected/)

    await waitFor(() => expect(document.querySelector('.topbar .stats')).not.toBeNull(), { timeout: 4000 })
    await user.click(document.querySelector('.topbar .stats') as HTMLElement)
    expect(document.querySelector('.stats__details')!.textContent).toMatch(/render .* ms per frame/)
  })
})
