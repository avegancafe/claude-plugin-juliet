import { expect, test } from 'claude-code/testing'
import type { PaneOpenArgs } from 'claude-code'

import { register } from '../hooks/transparent-panes'

// The test kit's `$` has no `ui.open` to raise, so call the mod's hook by hand
// with a `next` that records what reaches the engine.
const open = async (pane: PaneOpenArgs, options: Record<string, unknown> = {}) => {
  let hook: any
  register(((_event: string, fn: unknown) => (hook = fn)) as any, options as any)

  const seen: PaneOpenArgs[] = []
  await hook({}, pane, async (e: PaneOpenArgs) => {
    seen.push(e)
    return { isPlaced: true }
  })

  return seen[0]
}

test('a pane with no background of its own is transparent', async () => {
  const seen = await open({ id: 'board', title: 'Board' })

  expect(seen?.backgroundColor).toBe('transparent')
  expect(seen?.title).toBe('Board')
})

test('a pane that picks its own background keeps it', async () => {
  expect((await open({ id: 'board', backgroundColor: '#252623' }))?.backgroundColor).toBe('#252623')
})

test('turned off, panes keep the panel color', async () => {
  expect((await open({ id: 'board' }, { transparentPanes: false }))?.backgroundColor).toBe(undefined)
})
