import test from 'node:test'
import assert from 'node:assert/strict'
import { weapons, owns, takeWeapon, chain } from '../src/arsenal.js'
import { Game } from '../src/game.js'
import { Campaign, nextFloor } from '../src/campaign.js'
import { savedFloor, storeFloor } from '../src/checkpoint.js'
import { demoRun } from '../src/demo.js'
import { levels } from '../src/levels.js'
import { play, routes } from './replay.js'

function setup(slot) {
  const g = new Game(),
    p = g.player
  g.mode = 'play'
  g.units = g.units.slice(0, 2)
  g.units.forEach((e, i) =>
    Object.assign(e, { x: p.x, z: p.z - 4 - 4 * i, hp: 180, height: 2, radius: 0.48, cooldown: 10 }),
  )
  takeWeapon(g, slot)
  g.fire()
  return g
}
function tick(g, n) {
  for (let i = 0; i < n; i++) g.projectiles(1 / 120)
}
test('each floor contains a reachable weapon, two copies of each across the game', () => {
  const found = []
  for (const [i] of levels.entries()) {
    const g = play(i, routes[i], 95)
    const item = g.loot.find((l) => l.type === 'weapon')
    assert.ok(item.taken, g.level.name)
    assert.ok(owns(g.player, item.index))
    found.push(item.index)
  }
  assert.deepEqual(found, [2, 3, 4, 5, 2, 3, 4, 5])
})
test('Peppermint Mill reflects a round once from a stone wall', () => {
  const g = setup(2),
    b = g.shots[0]
  g.units = []
  b.vz *= -1
  tick(g, 16)
  assert.ok(b.bounced && b.vz < 0)
  tick(g, 180)
  assert.equal(g.shots.length, 0)
})
test('Polar Lance pierces and freezes both targets, dealing damage once per enemy', () => {
  const g = setup(3)
  tick(g, 25)
  for (const e of g.units) {
    assert.equal(e.hp, 180 - weapons[3].damage)
    assert.ok(e.frozen > 0)
    const z = e.z
    g.think(e, 1 / 120)
    assert.equal(e.z, z)
  }
})
test('Tinsel Coil jumps from one opponent to another once, without penetrating walls', () => {
  const a = setup(4)
  tick(a, 11)
  assert.equal(a.arcs.length, 2)
  assert.equal(a.units[0].hp, 132)
  assert.equal(a.units[1].hp, 143)
  const b = setup(4)
  const gate = b.doors.find((d) => d.type === 'G')
  b.units.forEach((e, i) => Object.assign(e, { x: gate.x, z: gate.z + (i ? 2 : -2) }))
  chain(b, b.shots[0], b.units[0])
  assert.equal(b.units[1].hp, 180)
  gate.open = 1
  chain(b, b.shots[0], b.units[0])
  assert.equal(b.units[1].hp, 143)
})
test('Starfall creates a firework, with damage falling off from its center', () => {
  const g = setup(5)
  tick(g, 25)
  assert.ok(g.sparks.length >= 180)
  assert.equal(g.flashes.length, 1)
  assert.ok(g.units[0].hp < g.units[1].hp && g.units[1].hp < 180)
  assert.equal(g.player.hp, 100)
})
test('switching, empty reserves, refills, old saves and new saves', () => {
  const g = new Campaign().enter()
  g.equip(5)
  assert.equal(g.player.weapon, 0)
  takeWeapon(g, 3)
  takeWeapon(g, 5)
  g.cycle(-1)
  assert.equal(g.player.weapon, 3)
  g.player.ice = 0
  g.fire()
  assert.equal(g.player.weapon, 5)
  const ammo = g.loot.find((l) => l.type === 'a')
  Object.assign(g.player, { x: ammo.x, z: ammo.z })
  g.collect()
  assert.ok(g.player.ice > 0 && g.player.mint === -1)
  const store = {
    setItem(k, v) {
      this.value = v
    },
    getItem() {
      return this.value
    },
  }
  g.mode = 'won'
  const save = nextFloor(g)
  storeFloor(save, store)
  const restored = new Campaign(undefined, savedFloor(store)).enter()
  assert.equal(restored.player.weapon, 5)
  assert.equal(restored.player.star, g.player.star)
  assert.equal(restored.player.ice, g.player.ice)
  save.inventory.weapon = 0
  for (const w of weapons.slice(2)) delete save.inventory[w.slot]
  storeFloor(save, store)
  assert.equal(savedFloor(store).inventory.ice, -1)
})
test('the menu plays each route, picks up and fires its featured weapon', () => {
  for (let i = 0; i < 4; i++) {
    const { game, step } = demoRun(i)
    const gun = game.loot.find((l) => l.type === 'weapon')
    let done = false
    for (let j = 0; j < 120 * 31 && !done; j++) done = step(1 / 120)
    assert.ok(done && game.kills > 0 && gun.taken, game.level.name)
    assert.equal(game.firedWeapon, gun.index, game.level.name)
  }
})
