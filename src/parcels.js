import * as T from '../vendor/three.webgpu.min.js'
import { paint, texture, random, sprite } from './art.js'
import { options } from './options.js'

function wrap() {
  const { c, rect: R, oval: O, line: L } = paint(48)
  const ink = '#1c1020',
    bone = '#fff3c2'
  R(ink, 0, 0, 48, 48)
  R('#78112b', 1, 1, 46, 45)
  R('#cb1429', 2, 3, 43, 41)
  for (let j = 12; j < 44; j += 8)
    for (let i = 4; i < 45; i += 9) {
      R('#ff6660', i, j, 1, 3)
      R('#ff6660', i - 1, j + 1, 3)
    }
  R(ink, 0, 8, 48, 4)
  R('#f03428', 1, 1, 46, 7)
  R('#ff9c4a', 2, 1, 43)
  for (const x of [6, 33]) {
    R('#822222', x, 0, 10, 47)
    R('#e77619', x, 0, 8, 46)
    R('#ffb932', x + 1, 1, 5, 43)
    R('#fff07b', x + 1, 1, 2, 43)
  }
  for (const s of [-1, 1]) {
    L(ink, 24 + 12 * s, 18, 24 - 13 * s, 36, 5)
    L(bone, 25 + 12 * s, 19, 25 - 13 * s, 37, 2)
  }
  O(ink, 24, 24, 12, 11)
  O('#c35132', 24, 24, 10, 9)
  O(bone, 24, 23, 9, 8)
  R(ink, 18, 28, 13, 9)
  R(bone, 19, 27, 11, 8)
  for (const x of [19, 26]) R(ink, x, 22, 5, 5)
  R(ink, 23, 27, 3, 3)
  for (let i = 21; i < 30; i += 3) R(ink, i, 32, 1, 4)
  return texture(c)
}

function explosion(frame) {
  const { c, oval: O } = paint(64),
    rnd = random(133)
  const f = frame / 8
  const embers = ['#411d2a', '#af2730', '#ff5523', '#ffbb2a', '#fff2ab', '#ffffe6']
  for (let layer = 0; layer < 6; layer++) {
    const rng = random(90)
    for (let i = 0; i < 27; i++) {
      const a = (i / 27) * Math.PI * 2
      const d = (5 + 12 * rng()) * (0.62 + f * 0.7)
      const x = 32 + Math.cos(a) * d
      const y = 34 + Math.sin(a) * d - f * 10
      const size = (8 + rng() * 8) * (1 - f) - layer * 1.6 + rnd() * 2
      if (size > 0) O(embers[layer], Math.round(x), Math.round(y), Math.floor(size))
    }
  }
  return texture(c)
}

export function parcels(scene, game, shadow) {
  const box = new T.BoxGeometry(1.13, 1.48, 1.13)
  const skin = new T.MeshBasicMaterial({ map: wrap() })
  const frames = Array.from({ length: 8 }, (_, i) => explosion(i))
  const { c, rect: R } = paint(32)
  R('#361328', 13, 17, 5, 15)
  R('#d89e37', 14, 17, 2, 15)
  R('#f34e23', 12, 5, 8, 19)
  R('#f34e23', 5, 11, 22, 8)
  R('#ffbb35', 14, 1, 4, 26)
  R('#ffbb35', 2, 13, 28, 4)
  R('#ffffb3', 12, 11, 8, 8)
  const items = game.parcels.map((b) => {
    const mesh = new T.Mesh(box, skin)
    const y = game.ground(b)
    mesh.position.set(b.x, y + 0.74, b.z)
    const shade = shadow(1.9)
    shade.position.set(b.x, y + 0.011, b.z)
    const wick = sprite(c, 0.56, 0.56)
    const fire = new T.Sprite(new T.SpriteMaterial({ map: frames[0], alphaTest: 0.5, transparent: false }))
    scene.add(mesh, wick, fire)
    return { b, y, mesh, shade, wick, fire }
  })
  function update(t) {
    for (const { b, y, mesh, shade, wick, fire } of items) {
      mesh.visible = wick.visible = shade.visible = !b.dead
      fire.visible = false
      if (!b.dead) {
        const size = 0.49 + 0.055 * Math.sin(t * 23 + b.x)
        wick.position.set(b.x, y + 1.48 + size * 0.46, b.z)
        wick.scale.setScalar(size)
        continue
      }
      const age = game.time - b.blastAt
      if (age > 0.56) continue
      fire.visible = true
      fire.material.map = frames[Math.min(7, Math.floor(age / 0.07))]
      fire.material.color.setScalar(options.dim ? 0.35 : 1)
      fire.position.set(b.x, y + 1.18 + age * 1.66, b.z)
      fire.scale.setScalar(1.35 + 3.4 * Math.min(1, age * 7))
    }
  }
  update.dispose = () => frames.forEach((f) => f.dispose())
  return update
}
