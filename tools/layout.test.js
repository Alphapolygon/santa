import assert from 'node:assert/strict'
import test from 'node:test'
import { levels, TILE } from '../src/levels.js'
import { Game } from '../src/game.js'
import { cell } from '../src/sectors.js'

// Check neighbouring floor heights near the seam. The two sides of the
// freight platform are traversable at different times in its cycle.
function explore(world, hasKey) {
  const todo = [[cell(world.player.x), cell(world.player.z)]]
  const seen = new Set()
  for (const [x, z] of todo) {
    const id = x + ',' + z
    if (seen.has(id)) continue
    seen.add(id)
    for (const [u, v] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const tile = world.tile(x + u, z + v)
      if ('#F'.includes(tile) || (!hasKey && tile === 'G')) continue
      const at = (t) => world.floor((x + u * t) * TILE, (z + v * t) * TILE)
      const step = Math.abs(at(0.501) - at(0.499))
      if (step > 0.31) {
        if (![tile, world.tile(x, z)].includes('U')) continue
        const platform = world.platforms[0]
        if (Math.abs(step - platform.upper) > 0.01) continue
      }
      todo.push([x + u, z + v])
    }
  }
  return seen
}

for (const [i, level] of levels.entries())
  test(level.name + ' has a reachable key and no disconnected rooms', () => {
    const game = new Game(i)
    for (const row of level.map) assert.equal(row.length, level.map[0].length)
    const id = (p) => cell(p.x) + ',' + cell(p.z)
    const start = explore(game, false)
    assert.ok(start.has(id(game.loot.find((item) => item.type === 'k'))))
    assert.ok(!start.has(id(game.lift)))
    const open = explore(game, true)
    assert.ok(open.has(id(game.lift)))
    assert.equal(open.size, level.map.join('').replace(/[F#]/g, '').length)
  })

test('all sixteen secret doors can be opened from a reachable face, and only by using it', () => {
  let found = 0
  for (const [stage] of levels.entries()) {
    const g = new Game(stage)
    for (const d of g.doors) if (d.type === 'G') d.open = 1
    const queue = [[cell(g.player.x), cell(g.player.z)]]
    const seen = new Set()
    const sides = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]
    for (const [x, z] of queue) {
      const id = x + ',' + z
      if (seen.has(id) || g.wall(x, z)) continue
      seen.add(id)
      for (const [u, v] of sides) queue.push([x + u, z + v])
    }
    const doors = g.doors.filter((d) => d.type === 'S')
    assert.equal(doors.length, 2)
    for (const d of doors) {
      const side = sides.find(([x, z]) => seen.has(d.i + x + ',' + (d.j + z)))
      assert.ok(side, g.level.name + ' has no approach to ' + d.i + ',' + d.j)
      const [x, z] = side
      const p = g.player
      p.x = d.x + x * (TILE * 0.5 + 0.43)
      p.z = d.z + z * (TILE * 0.5 + 0.43)
      p.yaw = Math.atan2(x, -z)
      g.use()
      assert.ok(!d.active)
      p.yaw += Math.PI
      assert.equal(g.touchedWall(), d)
      g.use()
      assert.ok(d.active, g.level.name + ' failed to open door')
      found++
    }
  }
  assert.equal(found, 16)
})
test('Black Choir accepts the two keys in either order and keeps the gate shut with just one', () => {
  for (const order of ['km', 'mk']) {
    const g = new Game(levels.findIndex((l) => l.moonLock))
    const gate = g.doors.find((d) => d.type === 'G')
    const reachable = explore(g, false)
    for (const type of order) {
      const key = g.loot.find((l) => l.type === type)
      assert.ok(reachable.has(cell(key.x) + ',' + cell(key.z)))
      Object.assign(g.player, { x: key.x, z: key.z })
      g.collect()
      Object.assign(g.player, { x: gate.x, z: gate.z + 2 })
      g.use()
      if (type === order[0]) {
        assert.ok(!gate.active)
        assert.equal(g.missingKey, type === 'm' ? 'STAR KEY' : 'MOON KEY')
      }
    }
    assert.equal(g.missingKey, null)
    assert.ok(gate.active)
  }
})
