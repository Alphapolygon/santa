import { TILE } from './levels.js'

// The integral of 1/(1+u²+v²)^(3/2) over a rectangle on a unit cube face.
// Clip to a face before integrating so opposite faces and edge cells share
// 4π exactly, even for the nearest shell.
const corner = (u, v) => Math.atan2(u * v, Math.sqrt(1 + u * u + v * v))
export function cone(L, D, H) {
  const u0 = Math.max(-1, (D - 0.5) / L),
    u1 = Math.min(1, (D + 0.5) / L)
  const v0 = Math.max(-1, (H - 0.5) / L),
    v1 = Math.min(1, (H + 0.5) / L)
  return corner(u1, v1) - corner(u0, v1) - corner(u1, v0) + corner(u0, v0)
}

// [forward radiance, reverse radiance, transmittance]. Associative, ordered.
export function over(p, q) {
  return [q[0] + q[2] * p[0], p[1] + p[2] * q[1], p[2] * q[2]]
}

// For an emitting voxel at one end and a probe at the other, differentiating
// the pair energy removes the probe emission. Only over(p,q)[2] survives in
// the intervening segment. The sparse traversal can therefore skip empty
// emitter pairs, multiply transmission directly, and stop at opacity one.
const kernels = new Map()
function kernel(radius) {
  if (kernels.has(radius)) return kernels.get(radius)
  const result = []
  for (let L = 1; L <= radius; L++)
    for (let u = -L; u <= L; u++)
      for (let v = -L; v <= L; v++) {
        const path = []
        for (let i = 1; i < L; i++) {
          // Split half-cell ties evenly, independently on both transverse axes.
          const a = (i * u) / L,
            b = (i * v) / L
          const x = Math.ceil(a - 0.5),
            y = Math.ceil(b - 0.5)
          const dx = Math.floor(a + 0.5) - x,
            dy = Math.floor(b + 0.5) - y
          path.push(x, y, dx, dy)
        }
        result.push({ L, u, v, omega: cone(L, u, v) * 0.5, path: new Int16Array(path) })
      }
  kernels.set(radius, result)
  return result
}

export function fluence(size, opacity, emitters, radius) {
  const [nx, ny, nz] = size,
    strides = [1, nx, nx * ny]
  const energy = new Float32Array(nx * ny * nz)
  const stencil = kernel(radius)
  for (const { cell, power } of emitters) {
    const origin = cell[0] + nx * (cell[1] + ny * cell[2])
    energy[origin] += 4 * Math.PI * power
    for (let axis = 0; axis < 3; axis++) {
      const a = (axis + 1) % 3,
        b = (axis + 2) % 3
      const du = strides[a],
        dv = strides[b]
      for (const sign of [-1, 1]) {
        const ds = sign * strides[axis]
        const max = sign === 1 ? size[axis] - cell[axis] - 1 : cell[axis]
        for (const ray of stencil) {
          if (ray.L > max) break
          const x = cell[a] + ray.u,
            y = cell[b] + ray.v
          if (x < 0 || x >= size[a] || y < 0 || y >= size[b]) continue
          const target = origin + ds * ray.L + ray.u * du + ray.v * dv
          if (opacity[target] >= 1) continue
          let tr = 1,
            index = origin
          const path = ray.path
          for (let j = 0; j < path.length && tr > 0; j += 4) {
            index += ds
            const k = index + du * path[j] + dv * path[j + 1]
            const h = du * path[j + 2],
              v = dv * path[j + 3]
            const alpha =
              h || v ? (opacity[k] + opacity[k + h] + opacity[k + v] + opacity[k + h + v]) * 0.25 : opacity[k]
            tr *= 1 - alpha
          }
          energy[target] += power * ray.omega * tr
        }
      }
    }
  }
  return energy
}

// The vertical dimension uses the same voxel spacing as the horizontal axes.
// Explicit dark borders replace wraparound. That matters for long galleries.
export function bakeVolume(game, lamps) {
  const n = 5,
    pitch = TILE / n,
    minY = -3.2
  const size = [game.level.map[0].length * n, 20, game.level.map.length * n]
  const [nx, ny, nz] = size
  const opacity = new Float32Array(nx * ny * nz)
  const index = (x, y, z) => x + nx * (y + ny * z)
  for (let z = 0; z < nz; z++)
    for (let x = 0; x < nx; x++) {
      const X = (x + 0.5) * pitch - TILE / 2,
        Z = (z + 0.5) * pitch - TILE / 2
      const floor = game.floor(X, Z),
        roof = game.roof(X, Z)
      const i = Math.floor(x / n),
        j = Math.floor(z / n)
      const kind = game.tile(i, j)
      const solid = kind === '#' || kind === 'F'
      const lintel =
        kind === 'S' || kind === 'G' ? game.doorBottom(game.doors.find((d) => d.i === i && d.j === j)) : roof
      // Decks are 48 cm thick, thinner than a 64 cm probe. Snap their
      // mid-planes to the containing layer so a deck can never fall between
      // two probe centres and let an entire column of light pass through.
      for (const deck of game.balconies) {
        if (!deck.contains(X, Z)) continue
        const layer = Math.floor((deck.y - 0.24 - minY) / pitch)
        if (layer >= 0 && layer < ny) opacity[index(x, layer, z)] = 1
      }
      for (let y = 0; y < ny; y++) {
        const Y = minY + (y + 0.5) * pitch
        if (solid || Y < floor || Y >= roof || Y >= lintel) opacity[index(x, y, z)] = 1
      }
    }
  const sources = [[], []]
  for (const l of lamps) {
    const cell = [Math.floor((l.u + 0.5) * n), Math.floor((l.y - minY) / pitch), Math.floor((l.v + 0.5) * n)]
    if (!opacity[index(...cell)]) sources[+l.cold].push({ cell, power: l.power ?? 1 })
  }
  const hot = fluence(size, opacity, sources[0], 14)
  const frost = fluence(size, opacity, sources[1], 14)
  const data = new Uint8Array(opacity.length * 4)
  // Bounded encoding preserves near-lamp highlights without half-float support.
  for (let i = 0; i < opacity.length; i++) {
    data[4 * i] = Math.round((255 * hot[i]) / (0.027 + hot[i]))
    data[4 * i + 1] = Math.round((255 * frost[i]) / (0.033 + frost[i]))
    data[4 * i + 2] = opacity[i] ? 0 : 255
    data[4 * i + 3] = 255
  }
  return { data, size, minY, pitch }
}
