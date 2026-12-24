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
