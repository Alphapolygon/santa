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

test('empty weapons trigger a close-range cane attack without using ammo', () => {
  const game = new Game()
  const e = game.units.find((e) => e.type === 'e')
  game.player.ammo = 0
  game.player.x = e.x
  game.player.z = e.z + 1.6
  run(game, 0.1, { fire: true })
  assert.equal(game.shots.length, 0)
  assert.equal(game.player.ammo, 0)
  assert.ok(e.dead)
  assert.equal(game.kills, 1)
})

test('inventory survives the lift, but level keys and failed attempts do not', async () => {
  const { Campaign } = await import('../src/campaign.js')
  const campaign = new Campaign()
  const first = campaign.enter()
  first.mode = 'won'
  Object.assign(first.player, { key: true, gun: true, shells: 12, hp: 22 })
  first.kills = 5
  const second = campaign.after(first)
  assert.equal(second.stage, 1)
  assert.equal(second.total.kills, 5)
  assert.equal(second.player.key, false)
  assert.ok(second.player.gun)
  assert.equal(second.player.hp, 65)
  second.mode = 'dead'
  second.player.shells = 0
  second.player.hp = 0
  const retry = campaign.after(second)
  assert.equal(retry.player.shells, 12)
  assert.equal(retry.player.hp, 65)
  assert.equal(retry.stage, 1)
})

test('bullet marks sit on the correct wall and floor, with a bounded count', () => {
  const game = new Game()
  game.units = []
  game.player.yaw = Math.PI
  game.player.ammo = 250
  run(game, 0.29, { fire: true })
  const m = game.marks[0]
  assert.equal(m.nz, -1)
  assert.ok(Math.abs(m.z - 16.5 * TILE) < 0.001)
  game.player.pitch = -0.8
  run(game, 0.42, { fire: true })
  assert.equal(game.marks.at(-1).y, 0)
  assert.equal(game.marks.at(-1).ny, 1)
  run(game, 19, { fire: true })
  assert.equal(game.marks.length, 96)
})

test('shooting a marked parcel detonates it only once and hits nearby enemies', () => {
  const game = new Game()
  const p = game.player
  const box = game.parcels.find((b) => b.z === 13 * TILE)
  const target = game.units.find((e) => e.type === 'e')
  game.units = [target]
  Object.assign(target, { x: box.x + 2, z: box.z })
  p.yaw = Math.atan2(box.x - p.x, p.z - box.z)
  run(game, 0.3, { fire: true })
  assert.ok(box.dead)
  assert.ok(target.dead)
  assert.equal(game.kills, 1)
  assert.equal(p.hp, 100)
  assert.ok(game.sparks.length > 50)
  game.explode(box)
  assert.equal(game.kills, 1)
})
test('difficulty changes incoming damage and keyboard aim stops at its limit', () => {
  for (const [difficulty, hp] of [
    [0, 89],
    [1, 80],
    [2, 73],
  ]) {
    const game = new Game()
    game.units = []
    game.player.armor = 0
    game.difficulty = difficulty
    run(game, 1, { tilt: 1 })
    assert.equal(game.player.pitch, 0.82)
    game.damage(20)
    assert.equal(game.player.hp, hp)
  }
})

test('a secret requires using the nearby face, not proximity or walking into it', () => {
  const game = new Game()
  game.units = []
  const door = game.doors.find((d) => d.type === 'S' && d.j === 15)
  const p = game.player
  p.x = door.x + 3.1
  p.z = door.z
  p.yaw = -Math.PI * 0.5
  game.use()
  assert.ok(!door.active)
  run(game, 0.8, { forward: 1 })
  assert.ok(!door.active)
  p.yaw = 0
  game.use()
  assert.ok(!door.active)
  p.yaw = -Math.PI * 0.5
  game.use()
  assert.ok(door.active)
  assert.equal(game.secrets, 1)
  assert.equal(game.notice, 2)
})

test('balcony archers fire downhill, while their platform stops low shots and protects the space below', () => {
  const g = new Game()
  const e = g.units.find((e) => e.deck && e.type === 'e')
  g.units = [e]
  run(g, e.cooldown + 0.45, {})
  assert.ok(g.shots.some((b) => !b.friendly && b.vy < 0 && b.y > 3))
  run(g, 1.8, {})
  assert.ok(g.player.hp < 100)
  const health = e.hp
  g.shots = []
  Object.assign(g.player, { x: e.x, z: e.z })
  assert.equal(g.visible(g.player, e), false)
  for (const height of [1.36, e.deck.y - 0.14]) {
    g.bolt(g.player, height, 0, 0, { speed: 1, damage: 100, tint: 0xff0088 })
    g.projectiles(1 / 120)
    assert.equal(e.hp, health)
    assert.equal(g.shots.length, 1)
  }
})
test('light rays respect both sides of a gallery and the moving gate height', () => {
  const g = new Game()
  const deck = g.balconies[0],
    center = deck.point(0, 0)
  const lower = g.floor(center.x, center.z) + 1
  assert.equal(g.visible(center, center, lower, deck.y + 0.9), false)
  assert.equal(g.visible(center, center, lower, deck.y - 0.8), true)
  const gate = g.doors.find((d) => d.type === 'G')
  const a = { x: gate.x, z: gate.z - TILE },
    b = { x: gate.x, z: gate.z + TILE }
  const base = g.ground(gate)
  assert.equal(g.visible(a, b, base + 1, base + 1), false)
  gate.open = 0.5
  assert.equal(g.visible(a, b, base + 1, base + 1), true)
  assert.equal(g.visible(a, b, base + 3, base + 3), false)
})
test('vertical aim assist respects a parcel in front of a balcony shooter', () => {
  const g = new Game()
  g.player.yaw = -Math.PI / 4
  g.fire()
  assert.ok(Math.abs(g.shots[0].vy) < 0.25) // Allow the hand cannon's small random spread.
  run(g, 0.3, {})
  assert.ok(g.parcels.some((box) => box.dead))
})
