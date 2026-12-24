import * as T from '../vendor/three.webgpu.min.js'
import { TILE } from './levels.js'
import { paint, sprite } from './art.js'

// Brass hoops, linked suspension rods and individual wax tapers. All solid
// parts share a draw call, all the animated candle flames share another.
export function chandeliers(scene, game, lamps) {
  if (!game.level.rings?.length) return
  const meshData = [],
    fires = [],
    o = new T.Object3D()
  const box = (x, y, z, w, h, d, color, angle = 0) => {
    o.position.set(x, y, z)
    o.scale.set(w, h, d)
    o.rotation.set(0, angle, 0)
    o.updateMatrix()
    meshData.push([o.matrix.clone(), new T.Color(color)])
  }
  const { c, p } = paint(48)
  const grad = p.createRadialGradient(24, 24, 0, 24, 24, 24)
  grad.addColorStop(0, '#ffd57bba')
  grad.addColorStop(0.33, '#ff760740')
  grad.addColorStop(1, '#ed270000')
  p.fillStyle = grad
  p.fillRect(0, 0, 48, 48)
  const glow = sprite(c, 1.5, 1.5)
  Object.assign(glow.material, {
    depthWrite: false,
    alphaTest: 0,
    transparent: true,
    blending: T.AdditiveBlending,
  })
  for (const [i, j, r = 1.6, drop = 2.5] of game.level.rings) {
    const x = i * TILE,
      z = j * TILE,
      y = game.roof(x, z) - drop
    const n = 16
    for (let k = 0; k < n; k++) {
      const a = (k * Math.PI * 2) / n
      const u = x + Math.sin(a) * r,
        v = z + Math.cos(a) * r
      const w = r * 0.43
      box(u, y, v, w, 0.19, 0.15, 0x52293a, a)
      box(u, y + 0.08, v, w, 0.032, 0.17, 0xf2a343, a)
      box(u, y - 0.08, v, w, 0.032, 0.17, 0xb86624, a)
      if (k % 4 === 0) {
        box(u, y + drop / 2, v, 0.048, drop, 0.048, 0x301b24)
        for (let l = 0; l < drop * 3; l++) box(u, y + l * 0.32, v, 0.099, 0.085, 0.099, 0xb06330)
      }
      box(u, y - 0.22, v, 0.12, 0.33, 0.15, 0x903434, a)
      box(u, y - 0.42, v, 0.082, 0.14, 0.08, 0xffbe43)
      if (k % 2 === 0) continue
      box(u, y + 0.14, v, 0.32, 0.11, 0.32, 0xc96a25)
      box(u, y + 0.32, v, 0.105, 0.36, 0.105, 0xffefbc)
      fires.push({ x: u, y: y + 0.65, z: v })
      const f = glow.clone()
      f.position.set(u, y + 0.62, v)
      scene.add(f)
    }
    lamps.push({ u: i, v: j, y: y + 0.4, power: 4.6, cold: false, hidden: true })
  }
  const cubes = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), meshData.length)
  meshData.forEach(([m, color], i) => {
    cubes.setMatrixAt(i, m)
    cubes.setColorAt(i, color)
  })
  const flame = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    new T.MeshBasicMaterial({ color: 0xffe464 }),
    fires.length,
  )
  scene.add(cubes, flame)
  return (t) => {
    fires.forEach(({ x, y, z }, i) => {
      const h = 0.216 + 0.061 * Math.sin(13 * t + i * 2.7)
      o.position.set(x, y - 0.05 + h * 0.3, z)
      o.rotation.set(0, 0, Math.sin(t * 7 + i) * 0.16)
      o.scale.set(0.071, h, 0.071)
      o.updateMatrix()
      flame.setMatrixAt(i, o.matrix)
    })
    flame.instanceMatrix.needsUpdate = true
  }
}
