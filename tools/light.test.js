import test from 'node:test'
import assert from 'node:assert/strict'
import { over, cone, fluence, bakeVolume } from '../src/fluence.js'
import { Game } from '../src/game.js'
import { TILE } from '../src/levels.js'

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' ≠ ' + b)

test('six cones partition the sphere at every tested distance', () => {
  for (let L = 1; L <= 16; L++) {
    let sum = 0
    for (let i = -L; i <= L; i++) for (let j = -L; j <= L; j++) sum += 6 * cone(L, i, j)
    close(sum, 4 * Math.PI)
  }
})
test('over composes near and far emission in opposite directions', () => {
  const a = [1, 0.5, 0.75],
    b = [0.2, 0.3, 0.25],
    c = [0.1, 0.4, 0.5]
  const x = over(a, over(b, c)),
    y = over(over(a, b), c)
  for (let i = 0; i < 3; i++) close(x[i], y[i])
  close(x[0], 0.1 + 0.5 * (0.2 + 0.25))
  close(x[1], 0.5 + 0.75 * (0.3 + 0.25 * 0.4))
})
test('vertical and horizontal rays agree and transmission factors multiply', () => {
  const size = [9, 9, 9],
    opacity = new Float32Array(729)
  const at = (x, y, z) => x + 9 * (y + 9 * z)
  const bake = () => fluence(size, opacity, [{ cell: [4, 4, 4], power: 1 }], 4)
  const clear = bake()
  close(clear[at(4, 4, 4)], 4 * Math.PI)
  close(clear[at(4, 4, 1)], clear[at(1, 4, 4)])
  close(clear[at(4, 1, 4)], clear[at(1, 4, 4)])
  opacity[at(3, 4, 4)] = 0.5
  opacity[at(2, 4, 4)] = 0.25
  const tinted = bake()
  close(tinted[at(1, 4, 4)], 0.375 * clear[at(1, 4, 4)])
  opacity[at(3, 4, 4)] = 1
  close(bake()[at(1, 4, 4)], 0)
})
test('an actual door blocks a torch on the far side until it opens', () => {
  const g = new Game(),
    gate = g.doors.find((d) => d.type === 'G')
  const lamp = [{ u: gate.i, v: gate.j - 1, y: g.ground(gate) + 2, cold: false }]
  const sample = () => {
    const {
      size: [w, h],
      minY,
      pitch,
      data,
    } = bakeVolume(g, lamp)
    const x = Math.floor((gate.x + TILE / 2) / pitch)
    const y = Math.floor((lamp[0].y - minY) / pitch)
    const z = Math.floor((gate.z + TILE * 1.5) / pitch)
    return data[4 * (x + w * (y + h * z))]
  }
  assert.equal(sample(), 0)
  gate.open = 0.55
  assert.ok(sample() > 0)
  assert.ok(g.wall(gate.i, gate.j))
  assert.equal(g.wall(gate.i, gate.j, g.ground(gate) + 1), false)
  assert.equal(g.wall(gate.i, gate.j, g.ground(gate) + 3), true)
  lamp[0].y = g.ground(gate) + 3
  assert.equal(sample(), 0)
  gate.open = 1
  assert.ok(sample() > 0)
})

test('fallback updates the 3D texture once per gate visibility change', async () => {
  const { lightUpdates } = await import('../src/light-updates.js')
  const g = new Game(),
    lamps = [{ u: 9, v: 4, y: 3.4, cold: false }]
  const source = bakeVolume(g, lamps)
  const texture = { image: { data: source.data.slice() }, needsUpdate: false }
  const job = lightUpdates(g, lamps, texture)
  const d = g.doors.find((d) => d.type === 'G')
  d.open = 0.12
  job.update()
  assert.equal(texture.needsUpdate, false)
  d.open = 1
  job.update()
  assert.equal(texture.needsUpdate, true)
  assert.ok(texture.image.data.some((value, i) => value !== source.data[i]))
  texture.needsUpdate = false
  job.update()
  assert.equal(texture.needsUpdate, false)
  job.stop()
})

test('sparse fluence matches half the numerical energy derivative on a 3D slice', () => {
  // Pair offsets have a unique major axis here. One source ray goes through
  // a half-opaque voxel, and another lands exactly between two voxels.
  const size = [7, 7, 7],
    op = new Float32Array(343)
  const at = (x, y, z) => x + 7 * (y + 7 * z)
  const lamps = [
    { cell: [0, 2, 2], power: 1.75 },
    { cell: [3, 5, 4], power: 0.9 },
  ]
  op[at(2, 3, 3)] = 0.5
  op[at(3, 4, 4)] = 0.75
  const p = at(3, 3, 3)
  const pairEnergy = (e) => e * (1.75 * cone(3, 1, 1) * 0.5 + (0.9 * cone(2, 1, 0) * (0.25 + 1)) / 2)
  const eps = 1e-5
  const derivative = (pairEnergy(eps) - pairEnergy(-eps)) / (2 * eps)
  close(fluence(size, op, lamps, 4)[p], derivative / 2)
})
test('every balcony intercepts a vertical ray even between voxel centres', () => {
  for (let stage = 0; stage < 8; stage++) {
    const g = new Game(stage)
    const {
      size: [w, h],
      minY,
      pitch,
      data,
    } = bakeVolume(g, [])
    for (const deck of g.balconies) {
      const center = deck.point(0, 0)
      const x = Math.floor((center.x + TILE / 2) / pitch)
      const z = Math.floor((center.z + TILE / 2) / pitch)
      const y = Math.floor((deck.y - 0.24 - minY) / pitch)
      const open = (layer) => data[(x + w * (layer + h * z)) * 4 + 2]
      assert.equal(open(y), 0, g.level.name)
      assert.equal(open(y - 1), 255, g.level.name)
      assert.equal(open(y + 1), 255, g.level.name)
    }
  }
})
