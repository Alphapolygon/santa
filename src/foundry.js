import * as T from '../vendor/three.webgpu.min.js'
import { paint, texture, random } from './art.js'
import { TILE } from './levels.js'

export function iron(kind) {
  const { c, rect: R, line: L, oval: O, poly: P } = paint(128)
  const rand = random(7203)
  function rivet(x, y, r = 2) {
    O('#17111a', x, y, r + 1)
    O('#4d4140', x, y, r)
    O('#937465', x - 1, y - 1, r - 1)
    R('#d3b287', x - 1, y - 1)
  }
  function bevel(x, y, w, h) {
    R('#191523', x, y, w, h)
    R('#796059', x + 2, y + 2, w - 5, h - 5)
    R('#534551', x + 4, y + 4, w - 8, h - 8)
    R('#3a323f', x + 5, y + 5, w - 10, h - 10)
    R('#846864', x + 3, y + 1, w - 8, 2)
  }
  bevel(0, 0, 128, 128)
  if (kind === 'grate' || kind === 'track') {
    const track = kind === 'track'
    for (let i = 8; i < 124; i += 8) {
      R('#71646a', 7, i, 114, 4)
      R('#2a222e', 7, i + 4, 114, 3)
      R('#93827a', 7, i + 1, 114)
      for (let j = 12; j < 125; j += 16) R('#292735', j, i, 4, 8)
    }
    for (const x of [3, 110]) {
      bevel(x, 0, 15, 128)
      for (let j = 6; j < 128; j += 32) rivet(x + 7, j)
    }
    if (track)
      for (const x of [22, 94]) {
        R('#191421', x - 2, 0, 13, 128)
        R('#c69e64', x, 0, 9, 128)
        for (let j = -12; j < 128; j += 16) P('#2b1c28', x, j, x + 8, j + 7, x + 8, j + 15, x, j + 8)
      }
  } else if (kind === 'iron') {
    for (let x = 0; x < 128; x += 32) {
      bevel(x, 0, 32, 128)
      for (let y = 14; y < 117; y += 7) {
        R('#150f19', x + 7, y, 18, 4)
        R('#887572', x + 7, y + 4, 18)
      }
      rivet(x + 15, 7)
      rivet(x + 15, 120)
    }
    for (const y of [20, 85]) {
      bevel(0, y, 128, 15)
      for (let x = 6; x < 128; x += 16) rivet(x, y + 7)
    }
  } else {
    for (const x of [0, 104]) {
      bevel(x, 1, 24, 126)
      for (let j = 0; j < 7; j++) {
        R(
          ['#1d1521', '#36232b', '#734237', '#ac6751', '#633333', '#402334', '#0e101c'][j],
          x + 5 + j * 2,
          0,
          2,
          128,
        )
      }
      for (const y of [5, 83, 115]) {
        bevel(x, y, 24, 11)
        rivet(x + 12, y + 5)
      }
    }
    for (const y of [7, 84, 108]) {
      bevel(20, y, 88, 15)
      for (let x = 26; x <= 102; x += 16) rivet(x, y + 7, 2)
    }
    O('#130e19', 64, 48, 38, 28)
    O('#813e2f', 64, 48, 36, 26)
    O('#36121c', 64, 48, 32, 24)
    O('#fa451c', 64, 48, 29, 21)
    for (let i = 0; i < 42; i++) {
      const x = 39 + rand() * 50
      const w = 2 + rand() * 5
      const h = 12 + rand() * (25 - Math.abs(64 - x) * 0.68)
      P('#ff9221', x - w, 61, x, 61 - h, x + w, 61)
      P('#ffec5d', x - w, 61, x, 62 - h * 0.52, x + w, 61)
    }
    for (let x = 33; x < 98; x += 9) {
      const h = Math.round(Math.sqrt(1 - ((x - 64) / 33) ** 2) * 22)
      R('#2b1421', x, 48 - h, 5, h * 2)
      R('#b33e18', x + 4, 48 - h, 1, h * 2)
    }
    R('#331923', 30, 46, 68, 5)
    R('#a14a36', 31, 46, 65, 1)
    for (let i = 0; i < 12; i++) {
      const a = (i / 6) * Math.PI
      rivet(64 + Math.sin(a) * 34, 48 + Math.cos(a) * 24)
    }
    for (let x = 26; x < 104; x += 8) R('#ff7322', x, 100, 4, 6)
  }
  for (let i = 0; i < 6500; i++)
    R(rand() > 0.5 ? '#21142437' : '#ffce8714', rand() * 128, rand() * 128, rand() * 3, rand() * 2)
  return texture(c)
}

function bell() {
  const profile = [
    [0, 1.35],
    [0.32, 1.35],
    [0.42, 1.22],
    [0.66, 1.14],
    [0.82, 0.9],
    [0.86, 0.8],
    [0.79, 0.74],
    [0.86, 0.22],
    [0.97, -0.24],
    [1.16, -0.55],
    [1.26, -0.59],
    [1.28, -0.73],
    [1.14, -0.78],
    [1.01, -0.64],
    [0.83, -0.4],
    [0.68, 0.22],
    [0.52, 0.8],
    [0, 0.8],
  ]
  const { c, rect: R, line: L } = paint(128)
  for (let x = 0; x < 128; x++) {
    let b = 0.3 + 0.3 * Math.cos(0.18 * x) + 0.23 * Math.sin(0.08 * x)
    const bright = Math.max(0, Math.sin(0.19 * x)) ** 10 * 0.75
    b = Math.max(0.12, Math.min(1, b + bright))
    R(
      'rgb(' + Math.floor(70 + 185 * b) + ',' + Math.floor(30 + 150 * b) + ',' + Math.floor(23 + 47 * b) + ')',
      x,
      0,
      1,
      128,
    )
  }
  for (const y of [5, 24, 37, 97, 106, 117]) {
    R('#4521309a', 0, y, 128, 4)
    R('#ffdb768e', 0, y, 128, 2)
  }
  for (let x = 0; x < 128; x += 8) {
    L('#351525a9', x, 53, x + 4, 63)
    L('#351525a9', x + 4, 63, x + 8, 53)
    L('#ffc847cf', x, 52, x + 4, 62)
    L('#ffc847cf', x + 4, 62, x + 8, 52)
  }
  const geo = new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    24,
  )
  const o = new T.Group()
  const dome = new T.Mesh(geo, new T.MeshBasicMaterial({ map: texture(c), side: T.DoubleSide }))
  const bronze = new T.MeshBasicMaterial({ color: 0xb2652e })
  const tongue = new T.Mesh(new T.IcosahedronGeometry(0.25, 1), bronze)
  tongue.position.y = -0.83
  const hanger = new T.Mesh(
    new T.CylinderGeometry(0.085, 0.085, 3.8, 8),
    new T.MeshBasicMaterial({ color: 0x37242c }),
  )
  hanger.position.y = 1
  o.add(dome, tongue, hanger)
  return o
}

export function foundry(scene, game, lamps) {
  const brass = bell(),
    bells = []
  for (const [x, z, size] of game.level.bells ?? [
    [11, 16, 0.91],
    [9, 14, 0.62],
    [13, 14, 0.62],
    [4, 12, 0.57],
    [11, 8, 0.6],
  ]) {
    const o = brass.clone()
    o.scale.setScalar(size)
    o.position.set(x * TILE, game.roof(x * TILE, z * TILE) - size * 2, z * TILE)
    scene.add(o)
    bells.push(o)
  }
  const fire = new T.InstancedMesh(
    new T.BoxGeometry(0.046, 0.046, 0.046),
    new T.MeshBasicMaterial({ fog: false }),
    512,
  )
  const sources = lamps.filter((l) => l.ember)
  const o = new T.Object3D(),
    color = new T.Color(),
    rand = random(999)
  const sparks = Array.from({ length: 512 }, (_, i) => {
    fire.setColorAt(i, color.setHex(i % 3 === 0 ? 0xffde55 : 0xff5d19))
    return { source: sources[i % sources.length], speed: 0.35 + rand() * 0.45, age: rand(), phase: rand() * 8 }
  })
  fire.frustumCulled = false
  scene.add(fire)
  return (t) => {
    for (const [i, b] of bells.entries()) b.rotation.z = 0.055 * Math.sin(t * 1.35 + i)
    sparks.forEach(({ source, speed, age, phase }, i) => {
      const h = (t * speed + age) % 1
      o.position.set(
        source.u * TILE + Math.sin(phase + t) * 0.62,
        source.y - 0.49 + h * 2.35,
        source.v * TILE + Math.cos(phase + t) * 0.6,
      )
      o.scale.setScalar((1 - h) * 1.25)
      o.updateMatrix()
      fire.setMatrixAt(i, o.matrix)
    })
    fire.instanceMatrix.needsUpdate = true
  }
}
