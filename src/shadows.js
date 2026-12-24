import * as T from '../vendor/three.webgpu.min.js'
import { paint } from './art.js'
import { TILE } from './levels.js'
import { options } from './options.js'

// Project alpha masks in world space. A receiver can be on a stair riser,
// a wall or the ground. Intersect its ray toward the key light with the
// upright plane at the actor. Atlas slots follow the nearest visible actors.
const slots = 6
const resolution = 64
export function castShadows(game, lamps) {
  const { c, p } = paint(resolution * slots, resolution)
  p.imageSmoothingEnabled = false
  const atlas = new T.CanvasTexture(c)
  atlas.magFilter = atlas.minFilter = T.LinearFilter
  atlas.generateMipmaps = false
  const { positionWorld, texture, vec2, float, uniform } = T.TSL
  const bodies = Array.from({ length: slots }, () => ({
    base: uniform(new T.Vector4(0, 0, 0, 1)),
    beam: uniform(new T.Vector4(1, 0, 1, 1)),
    strength: uniform(0),
    last: null,
  }))
  let shade = float(1)
  bodies.forEach(({ base, beam, strength }, index) => {
    const rel = positionWorld.sub(base.xyz)
    const along = rel.xz.dot(beam.xy)
    const scale = along.max(0).mul(beam.w).add(1).mul(base.w)
    const across = rel.x.mul(beam.y).sub(rel.z.mul(beam.x))
    const u = across.div(scale).add(0.5)
    const v = rel.y.add(along.mul(beam.z)).div(scale)
    const coords = vec2(u.clamp(0.01, 0.99).add(index).div(slots), v.clamp(0.01, 0.99))
    const mask = texture(atlas, coords).a
    const edge = u.sub(0.5).abs().max(v.sub(0.5).abs())
    const coverage = float(1).sub(edge.smoothstep(0.475, 0.5))
    const falloff = along.smoothstep(-0.05, 0.07).mul(float(1).sub(along.smoothstep(1.7, 6.6)))
    shade = shade.mul(float(1).sub(mask.mul(strength).mul(coverage).mul(falloff)))
  })
  const sources = lamps.map((l) => ({ x: l.u * TILE, z: l.v * TILE, y: l.y, power: l.power ?? 1 }))
  const keyLights = new WeakMap()
  function update(time) {
    const player = game.player
    const score = (o) => {
      const dx = o.x - player.x,
        dz = o.z - player.z
      const front = dx * Math.sin(player.yaw) - dz * Math.cos(player.yaw)
      return dx * dx + dz * dz + (front < -1 ? 130 : 0) + (o.deck ? 50 : 0)
    }
    const actors = game.units.filter((e) => e.dead < 0.36 && score(e) < 625)
    actors.sort((a, b) => score(a) - score(b))
    const active = game.shots.filter((b) => !b.friendly).concat(game.flashes)
    for (const box of game.parcels) if (box.dead && game.time - box.blastAt < 0.4) active.push(box)
    for (let i = 0; i < slots; i++) {
      const slot = bodies[i],
        e = actors[i]
      if (!e) {
        slot.strength.value = 0
        continue
      }
      const art = e.obj.material.map.image
      if (art !== slot.last) {
        p.clearRect(i * resolution, 0, resolution, resolution)
        p.drawImage(art, i * resolution, 0, resolution, resolution)
        slot.last = art
        atlas.needsUpdate = true
      }
      const floor = game.ground(e)
      let best = 0
      let x = 0.55,
        z = -0.83,
        y = 3
      const choose = (source, power) => {
        const { x: sx, y: sy, z: sz } = source
        const dx = e.x - sx,
          dz = e.z - sz
        const s = power / (1 + dx * dx + dz * dz + (sy - floor - 1) ** 2)
        if (s < best || dx * dx + dz * dz < 0.04 || dx * dx + dz * dz > 196) return
        if (!game.visible(e, source, floor + e.height * 0.56, sy)) return
        best = s
        x = dx
        z = dz
        y = sy - floor
      }
      // Re-evaluate the stationary lights at 10 Hz. Moving lights still get
      // a fresh visibility ray every frame, including across moving doors.
      let key = keyLights.get(e)
      if (!key || game.time >= key.until) {
        let lamp = null
        for (const light of sources) {
          const previous = best
          choose(light, light.power)
          if (best > previous) lamp = light
        }
        key = { lamp, until: game.time + 0.1 }
        keyLights.set(e, key)
      } else if (key.lamp) choose(key.lamp, key.lamp.power)
      for (const b of active) choose(b, b.blastAt === undefined ? 2.3 : 12)
      if (!options.dim && game.kick > 0)
        choose({ x: player.x, y: player.eye + 1.4, z: player.z }, 14 * game.kick ** 3)
      const dist = Math.hypot(x, z)
      const wobble = Math.sin(time * 6 + e.seed) * 0.023
      // Regularise very low light sources so shadows have a finite reach.
      slot.base.value.set(e.x, floor, e.z, e.height)
      slot.beam.value.set(
        x / dist,
        z / dist,
        Math.max(y, e.height * 0.82) / Math.max(dist, 1.3) + wobble,
        1 / Math.max(1.3, dist),
      )
      slot.strength.value = Math.min(0.81, best * 19) * Math.max(0, 1 - e.dead / 0.36)
    }
  }
  return { shade: shade.max(0.13), update, dispose: () => atlas.dispose() }
}
