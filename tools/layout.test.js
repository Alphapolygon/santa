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
