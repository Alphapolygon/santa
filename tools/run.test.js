import test from 'node:test'
import assert from 'node:assert/strict'
import { play, routes } from './replay.js'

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
  const game = play(2, routes[2], 90, (game, t) => {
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
