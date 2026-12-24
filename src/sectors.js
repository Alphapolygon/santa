import { TILE } from './levels.js'

export const cell = (n) => Math.floor(n / TILE + 0.5)
export const RISERS = 8

// Each zone is an inclusive rectangle in map coordinates. Later zones override
// earlier ones. Stair direction is the direction from the starting height to end.
export function sectors(level) {
  return level.map.map((row, j) =>
    [...row].map((symbol, i) => {
      const data = { base: 0, top: 0, roof: 4.2, dir: null }
      for (const [x0, z0, x1, z1, start, end = start, dir = null, roof] of level.zones) {
        if (i < x0 || j < z0 || i > x1 || j > z1) continue
        Object.assign(data, { base: start, top: end, dir, roof: roof ?? Math.max(start, end) + 4.2 })
      }
      return data
    }),
  )
}

export function elevation(zone, x, z) {
  if (!zone || !zone.dir) return zone?.base ?? 0
  const axis = zone.dir === 'N' || zone.dir === 'S' ? z : x
  const f = axis / TILE + 0.5 - Math.floor(axis / TILE + 0.5)
  const t = zone.dir === 'N' || zone.dir === 'W' ? 1 - f : f
  return zone.base + ((zone.top - zone.base) * Math.min(RISERS, Math.floor(t * RISERS) + 1)) / RISERS
}
