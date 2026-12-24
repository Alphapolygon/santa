import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { TILE } from '../src/levels.js'

const input = { right: 0, turn: 0, forward: 0, fire: false }
function run(g, seconds, controls) {
  g.mode = 'play'
  for (let i = 0; i < seconds * 120; i++) g.step(1 / 120, { ...input, ...controls })
}
test('walls stop the player and preserve velocity along the wall', () => {
  const g = new Game()
  g.units = []
  run(g, 2, { forward: -1, right: 0 })
  assert.ok(Math.abs(g.player.z - (16.5 * TILE - 0.35)) < 0.001)
  const x = g.player.x
  run(g, 0.2, { forward: -1, right: 1 })
  assert.ok(g.player.x > x)
})
test('key, gate and secret states', () => {
  const g = new Game()
  const gate = g.doors.find((d) => d.type === 'G')
  const near = (d) => Object.assign(g.player, { x: d.x, z: d.z + 2 })
  near(gate)
  g.use()
  assert.ok(!gate.active)
  Object.assign(
    g.player,
    g.loot.find((l) => l.type === 'k'),
  )
  g.collect()
  near(gate)
  g.use()
  run(g, 1, {})
  assert.equal(g.wall(gate.i, gate.j), false)
  near(g.doors.find((d) => d.type === 'S'))
  g.use()
  g.use()
  assert.equal(g.secrets, 1)
})
test('combat consumes ammunition, kills the central enemy and absorbs damage', () => {
  const g = new Game()
  run(g, 1, { fire: true })
  assert.ok(g.player.ammo < 90)
  assert.ok(g.kills > 0)
  g.hurt = 0
  g.damage(10)
  assert.ok(g.player.hp > 90 && g.player.armor < 35)
})

test('player can climb the central stairs and ride the lift', () => {
  const g = new Game()
  g.units = []
  const p = g.player
  p.z = 11 * TILE
  p.eye = g.ground(p)
  assert.equal(p.eye, 0)
  run(g, 1.15, { forward: 1 })
  assert.ok(p.eye > 1.3 && p.eye <= 1.4)
  assert.equal(g.ground(p), 1.4)
  Object.assign(p, { x: g.lift.x, z: g.lift.z })
  g.use()
  assert.equal(g.mode, 'riding')
  for (let i = 0; i < 180; i++) g.step(1 / 120, input)
  assert.equal(g.mode, 'won')
  assert.ok(p.eye < -2)
})
