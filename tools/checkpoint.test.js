import test from 'node:test'
import assert from 'node:assert/strict'
import { Campaign, nextFloor } from '../src/campaign.js'
import { savedFloor, storeFloor } from '../src/checkpoint.js'

function memory() {
  const data = new Map()
  return { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) }
}

test('saving and advancing count one floor once, even after a retry', () => {
  const storage = memory(),
    campaign = new Campaign()
  const g = campaign.enter()
  g.mode = 'won'
  g.secrets = 2
  g.kills = 8
  g.player.gun = true
  g.player.key = true
  g.player.ammo = 18
  g.player.hp = 85
  assert.ok(storeFloor(nextFloor(g), storage))
  const restored = new Campaign(undefined, savedFloor(storage))
  const retry = restored.enter()
  retry.mode = 'dead'
  retry.kills = 4
  retry.player.hp = 0
  const p = restored.after(retry)
  const expected = campaign.after(g)
  assert.deepEqual(p.total, expected.total)
  assert.deepEqual(p.player, expected.player)
  assert.equal(p.player.ammo, 60)
  assert.equal(p.player.key, false)
  assert.equal(p.player.hp, 85)
  storeFloor(null, storage)
  assert.equal(savedFloor(storage), null)
})
test('unavailable storage and invalid saved values do not block starting a game', () => {
  assert.equal(savedFloor({ getItem: () => '{' }), null)
  assert.equal(storeFloor(null, {}), false)
  const c = new Campaign(),
    storage = memory(),
    g = c.enter()
  g.mode = 'won'
  const next = nextFloor(g)
  next.inventory.weapon = 99
  storeFloor(next, storage)
  assert.equal(savedFloor(storage), null)
  next.inventory.weapon = 0
  next.inventory.x = -999
  storeFloor(next, storage)
  assert.equal(savedFloor(storage).inventory.x, undefined)
})
