import * as T from '../vendor/three.webgpu.min.js'
import { paint, texture, random } from './art.js'

function noise(p, rng, density) {
  const { width: w, height: h } = p.canvas
  for (let i = 0; i < w * h * density; i++) {
    p.fillStyle = rng() > 0.5 ? '#07082532' : '#e5e9ff1a'
    p.fillRect(Math.floor(w * rng()), Math.floor(h * rng()), Math.ceil(rng() * 3), 1)
  }
}

function pattern(kind) {
  const { c, p, rect, line, poly } = paint(128),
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
  const torch = light.r.pow(2.1).mul(flicker)
  const shade = normalWorld.y.mul(0.18).add(normalWorld.x.abs().mul(0.09)).add(0.86)
  const kick = uniform(0)
  const distance = q.sub(cameraPosition).length()
  const flash = kick.mul(3).add(0.43).div(distance.mul(distance).mul(0.08).add(1))
  // Four moving light probes follow the closest hostile projectiles.
  const movers = Array.from({ length: 4 }, () => ({
    pos: uniform(new T.Vector3()),
    tint: uniform(new T.Color(0)),
  }))
  let moving = vec3(0)
  for (const light of movers) {
    const delta = light.pos.sub(q)
    const power = delta.dot(delta).mul(1.7).add(1).reciprocal()
    moving = moving.add(light.tint.mul(power))
  }
  const rgb = vec3(0.205, 0.194, 0.36)
    .add(moving)
    .add(vec3(4.3, 1.58, 0.44).mul(torch))
    .add(vec3(0.47, 2.1, 3.8).mul(light.g.pow(1.7)))
    .add(vec3(1, 0.72, 0.44).mul(flash))
    .mul(light.b.mul(0.65).add(0.35))
    .mul(shade)
  const cache = {}
  let doorState = 0
  return {
    kick,
    update() {
      const p = game.player
      const d = (b) => (b.x - p.x) ** 2 + (b.z - p.z) ** 2
      const incoming = game.shots.filter((b) => !b.friendly).sort((a, b) => d(a) - d(b))
      movers.forEach(({ pos, tint }, i) => {
        const b = incoming[i]
        if (!b) {
          tint.value.setHex(0)
          return
        }
        pos.value.set(b.x, b.y, b.z)
        tint.value.setHex(b.tint).multiplyScalar(3.2)
      })
      // Recalculate on visibility transitions, never on every frame.
      const open = game.doors.filter((d) => d.open >= 0.85).length
      if (open === doorState) return
      doorState = open
      map.image.data.set(bakeVolume(game, lamps).data)
      map.needsUpdate = true
    },
    material(kind) {
      if (!cache[kind]) {
        const m = new T.MeshBasicNodeMaterial()
        m.colorNode = sample(pattern(kind)).rgb.mul(rgb)
        cache[kind] = m
      }
      return cache[kind]
    },
  }
}
