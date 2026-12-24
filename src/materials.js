import { palette } from './palettes.js'
import { castShadows } from './shadows.js'
import { options } from './options.js'
import { lightUpdates } from './light-updates.js'
import { iceArt, windowLight } from './vault.js'
import { iron } from './foundry.js'
import * as T from '../vendor/three.webgpu.min.js'
import { paint, texture, random } from './art.js'

// shader-art-coding, noise.glsl. Port the lattice interpolation to Three TSL
// and use its unsigned PCG hash instead of GLSL bit casts. Keep grain separate
// from the trim, lettering and rivets painted in the original tile coordinates.
function valueNoise(point) {
  const { mix, hash } = T.TSL
  const i = point.floor(),
    f = point.fract()
  const u = f
    .mul(f)
    .mul(f)
    .mul(f.mul(f.mul(6).sub(15)).add(10))
  const id = i.x.add(2048).add(i.y.add(2048).mul(4096))
  const lower = mix(hash(id), hash(id.add(1)), u.x)
  const upper = mix(hash(id.add(4096)), hash(id.add(4097)), u.x)
  return mix(lower, upper, u.y)
}

function noise(p, rng, density) {
  const { width: w, height: h } = p.canvas
  for (let i = 0; i < w * h * density; i++) {
    p.fillStyle = rng() > 0.5 ? '#07082532' : '#e5e9ff1a'
    p.fillRect(Math.floor(w * rng()), Math.floor(h * rng()), Math.ceil(rng() * 3), 1)
  }
}

function pattern(kind, moonLock) {
  if (['frost', 'glass', 'clock', 'night'].includes(kind)) return iceArt(kind)
  if (['furnace', 'iron', 'track', 'grate'].includes(kind)) return iron(kind)
  const { c, p, rect, line, poly, oval } = paint(128),
    rng = random()
  const floor = kind === 'floor' || kind === 'rug'
  rect('#170f23', 0, 0, 128, 128)
  const stone = floor
    ? ['#59556d', '#625e77', '#6e6984', '#5b5875']
    : ['#58455b', '#654453', '#674555', '#754957', '#564256']
  const height = floor ? 32 : 16
  for (let y = 0; y < 128; y += height) {
    for (let x = -((y / height) % 2) * 16; x < 128; x += 32) {
      rect('#36273d', x, y, 31, height - 1)
      rect(stone[Math.floor(rng() * stone.length)], x + 1, y + 1, 29, height - 4)
      rect('#d8b8cf60', x + 2, y, 27, 1)
      rect('#a588a251', x + 1, y + 1, 1, height - 4)
      for (let i = 0; i < 18; i++)
        rect(
          rng() > 0.6 ? '#11112a24' : '#ffffff09',
          x + 2 + rng() * 23,
          y + 2 + rng() * (height - 6),
          rng() * 6,
          1,
        )
      if (rng() < 0.3) {
        line('#33263b99', x + 20, y + height - 2, x + 16, y + height - 6)
        line('#33263b99', x + 16, y + height - 6, x + 18, y + height - 9)
      }
    }
  }
  if (kind === 'wall') {
    // Wrought-iron footing and carved raised cornice.
    for (const y of [8, 111]) {
      rect('#1a1529', 0, y, 128, 14)
      rect('#44354a', 0, y + 3, 128, 8)
      rect('#97707a', 0, y + 2, 128, 1)
      rect('#90502b', 0, y + 6, 128, 3)
      rect('#f1a94d', 0, y + 6, 128, 1)
      for (let i = 0; i < 128; i += 32) {
        rect('#231e34', i, y + 1, 9, 12)
        rect('#604255', i + 1, y + 2, 7, 9)
        rect('#ffd478', i + 3, y + 4, 3, 3)
        rect('#b1633c', i + 3, y + 6, 3, 2)
      }
    }
    rect('#2f2536', 0, 0, 128, 8)
    rect('#6b5253', 0, 4, 128, 4)
    rect('#9f8275', 0, 7, 128)
  }
  if (kind === 'roof') {
    for (let i = 0; i < 64; i += 8) {
      rect('#261c2c', i, i, 128 - 2 * i, 128 - 2 * i)
      rect(i < 8 ? '#332738' : '#4b3540', i + 1, i + 1, 126 - i * 2, 126 - i * 2)
      rect('#876153', i + 2, i + 1, 124 - i * 2, 2)
      rect('#503943', i + 2, i + 3, 2, 122 - i * 2)
      rect('#251927', i + 3, 125 - i, 122 - i * 2, 2)
    }
    for (let x = 28; x <= 100; x += 8) {
      rect('#1a1424', x, 27, 6, 74)
      rect('#5c4243', x, 27, 2, 74)
      rect('#ae7f53', x, 28, 2, 2)
      rect('#ae7f53', x, 98, 2, 2)
    }
    for (let y = 0; y < 128; y += 16)
      for (let x = 0; x < 128; x += 16)
        if (y === 0 || y === 112 || x === 0 || x === 112) rect('#ab7555', x + 6, y + 6, 3, 3)
  }
  if (kind === 'pillar' || kind === 'trim') {
    for (let x = 0; x < 128; x += 16) {
      rect('#170f1d', x, 0, 16, 128)
      rect('#603c3c', x + 2, 0, 12, 128)
      rect('#875444', x + 3, 0, 5, 128)
      rect('#ab7761', x + 4, 0, 1, 128)
      rect('#36242f', x + 11, 0, 2, 128)
    }
    for (const y of [0, 14, 100, 114]) {
      rect('#211524', 0, y, 128, 14)
      rect('#643b34', 0, y + 1, 128, 10)
      rect('#e0a265', 0, y + 1, 128, 2)
      rect('#996343', 0, y + 4, 128, 4)
      for (let x = 0; x < 128; x += 16) {
        rect('#38212b', x + 3, y + 3, 7, 7)
        rect('#c08a64', x + 4, y + 3, 5, 5)
        rect('#ffdb91', x + 4, y + 3, 3, 2)
      }
    }
  }
  if (kind === 'lift') {
    rect('#221829', 0, 0, 128, 128)
    for (let i = 0; i < 128; i += 8) rect('#56596a', 3, i + 1, 122, 4)
    for (const y of [1, 116])
      for (let x = 0; x < 128; x += 16) {
        line('#deb244', x, y, x + 8, y + 7, 4)
      }
    for (const y of [44, 64, 84]) {
      line('#46ecb4', 36, y - 14, 60, y, 6)
      line('#46ecb4', 60, y, 84, y - 14, 6)
    }
  }
  if (kind === 'rug') {
    rect('#5b182f', 12, 0, 104, 128)
    rect('#882237', 16, 0, 96, 128)
    for (const x of [17, 27, 100, 110]) rect('#e18b3b', x, 0, 1, 128)
    for (let y = 0; y < 128; y += 16)
      for (const x of [22, 105]) {
        poly('#ffb655', x, y, x + 3, y + 5, x, y + 10, x - 3, y + 5)
        rect('#a13038', x - 1, y + 4, 3, 3)
      }
    for (let y = 0; y < 128; y += 32)
      for (let x = 34; x < 101; x += 16) {
        line('#9a2c39', x, y, x + 8, y + 12, 2)
        line('#9a2c39', x + 8, y + 12, x, y + 24, 2)
      }
  }
  if (kind === 'arch') {
    rect('#191220', 0, 0, 128, 128)
    rect('#554354', 4, 4, 120, 120)
    rect('#8c756f', 6, 6, 114, 112)
    rect('#715b61', 10, 11, 110, 110)
    for (let i = 0; i < 36; i++) rect('#3618332b', rng() * 116, rng() * 123, rng() * 17, 3 + rng() * 6)
  }
  if (kind === 'step' || kind === 'runner') {
    const rug = kind === 'runner'
    rect(rug ? '#481229' : '#2e2738', 0, 0, 128, 128)
    for (let x = 0; x < 128; x += 32) {
      rect('#574c5e', x, 5, 31, 104)
      rect('#796474', x + 1, 6, 29, 25)
      rect('#ab8f80', x + 1, 6, 28, 8)
      rect('#38293c', x + 2, 83, 27, 25)
    }
    if (rug) {
      rect('#6b1527', 12, 0, 104, 128)
      rect('#972130', 12, 6, 104, 39)
      for (const x of [17, 22, 105, 110]) rect('#fcb347', x, 0, 1, 128)
    }
  }
  if (kind === 'gate') {
    rect('#221529', 0, 0, 128, 128)
    for (let i = 3; i < 126; i += 12) {
      rect('#582338', i, 0, 11, 128)
      rect('#923746', i + 2, 0, 6, 128)
      rect('#d36655', i + 1, 0, 1, 128)
    }
    for (const y of [6, 100]) {
      rect('#2b2536', 0, y, 128, 20)
      for (let i = 0; i < 128; i += 12) rect('#a37762', i + 3, y + 8, 4, 4)
      for (const q of [y, y + 18]) rect('#fcb653', 0, q, 128, 2)
    }
    for (let i = 0; i < 2; i++) {
      let k = i ? 1 : 0.76
      poly(
        i ? '#ffcd57' : '#150d22',
        64,
        63 - 29 / k,
        70,
        53,
        64 + 29 / k,
        54,
        76,
        68,
        64 + 18 / k,
        63 + 24 / k,
        64,
        78,
        64 - 18 / k,
        63 + 24 / k,
        52,
        68,
        64 - 29 / k,
        54,
        58,
        53,
      )
    }
  }
  if (kind === 'gate' && moonLock) {
    for (const side of [-1, 1]) {
      const x = 64 + side * 46
      oval('#1d0d28', x, 63, 15)
      oval('#6881a5', x, 63, 13)
      oval('#a2e3fd', x, 63, 11)
      oval('#32214d', x + 3, 60, 10)
      rect('#ffffff', x + 1, 60, 6, 1)
      rect('#ffffff', x + 3, 57, 1, 7)
    }
  }
  noise(p, rng, 0.8)
  return texture(c)
}

import { bakeVolume } from './fluence.js'
import { TILE } from './levels.js'

export function lightField(game, lamps) {
  const baked = bakeVolume(game, lamps)
  const { size, pitch, minY } = baked
  const map = new T.Data3DTexture(baked.data, ...size)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  const {
    texture3D,
    texture: sample,
    positionWorld: q,
    normalWorld,
    vec3,
    time,
    sin,
    float,
    uniform,
    cameraPosition,
  } = T.TSL
  // Probe slightly in front of the surface to avoid blending in solid voxels.
  const extent = vec3(...size.map((n) => n * pitch))
  const uv = q
    .add(normalWorld.mul(pitch * 0.68))
    .add(vec3(TILE / 2, -minY, TILE / 2))
    .div(extent)
  const light = texture3D(map, uv)
  const flicker = sin(time.mul(13).add(q.z))
    .mul(0.068)
    .add(sin(time.mul(7)).mul(0.045))
    .add(1)
  const torch = light.r.pow(3.12).mul(flicker)
  const shade = normalWorld.y.mul(0.18).add(normalWorld.x.abs().mul(0.09)).add(0.86)
  const kick = uniform(0)
  const distance = q.sub(cameraPosition).length()
  // Keep the shared world coordinates in uniform control flow on both
  // shader backends. B stores the fraction of unoccupied space.
  function transmission(source) {
    const origin = source.add(vec3(TILE / 2, -minY, TILE / 2)).div(extent)
    let visibility = float(1)
    for (let i = 1; i <= 6; i++) {
      const sampleAt = T.TSL.mix(uv, origin, float(i / 7))
      visibility = visibility.min(texture3D(map, sampleAt).level(0).b)
    }
    return visibility.smoothstep(0.16, 0.72)
  }
  const muzzle = transmission(cameraPosition)
  const flashColor = uniform(new T.Color())
  const flash = flashColor
    .mul(kick.mul(3.7).mul(muzzle))
    .add(vec3(0.29, 0.21, 0.128))
    .div(distance.mul(distance).mul(0.08).add(1))
  // Four moving lights prioritize brief explosions and then nearby hostile shots.
  const movers = Array.from({ length: 4 }, () => ({
    pos: uniform(new T.Vector3()),
    tint: uniform(new T.Color(0)),
  }))
  let moving = vec3(0)
  for (const light of movers) {
    const delta = light.pos.sub(q)
    const power = delta.dot(delta).mul(1.7).add(1).reciprocal()

    const path = transmission(light.pos)
    const edge = float(1).sub(delta.dot(delta).smoothstep(81, 144))
    moving = moving.add(light.tint.mul(power).mul(path).mul(edge))
  }
  const shadows = castShadows(game, lamps)
  const mood = palette(game.level)
  const rgb = vec3(...mood.ambient)
    .add(moving)
    .add(vec3(...mood.warm).mul(torch))
    .add(vec3(...mood.cold).mul(light.g.pow(2.78)))
    .add(flash)
    .mul(light.b.mul(0.65).add(0.35))
    .mul(shade)
    .mul(shadows.shade)
  const cache = {},
    textures = [map]
  const updates = lightUpdates(game, lamps, map)
  // Billboard materials share the same world-space probes. Interpolate here
  // once per actor to keep its tiny painted highlights intact.
  function tint(o, t) {
    const data = map.image.data
    const [nx, ny, nz] = size
    const x = (o.position.x + TILE / 2) / pitch - 0.5
    const y = (o.position.y - minY) / pitch - 0.5
    const z = (o.position.z + TILE / 2) / pitch - 0.5
    const i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z)
    let warm = 0,
      cold = 0
    for (let dz = 0; dz < 2; dz++)
      for (let dy = 0; dy < 2; dy++)
        for (let dx = 0; dx < 2; dx++) {
          if (j + dy < 0 || j + dy >= ny || k + dz < 0 || k + dz >= nz) continue
          const index = (i + dx + nx * (j + dy + ny * (k + dz))) * 4
          const weight = ((dx ? x - i : 1 - x + i) * (dy ? y - j : 1 - y + j) * (dz ? z - k : 1 - z + k)) / 255
          warm += weight * data[index]
          cold += weight * data[index + 1]
        }
    warm = warm ** 2 * (1 + 0.07 * Math.sin(t * 13 + z))
    cold = cold ** 2
    const c = o.material.color
    const flash =
      (kick.value * 3) /
      (1 + 0.08 * ((game.player.x - o.position.x) ** 2 + (game.player.z - o.position.z) ** 2))
    c.r *= 0.76 + 0.89 * warm + 0.08 * cold + flash * flashColor.value.r
    c.g *= 0.72 + 0.35 * warm + 0.61 * cold + flash * flashColor.value.g
    c.b *= 0.8 + 0.06 * warm + 0.98 * cold + flash * flashColor.value.b
    for (const light of movers) {
      const f = 1 / (1 + light.pos.value.distanceToSquared(o.position) * 2.8)
      const glow = light.tint.value
      c.r *= 1 + glow.r * f
      c.g *= 1 + glow.g * f
      c.b *= 1 + glow.b * f
    }
  }
  return {
    kick,
    tint,
    dispose() {
      updates.stop()
      shadows.dispose()
      for (const t of textures) t.dispose()
    },
    update(t) {
      shadows.update(t)
      flashColor.value.setHex(
        [0xffdbb0, 0xffcb80, 0xff92a5, 0x71eaff, 0x61ff91, 0xff9f40][game.firedWeapon ?? 0],
      )
      const p = game.player
      const d = (b) => (b.x - p.x) ** 2 + (b.z - p.z) ** 2
      const incoming = game.shots
        .filter((b) => !b.friendly || b.kind === 'star' || b.kind === 'ice' || b.kind === 'coil')
        .sort((a, b) => d(a) - d(b))
      const blasts = game.parcels.filter((b) => b.dead && game.time - b.blastAt < 0.48)
      for (const a of game.arcs) incoming.push({ ...a.to, tint: 0x42ff75 })
      incoming.unshift(...game.flashes, ...blasts)
      movers.forEach(({ pos, tint }, i) => {
        const b = incoming[i]
        if (!b) {
          tint.value.setHex(0)
          return
        }
        pos.value.set(b.x, b.y, b.z)
        if (b.blastAt !== undefined) {
          const fade = 1 - (game.time - b.blastAt) / 0.48
          tint.value.setHex(b.tint ?? 0xff7c1d).multiplyScalar((options.dim ? 3 : 38) * fade * fade)
        } else tint.value.setHex(b.tint).multiplyScalar(3.2)
      })
      updates.update()
    },
    material(kind) {
      if (!cache[kind]) {
        const m = new T.MeshBasicNodeMaterial()
        const art = pattern(kind, game.level.moonLock)
        textures.push(art)
        let base = sample(art).rgb
        if (game.level.name === 'Winter Garden' && ['glass', 'night', 'frost'].includes(kind))
          base = base.rbg.mul(vec3(0.81, 1, 1.14))
        if (game.level.theme === 'choir' && kind === 'rug') base = base.bgr.mul(vec3(1.8, 0.74, 0.91))
        m.colorNode = base.mul(rgb)
        const face = T.TSL.vec2(q.x.add(q.z), q.y)
        if (kind === 'wall' || kind === 'iron' || kind === 'floor') {
          const surface = kind === 'floor' ? q.xz : face
          const worn = valueNoise(surface.mul(1.33)).mul(0.34).add(0.81)
          m.colorNode = m.colorNode.mul(worn)
        }
        if (kind === 'glass' || kind === 'clock') {
          const sparkle = sin(q.y.mul(2).add(q.z).add(q.x).add(time)).mul(0.12).add(0.9)
          const bands = base.b.smoothstep(0.22, 0.55).add(base.r.smoothstep(0.61, 0.96))
          m.colorNode = base.mul(rgb.mul(0.62).add(bands.mul(sparkle)))
        }
        if (kind === 'night') {
          const veil = valueNoise(q.xz.mul(0.36).add(T.TSL.vec2(time.mul(0.08), 0)))
          m.colorNode = base.add(vec3(0.006, 0.145, 0.16).mul(veil.pow(2.2)))
        }
        if (kind === 'frost') {
          const beam = windowLight(game)
          textures.push(beam)
          const shape = game.level.map
          const coords = q.xz.div(TILE).add(0.5).div(T.TSL.vec2(shape[0].length, shape.length))
          const cookie = sample(beam, T.TSL.vec2(coords.x, float(1).sub(coords.y))).rgb
          const stained = game.level.name === 'Winter Garden' ? cookie.rbg.mul(vec3(0.4, 1, 0.84)) : cookie
          const shimmer = sin(q.x.mul(0.71).add(time.mul(0.74)))
            .mul(0.095)
            .add(0.94)
          const pool = stained.mul(shimmer).mul(base.add(0.24)).mul(shadows.shade)
          m.colorNode = m.colorNode.add(pool.mul(normalWorld.y.max(0)))
          const view = cameraPosition.sub(q).normalize()
          const gloss = float(1).sub(view.y.abs()).clamp(0, 1).pow(3)
          const glint = valueNoise(q.xz.mul(T.TSL.vec2(3.2, 0.9)))
          m.colorNode = m.colorNode.add(vec3(0.095, 0.18, 0.31).mul(gloss).mul(glint).mul(shadows.shade))
        }
        if (kind === 'furnace') {
          const hot = base.r.smoothstep(0.7, 0.93)
          const plume = face.mul(T.TSL.vec2(6, 2.1)).sub(T.TSL.vec2(0, time.mul(3.2)))
          const wave = valueNoise(plume).mul(1.98).add(0.42)
          m.colorNode = m.colorNode.add(base.mul(hot).mul(wave))
        }
        cache[kind] = m
      }
      return cache[kind]
    },
  }
}
