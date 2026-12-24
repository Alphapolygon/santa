import * as T from '../vendor/three.webgpu.min.js'
import { paint, texture, random } from './art.js'

// Cutout pine boughs and miniature brass bells on the front of each deck.
// The drop stays shallow so you can still see incoming fire below a bridge.
function sprig() {
  const { c, oval, line, rect, poly } = paint(144, 36)
  const roll = random(305)
  const yAt = (x) => 2 + Math.sin((Math.PI * x) / 144) * 14
  for (let x = 0; x < 144; x++) {
    const y = yAt(x)
    oval('#191425', x, y + 3, 4)
    for (let j = 0; j < 5; j++) {
      const side = x < 72 ? -1 : 1
      const shade = ['#0f2a22', '#124331', '#2c6841', '#347750', '#83a454'][j]
      line(shade, x, y + 5 - j, x + side * (4 + roll() * 5), y + 3 - j * 2 + roll() * 5, j < 3 ? 2 : 1)
    }
  }
  for (let x = 0; x < 144; x++) {
    const y = yAt(x) + 3 + Math.sin((Math.PI * x) / 24) * 2
    rect('#8e501c', x, y + 1)
    rect('#eab340', x, y)
    if (x % 12 === 6) {
      const red = x % 24 === 6
      oval('#310f24', x, y + 2, 3)
      oval(red ? '#cd1a26' : '#e78121', x, y + 1, 2)
      rect(red ? '#ff8b67' : '#ffed68', x - 1, y, 2, 2)
      rect('#fffbc9', x - 1, y)
    }
  }
  for (const x of [0, 144]) {
    for (const s of [-1, 1]) {
      poly('#761329', x, 3, x + s * 10, 1, x + s * 9, 8, x + s * 4, 7, x + s * 7, 15, x + 2 * s, 11)
      line('#ff5141', x, 4, x + s * 9, 1, 2)
      line('#c4252f', x, 6, x + s * 6, 12, 2)
    }
    oval('#fba831', x, 5, 3)
    rect('#fff5b4', x - 1, 4, 2, 2)
  }
  oval('#8c410e', 72, 26, 6, 7)
  oval('#e79827', 72, 26, 5, 6)
  rect('#ffe790', 69, 23, 2, 4)
  rect('#723517', 65, 30, 15, 3)
  rect('#ffc451', 65, 30, 15, 1)
  rect('#ffcf42', 71, 33, 3, 2)
  return texture(c)
}

export function garlands(scene, game) {
  const o = new T.Object3D()
  const spans = []
  for (const deck of game.balconies) {
    const count = Math.max(2, Math.round(deck.width / 3))
    const length = (deck.width - 0.18) / count
    for (let i = 0; i < count; i++) {
      const { x, z } = deck.point((i - (count - 1) / 2) * length, deck.depth / 2 + 0.19)
      o.position.set(x, deck.y - 0.36, z)
      o.rotation.y = Math.atan2(deck.nx, deck.nz)
      o.scale.set(length + 0.01, 0.84, 1)
      o.updateMatrix()
      spans.push(o.matrix.clone())
    }
  }
  if (!spans.length) return
  const boughs = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: sprig(), alphaTest: 0.43, side: T.DoubleSide }),
    spans.length,
  )
  spans.forEach((m, i) => boughs.setMatrixAt(i, m))
  scene.add(boughs)
}
