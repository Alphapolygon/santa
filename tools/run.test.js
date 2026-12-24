import test from 'node:test'
import assert from 'node:assert/strict'
import { play, routes, shortcuts } from './replay.js'

test('complete Frostgate via the secret room, armory, key and lift', () => {
  const game = play(0, routes[0])
  assert.equal(game.mode, 'won')
  assert.ok(game.player.key)
  assert.ok(game.player.gun)
  assert.equal(game.secrets, 1)
  assert.equal(game.kills, game.units.length)
})

test('ride the Bell Foundry freight platform up and down and reach the exit', () => {
  let highest = 0
  const game = play(1, routes[1], 90, (g) => {
    highest = Math.max(highest, g.platforms[0].height)
  })
  assert.equal(highest, 2.4)
  assert.equal(game.platforms[0].height, 0)
  assert.equal(game.player.key, true)
  assert.equal(game.mode, 'won')
})

test('Midnight Vault is winnable and requires defeating Krampus', () => {
  let refused = false
  const game = play(routes.length - 1, routes.at(-1), 90, (game, t) => {
    if (t === 0) {
      const p = game.player
      const origin = { x: p.x, z: p.z }
      p.x = game.lift.x
      p.z = game.lift.z
      game.use()
      refused = game.mode === 'play'
      Object.assign(p, origin)
    }
  })
  assert.ok(refused)
  assert.ok(game.boss.dead)
  assert.equal(game.mode, 'won')
  assert.equal(game.hasNext, false)
})

for (const [stage, route] of shortcuts.entries())
  test('hidden staircase from the cellar in level ' + (stage + 1), () => {
    let bottom = 0
    const game = play(stage, route, 19, (g) => {
      bottom = Math.min(bottom, g.ground(g.player))
    })
    assert.equal(bottom, stage === 0 ? -1.2 : -1.4)
    assert.equal(game.ground(game.player), 1.4)
    assert.equal(game.secrets, 1)
    assert.equal(game.waypoint, route.length)
  })

for (let i = 2; i < routes.length - 1; i++)
  test('complete intermediate floor ' + (i + 1), () => {
    const game = play(i, routes[i], 125)
    assert.equal(game.mode, 'won', 'Stalled at waypoint ' + game.waypoint)
    assert.ok(game.player.key)
  })

test('campaign can be completed in one run with inventory carried across all eight floors', async () => {
  const { Campaign } = await import('../src/campaign.js')
  const campaign = new Campaign()
  let game = campaign.enter()
  for (const [i, route] of routes.entries()) {
    assert.equal(game.stage, i)
    assert.equal(game.player.key, false)
    if (i > 0) assert.ok(game.player.gun)
    play(i, route, 90, null, game)
    assert.equal(game.mode, 'won')
    game = campaign.after(game)
  }
  assert.equal(game.stage, 0)
  assert.equal(game.player.gun, false)
})
