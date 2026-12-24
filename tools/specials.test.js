import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { levels, enemies, TILE } from '../src/levels.js'
import { detonate } from '../src/attacks.js'

function encounter(type) {
  const g = new Game()
  g.mode = 'play'
  const e = g.units[0]
  Object.assign(e, enemies[type], { type, x: g.player.x, z: g.player.z - 8, cooldown: 0 })
  g.units = [e]
  function advance(seconds) {
    for (let i = 0; i < Math.round(120 * seconds); i++) g.step(1 / 120, { turn: 0, forward: 0, right: 0 })
  }
  advance(0.025)
  assert.ok(e.wind > 0)
  return { e, g, p: g.player, advance }
}
test('all four new attacks are encountered in the campaign and chargers stay off decks', () => {
  const found = new Set()
  for (const [stage] of levels.entries())
    for (const enemy of new Game(stage).units) {
      if (enemy.attack) found.add(enemy.attack)
      if (enemy.deck) assert.notEqual(enemy.attack, 'charge')
    }
  assert.deepEqual(found, new Set(['chime', 'bomb', 'charge', 'seeker']))
})

test('Rimehart locks its heading, hits once and can be dodged or interrupted', () => {
  const a = encounter('r')
  a.advance(0.72)
  assert.ok(a.e.dash > 0)
  assert.equal(a.g.shots.length, 0)
  a.advance(0.54)
  assert.equal(a.e.dash, 0)
  assert.ok(a.p.hp < 100)
  const b = encounter('r')
  b.p.x += 2
  b.advance(1.38)
  assert.ok(b.e.z > b.p.z)
  assert.equal(b.p.hp, 100)
  const c = encounter('r')
  c.advance(1.09)
  c.g.swing()
  assert.equal(c.e.dash, 0)
  c.advance(0.3)
  assert.equal(c.p.hp, 100)
})
test('Ginger Bomber lobs a rising then falling shell at the original position', () => {
  const { g, p, advance } = encounter('g')
  p.x += 1.55
  advance(0.68)
  const b = g.shots[0]
  assert.equal(b.kind, 'bomb')
  assert.ok(b.vy > 0)
  advance(0.65)
  assert.ok(b.vy < 0)
  advance(0.37)
  assert.equal(g.shots.length, 0)
  assert.equal(g.flashes.length, 1)
  assert.ok(p.hp < 100)
})
test('a closed gate stops splash damage', () => {
  const { g, p } = encounter('g')
  const d = g.doors.find((d) => d.type === 'G')
  const y = g.ground(d) + 1
  p.x = d.x
  p.z = d.z + TILE * 0.5 + 0.36
  p.eye = g.ground(d)
  const point = { x: d.x, y, z: d.z - TILE * 0.5 - 0.01, vx: 0, vy: 0, vz: 0, damage: 16, tint: 0xff7530 }
  p.armor = 0
  detonate(g, point)
  assert.equal(p.hp, 100)
  d.open = 1
  detonate(g, point)
  assert.ok(p.hp < 100)
})
test('the witch spell turns at a bounded speed and stops tracking after 1.45 seconds', () => {
  const { g, p, advance } = encounter('W')
  advance(0.55)
  const b = g.shots[0]
  assert.equal(b.kind, 'seeker')
  p.x += 3
  advance(0.2)
  assert.ok(b.vx > 0 && b.vx <= 6.7 * Math.sin(0.23))
  b.steer = 0.01
  advance(0.03)
  const vx = b.vx
  p.x -= 4
  advance(0.2)
  assert.equal(b.vx, vx)
})
test('bell strike is delayed, dodgeable and cancelled by killing the caster', () => {
  const a = encounter('B')
  a.advance(0.95)
  assert.equal(a.p.hp, 100)
  a.advance(0.2)
  assert.ok(a.p.hp < 100)
  const b = encounter('B')
  b.p.x += 2.5
  b.advance(1.2)
  assert.equal(b.p.hp, 100)
  assert.equal(b.g.flashes.length, 1)
  const c = encounter('B')
  c.g.strike(c.e, 100, { x: c.e.x, y: 1, z: c.e.z })
  c.advance(1.2)
  assert.equal(c.g.flashes.length, 0)
  assert.equal(c.p.hp, 100)
})

test('a charging reindeer is stopped by a wall even if the player moves away', () => {
  const { g, e, p, advance } = encounter('r')
  // Aim into a corner to check both axes of the collision response.
  e.x = 7 * TILE
  e.z = 15 * TILE
  p.x = 10 * TILE
  e.aim = -Math.PI * 0.75
  e.dash = 1
  advance(0.25)
  assert.equal(e.dash, 0)
  assert.ok(e.recover > 0)
  assert.ok(!g.wall(Math.round(e.x / TILE), Math.round(e.z / TILE)))
})
test('a seeker cannot pass through the underside of a balcony', () => {
  const { g, e, p } = encounter('W')
  const deck = g.balconies[0]
  const point = deck.point(0, 0)
  Object.assign(p, point)
  Object.assign(e, point)
  g.bolt(e, deck.y + 0.15, 0, -12, { speed: 1, damage: 14, tint: e.color })
  const orb = g.shots[0]
  orb.kind = 'seeker'
  orb.steer = 1.45
  for (let i = 0; i < 30; i++) g.projectiles(1 / 120)
  assert.equal(g.shots.length, 0)
  assert.equal(p.hp, 100)
})
