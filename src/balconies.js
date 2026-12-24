import { TILE } from './levels.js'

const normals = { E: [1, 0], W: [-1, 0], N: [0, -1], S: [0, 1] }

// Balcony centres are in map cells. Dimensions and deck heights are metres.
// Both the renderer and the simulation use the same local (along, out) basis.
export function makeBalconies(level) {
  return (level.balconies ?? []).map(([i, j, face, type, y, width = 5.8, depth = 3.12]) => {
    const [nx, nz] = normals[face]
    function point(along, out) {
      return { x: i * TILE + out * nx + along * nz, z: j * TILE + out * nz - along * nx }
    }
    const sizeX = nx ? depth : width,
      sizeZ = nx ? width : depth
    return {
      i,
      j,
      y,
      nx,
      nz,
      type,
      width,
      depth,
      point,
      contains(x, z) {
        return Math.abs(x - i * TILE) <= sizeX * 0.5 && Math.abs(z - j * TILE) <= sizeZ * 0.5
      },
    }
  })
}

export function buildBalconies(game, block, lamps) {
  for (const deck of game.balconies) {
    const { y, nx, point, width, depth } = deck
    const front = depth / 2
    const piece = (material, u, v, h, w, d, thickness) => {
      const { x, z } = point(u, v)
      block(material, x, y + h, z, nx ? d : w, thickness, nx ? w : d)
    }
    piece('arch', 0, 0, -0.24, width, depth, 0.48)
    piece('trim', 0, 0, -0.44, width + 0.21, depth + 0.19, 0.13)
    piece('trim', 0, 0, -0.055, width + 0.14, depth + 0.15, 0.11)
    if (width > 10) {
      for (const side of [-1, 1]) {
        for (let i = 2; i < width * 0.5; i += 0.57)
          piece('trim', i * side, front - 0.05, 0.38, 0.085, 0.1, 0.76)
        const run = width * 0.5 - 1.85
        piece('trim', side * (1.85 + run * 0.5), front - 0.05, 0.8, run, 0.18, 0.13)
        for (let j = 2; j < width * 0.5; j += 3.1) {
          piece('arch', side * j, front - 0.08, 0.48, 0.39, 0.39, 1)
          piece('trim', side * j, front - 0.08, 1.02, 0.52, 0.52, 0.12)
          for (const d of [1, -1]) piece('arch', side * j, front * d, -0.35, 0.76, 0.32, 0.88)
          if (j < 2.1) {
            const { x, z } = point(side * j, front - 0.1)
            lamps.push({ u: x / TILE, v: z / TILE, y: y + 2.17, cold: true })
          }
        }
      }
    }
    // Open balustrade with a firing slit and paired stepped corbels.
    for (const s of [-1, 1]) {
      const flank = s * (width * 0.5 - 0.19)
      piece('pillar', flank, 0, 0.67, 0.105, depth, 0.12)
      for (let k = 0; k < 4; k++) piece('pillar', flank, front - 0.17 - k * 0.87, 0.32, 0.115, 0.115, 0.65)
      piece('arch', flank, front - 0.14, 0.51, 0.37, 0.37, 1.02)
      piece('trim', flank, front - 0.14, 1.04, 0.5, 0.5, 0.16)
      piece('trim', flank * 0.8, front, 0.66, width * 0.2, 0.125, 0.11)
      for (let k = 0; k < 3; k++) {
        piece('arch', flank * 0.8, -0.4 - k * 0.29, -0.58 - k * 0.17, 0.42, depth * 0.72 - k * 0.58, 0.18)
        piece('pillar', flank - s * (k + 1) * 0.27, front, 0.315, 0.095, 0.105, 0.63)
      }
      const { x, z } = point(flank, front - 0.14)
      lamps.push({ u: x / TILE, v: z / TILE, y: y + 2.18, cold: deck.nx < 0 || deck.nz < 0, power: 1.55 })
    }
  }
}
