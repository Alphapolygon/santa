// Specials run on the fixed simulation clock. The wind-up stores a snapshot,
// so charges, bombs and chimes can be sidestepped even at low frame rates.
const range = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const limit = (v, n) => Math.max(-n, Math.min(n, v))
export const chimeRadius = 2.15

export function prepareAttack(game, e) {
  const p = game.player
  e.target = { x: p.x, z: p.z, y: game.ground(p) }
  if (e.attack === 'charge' || e.attack === 'chime') {
    game.sound(p, 'gate', e, 0.45, e.attack === 'charge' ? 0.67 : 1.55)
  }
}

function lightBurst(g, point, tint, power) {
  g.flashes.push({ ...point, blastAt: g.time, tint })
  g.burst(point, tint, 42, power)
  g.sound(g.player, 'blast', point, 0.66, tint === 0x37ffe2 ? 1.55 : 0.88)
}

export function specialAttack(g, e, y) {
  const p = g.player,
    t = e.target,
    d = Math.max(0.35, range(t, e))
  switch (e.attack) {
    case 'charge':
      e.dash = Math.min(1.05, (d + 1.6) / 15)
      break
    case 'chime': {
      const point = { x: t.x, z: t.z, y: g.ground(t) + 0.36 }
      lightBurst(g, point, e.color, 1.4)
      if (range(p, t) <= chimeRadius && Math.abs(g.ground(p) - g.ground(t)) < 1.6 && g.visible(t, p))
        g.damage(e.damage, e)
      break
    }
    case 'bomb': {
      // Solve the arc for a fixed arrival time, limiting apex in low rooms.
      const duration = Math.min(1.45, 0.52 + d * 0.061)
      const apex = Math.max(0.1, Math.min(1.6, g.roof(e.x, e.z) - y - 0.34))
      const speed = d / duration,
        gravity = (8 * apex) / (duration * duration)
      const vertical = (t.y + 0.12 - y) / duration + gravity * duration * 0.5
      g.bolt(e, y, e.aim, vertical / speed, { speed, damage: e.damage, tint: e.color })
      Object.assign(g.shots.at(-1), { gravity, life: duration, kind: 'bomb' })
      break
    }
    case 'seeker':
      g.bolt(e, y, e.aim, (t.y + 0.96 - y) / d, { speed: 6.7, damage: e.damage, tint: e.color })
      Object.assign(g.shots.at(-1), { kind: 'seeker', steer: 1.45 })
      break
  }
}

export function chargeStep(g, e, dt) {
  const x = e.x,
    z = e.z,
    p = g.player
  e.dash = Math.max(0, e.dash - dt)
  g.move(e, Math.sin(e.aim) * dt * 15, -Math.cos(e.aim) * dt * 15)
  const hit = range(e, p) < e.radius + p.radius + 0.14 && g.visible(e, p)
  const stopped = Math.hypot(e.x - x, e.z - z) < dt * 14.99
  if (hit) g.damage(e.damage, e)
  if (stopped || hit || !e.dash) {
    e.dash = 0
    e.recover = 0.48
    e.flash = 0
    g.burst({ x: e.x, y: g.ground(e) + 0.45, z: e.z }, e.color, 19, 1.1)
    g.sound(p, 'hit', e, 0.52, 0.71)
  }
}

export function steer(g, b, dt) {
  const p = g.player
  dt = Math.min(b.steer, dt)
  b.steer -= dt
  const current = Math.atan2(b.vx, b.vz)
  const delta = Math.atan2(p.x - b.x, p.z - b.z) - current
  const angle = current + limit(Math.atan2(Math.sin(delta), Math.cos(delta)), dt * 1.14)
  const speed = Math.hypot(b.vx, b.vz)
  b.vx = speed * Math.sin(angle)
  b.vz = speed * Math.cos(angle)
  const desired = ((p.eye + 1 - b.y) * speed) / Math.max(1, range(p, b))
  b.vy += limit(desired - b.vy, dt * 6)
}

export function detonate(g, b, back = 0) {
  b.life = 0
  const p = g.player
  const point = { x: b.x - b.vx * back, y: b.y - b.vy * back, z: b.z - b.vz * back }
  point.y = Math.max(point.y, g.ground(point) + 0.16)
  lightBurst(g, point, b.tint, 1.7)
  const distance = Math.hypot(range(point, p), point.y - p.eye - 0.8)
  if (distance < 3.65 && g.visible(point, p, point.y, p.eye + 1))
    g.damage(Math.ceil(b.damage * Math.min(1, (3.65 - distance) / 2.5)), point)
}
