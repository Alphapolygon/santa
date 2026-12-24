export const weapons = [
  {
    name: 'Jingle Gun',
    slot: 'ammo',
    delay: 0.17,
    count: 1,
    damage: 22,
    speed: 52,
    spread: 0.009,
    tint: 0xffae38,
  },
  {
    name: 'Yuleshot',
    slot: 'shells',
    delay: 0.72,
    count: 9,
    damage: 15,
    speed: 46,
    spread: 0.135,
    tint: 0xff6c28,
  },
  {
    name: 'Peppermint Mill',
    slot: 'mint',
    stock: 96,
    refill: 36,
    delay: 0.075,
    count: 1,
    damage: 14,
    speed: 43,
    spread: 0.018,
    tint: 0xff3559,
    sound: 'cannon',
    pitch: 1.55,
  },
  {
    name: 'Polar Lance',
    slot: 'ice',
    stock: 20,
    refill: 7,
    delay: 0.54,
    count: 1,
    damage: 64,
    speed: 60,
    spread: 0,
    tint: 0x5beaff,
    sound: 'ice',
    pitch: 1.27,
  },
  {
    name: 'Tinsel Coil',
    slot: 'coil',
    stock: 24,
    refill: 8,
    delay: 0.43,
    count: 1,
    damage: 48,
    speed: 60,
    spread: 0,
    tint: 0x67ff95,
    sound: 'ice',
    pitch: 1.7,
  },
  {
    name: 'Starfall',
    slot: 'star',
    stock: 10,
    refill: 4,
    delay: 0.86,
    count: 1,
    damage: 140,
    speed: 23,
    spread: 0,
    tint: 0xff9f23,
    sound: 'blast',
    pitch: 0.8,
  },
]
export const specials = weapons.slice(2)
// Zero is an empty magazine. A negative reserve means the weapon has not been found.
export function owns(p, index) {
  return index === 0 || (index === 1 ? p.gun : !!weapons[index] && p[weapons[index].slot] >= 0)
}
export function reserves(p) {
  return Object.fromEntries(specials.map(({ slot }) => [slot, p[slot] ?? -1]))
}
export function restock(p) {
  for (const w of specials) if (p[w.slot] >= 0) p[w.slot] = Math.min(250, p[w.slot] + w.refill)
}
export function takeWeapon(game, index) {
  const p = game.player,
    w = weapons[index],
    fresh = !owns(p, index)
  p[w.slot] = Math.min(250, Math.max(0, p[w.slot]) + w.stock)
  if (fresh) game.equip(index)
  return fresh ? index + 1 + ' / ' + w.name : w.name + ' ammo'
}

const center = (g, e) => ({ x: e.x, y: g.ground(e) + e.height * 0.53, z: e.z })
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
export function arc(g, from, to) {
  g.arcs.push({ from, to, until: g.time + 0.16 })
}
export function chain(g, b, first) {
  const seen = new Set([first])
  let origin = center(g, first)
  for (let hop = 1; hop <= 3; hop++) {
    let near,
      end,
      reach = 6.9
    for (const enemy of g.units) {
      if (enemy.dead || seen.has(enemy)) continue
      const candidate = center(g, enemy),
        d = dist(candidate, origin)
      if (d >= reach || !g.visible(origin, candidate, origin.y, candidate.y)) continue
      near = enemy
      reach = d
      end = candidate
    }
    if (!near) break
    seen.add(near)
    arc(g, origin, end)
    g.strike(near, Math.round(b.damage * 0.78 ** hop), end)
    g.burst(end, b.tint, 11, 1.3)
    origin = end
  }
}

export function celebrate(g, b, point) {
  b.life = 0
  g.sound(g.player, 'blast', point, 0.76, 1.2)
  g.flashes.push({ ...point, blastAt: g.time, tint: 0xff932d })
  const colors = [0xff2856, 0xffd544, 0x24ffb7, 0xf685ff, 0xfff4b2]
  // A shell breaks into spokes. Each spoke leaves a string of sparks.
  for (let i = 0; i < 36; i++) {
    const angle = i * 2.39996,
      up = 1 - (2 * (i + 0.5)) / 36,
      flat = Math.sqrt(1 - up * up)
    for (let k = 1; k <= 5; k++) {
      const v = k * 1.95
      g.sparks.push({
        x: point.x,
        y: point.y,
        z: point.z,
        vx: flat * v * Math.sin(angle),
        vz: flat * v * Math.cos(angle),
        vy: up * v + 2.6,
        life: 0.36 + k * 0.079,
        size: 0.03 + k * 0.012,
        tint: k === 5 ? 0xfff8d1 : colors[i % 5],
      })
    }
  }
  for (const e of g.units) {
    if (e.dead) continue
    const c = center(g, e),
      d = dist(point, c)
    if (d < 5.4 && g.visible(point, c, point.y, c.y))
      g.strike(e, Math.ceil(b.damage * Math.min(1, (5.4 - d) / 4)), c)
  }
  for (const box of g.parcels) {
    const c = center(g, box)
    if (!box.dead && dist(point, c) < 4 && g.visible(point, c, point.y, c.y)) g.explode(box)
  }
}

export function specialImpact(g, b, point, normal) {
  if (b.kind === 'star') {
    celebrate(g, b, point)
    return true
  }
  if (b.kind === 'mint' && !b.bounced && normal) {
    b.bounced = true
    if (normal.nx) b.vx *= -1
    if (normal.nz) b.vz *= -1
    if (normal.ny) b.vy *= -1
    Object.assign(b, point)
    b.tint = 0x65ffca
    g.burst(point, 0xff3858, 12, 1.25)
    return true
  }
  if (b.kind === 'coil') arc(g, b.origin, point)
  return false
}

export function hitMonster(g, b, e) {
  if (b.kind === 'star') return celebrate(g, b, b)
  g.strike(e, b.damage, b)
  if (b.kind === 'ice') {
    b.pierced.add(e)
    e.frozen = e.boss ? 0.25 : 1.6
    e.wind = 0
    e.dash = 0
    g.burst(b, 0x78edff, 20, 1.45)
    return
  }
  if (b.kind === 'coil') {
    arc(g, b.origin, center(g, e))
    chain(g, b, e)
  }
  b.life = 0
}
