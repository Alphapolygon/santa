import * as T from '../vendor/three.webgpu.min.js'
import { TILE } from './levels.js'
import { dungeon } from './dungeon.js'

import { sprite, paint } from './art.js'
import { pine, pickup } from './decor.js'
import { actor } from './enemies.js'

function effects(scene) {
  const o = new T.Object3D(),
    color = new T.Color()
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ fog: false }), 1024)
  // Allocate per-instance attributes before the WebGPU pipeline is compiled.
  mesh.setColorAt(0, color)
  mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled = false
  scene.add(mesh)
  let count = 0
  function particle(tint, x, y, z, w, d = w, angle = 0, pitch = 0) {
    if (count >= 1024) return
    o.position.set(x, y, z)
    o.rotation.set(pitch, angle, 0, 'YXZ')
    o.scale.set(w, w, d)
    o.updateMatrix()
    mesh.setMatrixAt(count, o.matrix)
    mesh.setColorAt(count++, color.setHex(tint))
  }
  return (game) => {
    count = 0
    for (const b of game.shots) {
      const theta = Math.atan2(b.vx, b.vz)
      const pitch = -Math.atan2(b.vy, Math.hypot(b.vx, b.vz))
      const w = b.friendly ? 0.036 : 0.13
      particle(b.tint, b.x, b.y, b.z, w, b.friendly ? 0.76 : 0.22, theta, pitch)
      particle(0xfffdd4, b.x, b.y, b.z, w * 0.52, b.friendly ? 0.8 : 0.25, theta, pitch)
      if (!b.friendly)
        for (let k = 1; k < 6; k++) {
          const d = 0.012 * k
          particle(b.tint, b.x - b.vx * d, b.y - b.vy * d, b.z - b.vz * d, w * (1 - k / 6), 0.15, theta, pitch)
        }
    }
    for (const s of game.sparks) particle(s.tint, s.x, s.y, s.z, s.size * Math.min(1, s.life * 7))
    mesh.count = count
    if (count) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor.needsUpdate = true
    }
  }
}

export function makeView(game) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(72, 1, 0.04, 90)
  scene.background = new T.Color(0x291e39)
  scene.fog = new T.FogExp2(0x160f22, 0.049)

  const fx = effects(scene)
  const lights = dungeon(scene, game)
  const { c, oval } = paint(32)
  oval('#ffffff', 16, 16, 15)
  const shade = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(c),
    color: 0x100a22,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  })
  function shadow(size) {
    const o = new T.Mesh(new T.PlaneGeometry(size, size * 0.73), shade)
    o.rotation.x = -Math.PI * 0.5
    scene.add(o)
    return o
  }
  const tree = sprite(pine(), 2.3, 3.45)
  for (const prop of game.props) {
    const o = tree.clone()
    o.position.set(prop.x, game.ground(prop) + 1.725, prop.z)
    shadow(2.6).position.set(prop.x, game.ground(prop) + 0.016, prop.z)
    scene.add(o)
  }
  for (const item of game.loot) {
    const o = sprite(pickup(item.type), 0.94, 0.94)
    o.position.set(item.x, 0.12, item.z)
    item.obj = o
    scene.add(o)
  }
  for (const e of game.units) {
    const o = actor(e)

    e.obj = o
    e.shadow = shadow(e.radius * 3)
    scene.add(o)
  }
  const update = (t, aspect) => {
    const p = game.player
    if (camera.aspect !== aspect) {
      camera.aspect = aspect
      camera.updateProjectionMatrix()
    }
    camera.position.set(p.x, p.eye + p.height + Math.sin(p.walk * 2) * 0.036 * p.bob, p.z)
    camera.rotation.set(p.pitch + game.kick * 0.025, -p.yaw, Math.sin(p.walk) * 0.005 * p.bob, 'YXZ')

    lights(t)
    for (const d of game.doors) d.obj.position.y = game.ground(d) + 2.1 + d.open * 4.3
    for (const item of game.loot) {
      item.obj.visible = !item.taken
      item.obj.position.y = game.ground(item) + 0.64 + 0.08 * Math.sin(t * 3 + item.x)
    }
    for (const e of game.units) {
      e.obj.animate(t)
      e.obj.position.y += game.ground(e)
      e.shadow.position.set(e.x, game.ground(e) + 0.018, e.z)
    }
    fx(game)
  }
  return { scene, camera, update }
}
