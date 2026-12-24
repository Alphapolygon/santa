import * as T from '../vendor/three.webgpu.min.js'
import { paint, texture, random } from './art.js'
import { TILE } from './levels.js'

const brass = '#b3783a',
  gold = '#ffd879',
  ink = '#101226',
  dark = '#191e42',
  cream = '#ffffc9'
function snowflake(art, x, y, r) {
  const { line: L, oval: O } = art
  for (let n = 0; n < 6; n++) {
    const a = (n * Math.PI) / 3
    const px = (v, b = 0) => x + r * v * Math.sin(a + b)
    const py = (v, b = 0) => y + r * v * Math.cos(a + b)
    for (const [color, w] of [
      [ink, 4],
      [gold, 2],
    ]) {
      L(color, x, y, px(1), py(1), w)
      for (const s of [-1, 1]) L(color, px(0.53), py(0.53), px(0.84, s * 0.34), py(0.84, s * 0.34), w)
    }
    O(cream, px(1), py(1), 1)
  }
  O(brass, x, y, 6)
  O(cream, x, y, 4)
  O('#65fafa', x, y, 3)
}

export function iceArt(kind) {
  const art = paint(128),
    { rect: R, line: L, oval: O, poly: P } = art
  const rng = random(99280)
  R(dark, 0, 0, 128, 128)
  if (kind === 'glass' || kind === 'clock') {
    for (let i = 0; i < 8; i++) {
      R(ink, 0, i * 16, 128, 15)
      for (let j = 0; j < 4; j++) R(i % 2 ? '#2a3458' : '#2e3654', 32 * j + 2, i * 16 + 1, 29, 12)
    }
    // Pointed arch with a leaded diamond field.
    for (const [w, c] of [
      [54, ink],
      [51, '#476383'],
      [45, '#314361'],
      [42, brass],
      [40, ink],
    ]) {
      P(
        c,
        64,
        61 - w,
        64 + w * 0.74,
        49 - w * 0.37,
        64 + w,
        57,
        64 + w,
        111,
        64 - w,
        111,
        64 - w,
        57,
        64 - w * 0.74,
        49 - w * 0.37,
      )
    }
    for (let y = 18; y < 100; y += 9)
      for (let x = 28 + ((y / 9) % 2) * 7; x < 103; x += 14) {
        if (Math.abs(x - 64) > Math.min(32, (y - 19) * 1.25)) continue
        const palette = ['#244eac', '#235b95', '#227fc2', '#1b98ba', '#433078', '#384ab6']
        const col = palette[Math.floor(rng() * palette.length)]
        P(col, x, y - 7, x + 5, y, x, y + 7, x - 5, y)
        L('#75e7ef98', x - 4, y, x, y - 5)
        L('#aeb6fa58', x, y + 6, x + 4, y)
      }
    for (const x of [37, 62, 88]) {
      R(ink, x, 50, 4, 58)
      R(brass, x, 52, 1, 55)
    }
    if (kind === 'clock') {
      O(ink, 64, 61, 41)
      O(brass, 64, 61, 39)
      O(gold, 64, 61, 37)
      O(ink, 64, 61, 35)
      O('#622044', 64, 61, 32)
      O('#321a34', 64, 61, 23)
      for (let n = 0; n < 60; n++) {
        const a = (n * Math.PI) / 30
        const u = (r) => 64 + r * Math.sin(a),
          v = (r) => 61 - r * Math.cos(a)
        const r = n % 5 === 0 ? 25 : 31
        L(n % 5 === 0 ? cream : brass, u(33), v(33), u(r), v(r), n % 5 === 0 ? 2 : 1)
      }
      L(cream, 63, 61, 60, 32, 2)
      L(gold, 64, 61, 54, 45, 3)
      O(brass, 64, 61, 5)
      O(cream, 64, 61, 3)
    } else {
      for (const [r, c] of [
        [30, ink],
        [28, brass],
        [27, ink],
        [25, '#403693'],
        [22, '#2273bb'],
      ])
        O(c, 64, 54, r)
      snowflake(art, 63, 53, 21)
      for (let i = 0; i < 8; i++) R(cream, 32 + rng() * 62, 74 + rng() * 23, 2, 2)
    }
    for (let i = 0; i < 6; i++) R([ink, '#8ba4c8', '#587399', '#354872', brass, ink][i], 7, 106 + i * 2, 114, 2)
    for (const x of [5, 105]) {
      R(ink, x, 0, 18, 112)
      R('#415580', x + 2, 1, 14, 109)
      R('#6a8bab', x + 4, 0, 4, 110)
      R('#263763', x + 9, 0, 6, 109)
      for (let y = 4; y < 112; y += 24) {
        R(ink, x, y, 18, 7)
        R(brass, x, y + 1, 18, 4)
        R(gold, x, y + 1, 13)
      }
    }
  } else if (kind === 'night') {
    R('#101538', 0, 0, 128, 128)
    for (let n = 0; n < 135; n++) {
      const x = rng() * 128,
        y = rng() * 128
      R(n % 3 === 0 ? '#84def1' : '#445489', x, y)
      if (n % 31 === 0) {
        R('#c9eeff', x - 2, y, 5)
        R('#e4fffa', x, y - 2, 1, 5)
      }
    }
    for (let n = 0; n < 3; n++) {
      const d = n * 4
      for (const i of [d, 127 - d]) {
        R(n === 1 ? brass : '#405284', i, 0, 1, 128)
        R(n === 1 ? brass : '#405284', 0, i, 128)
      }
    }
    for (const x of [14, 113])
      for (const y of [14, 113]) {
        O('#334370', x, y, 9)
        O(ink, x, y, 7)
        O(brass, x, y, 4)
        O(gold, x, y, 2)
      }
  } else {
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const x = 64 * i,
          y = 64 * j
        R('#66819b', x + 1, y + 1, 62, 62)
        R('#394778', x + 2, y + 2, 61, 61)
        for (let k = 0; k < 8; k++) {
          const u = x + 6 + rng() * 50,
            v = y + 6 + rng() * 50
          P('#9aded418', u, v, x + 6 + rng() * 50, y + 6 + rng() * 50, x + 4 + rng() * 50, y + 4 + rng() * 50)
        }
        for (const d of [4, 59]) {
          R('#6484a4', x + d, y + 4, 1, 56)
          R('#6484a4', x + 4, y + d, 56)
        }
        const u = x + 32,
          v = y + 32
        for (const [w, c] of [
          [27, ink],
          [25, '#8b7b76'],
          [23, '#36456e'],
        ])
          P(c, u - w, v, u, v - w, u + w, v, u, v + w)
        O('#51688d', u, v, 6)
        O('#8acbce', u, v, 2)
        L('#789ab0', u - 10, v, u + 10, v)
        L('#789ab0', u, v - 10, u, v + 10)
      }
  }
  for (let i = 0; i < 3200; i++) R(rng() < 0.5 ? '#90bfea14' : '#06061d2a', rng() * 128, rng() * 128, 2, 1)
  return texture(art.c)
}

// Hand-cut translucent blue crystals hang from the ceiling beams.
function crystal(rng) {
  const geo = new T.ConeGeometry(1, 1, 5).toNonIndexed()
  const rgb = [],
    color = new T.Color()
  for (let i = 0; i < geo.attributes.position.count; i++) {
    if (i % 3 === 0) color.setHex([0x3e668e, 0xaccfe4, 0x71ddee, 0x4d83bb, 0x87a9f4][Math.floor(rng() * 5)])
    const intensity = geo.attributes.position.getY(i) > 0.1 ? 0.52 : 1
    rgb.push(color.r * intensity, color.g * intensity, color.b * intensity)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  return geo
}

export function vault(scene, game) {
  const rng = random(4789),
    o = new T.Object3D()
  const count = 750
  const icicles = new T.InstancedMesh(crystal(rng), new T.MeshBasicMaterial({ vertexColors: true }), count)
  let k = 0
  game.level.map.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch === '#' || j % 2 !== 0) return
      for (let n = 0; n < 10 && k < count; n++) {
        const h = 0.24 + rng() ** 2 * 0.94,
          w = 0.045 + h * 0.11
        o.position.set((i + rng() - 0.5) * TILE, game.zones[j][i].roof - 0.19 - h * 0.5, j * TILE + 0.1 * rng())
        o.rotation.set(Math.PI, rng() * 2, rng() * 0.16 - 0.08)
        o.scale.set(w, h, w)
        o.updateMatrix()
        icicles.setMatrixAt(k++, o.matrix)
      }
    }),
  )
  icicles.count = k
  scene.add(icicles)
  const countDust = 880
  const dust = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshBasicMaterial({ color: 0xb8deff, depthWrite: false, transparent: true, opacity: 0.61 }),
    countDust,
  )
  dust.frustumCulled = false
  const seeds = Array.from({ length: countDust }, () => [rng() * 26, rng() * 6, rng() * 26])
  scene.add(dust)
  const wrap = (v, n) => v - n * Math.floor(v / n)
  return (t) => {
    const p = game.player
    seeds.forEach(([a, b, c], i) => {
      const x = p.x + wrap(a + Math.sin(b + t) * 0.46 - p.x, 26) - 13,
        z = p.z + wrap(c - p.z, 26) - 13
      const y = wrap(b - t * (0.45 + a * 0.013), 6)
      const w = Math.min(0.01 + a * 0.0012, Math.hypot(x - p.x, z - p.z) * 0.006)
      o.position.set(x, y, z)
      o.scale.setScalar(w)
      o.updateMatrix()
      dust.setMatrixAt(i, o.matrix)
    })
    dust.instanceMatrix.needsUpdate = true
  }
}

// Use one world-space light cookie per floor. All receivers sample the same
// projection, so the snowflake stays aligned across the tile boundaries.
export function isWindow(i, j) {
  return (i + j) % 3 !== 1 || j === 16 || j === 10
}

export function windowLight(game) {
  const tiles = game.level.map
  const scale = 40
  const { c, p } = paint(tiles[0].length * scale, tiles.length * scale)
  const glass = iceArt('glass')
  const pane = paint(128)
  pane.p.drawImage(glass.image, 0, 0)
  glass.dispose()
  // Pass the blue glass, leaded diamonds and six spokes, excluding the frame.
  pane.p.globalCompositeOperation = 'destination-in'
  // Apply the matte in a single draw. Multiple destination-in operations
  // would intersect the individual scanlines and erase the whole pane.
  pane.p.beginPath()
  pane.p.moveTo(64, 20)
  for (const [x, y] of [
    [98, 49],
    [98, 103],
    [30, 103],
    [30, 49],
  ])
    pane.p.lineTo(x, y)
  pane.p.closePath()
  pane.p.fill()
  p.fillStyle = '#000'
  p.fillRect(0, 0, c.width, c.height)
  p.imageSmoothingEnabled = true
  p.imageSmoothingQuality = 'high'
  p.globalCompositeOperation = 'lighter'
  for (let j = 1; j < tiles.length - 1; j++) {
    for (let i = 0; i < tiles[j].length; i++) {
      if (!'#S'.includes(tiles[j][i]) || !isWindow(i, j)) continue
      for (const dir of [-1, 1]) {
        const open = (k) => !game.wall(i + k * dir, j)
        if (!open(1) || !open(2)) continue
        const floor = game.zones[j][i + dir]
        if (floor.dir || floor.base !== game.zones[j][i + dir * 2].base) continue
        const length = open(3) ? 3 : 2
        p.save()
        p.translate((i + 0.5 + dir * 0.5) * scale, (j + 0.5) * scale)
        // Skew the projection with distance from the window sill.
        p.transform(0, 1, -dir, 0.12, dir * scale * length, -0.12 * scale * length)
        p.drawImage(pane.c, -scale * 0.62, 0, scale * 1.24, scale * length)
        p.restore()
      }
    }
  }
  const map = texture(c)
  map.magFilter = T.LinearFilter
  return map
}
