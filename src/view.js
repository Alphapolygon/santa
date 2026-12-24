import { palette } from './palettes.js'
import * as T from '../vendor/three.webgpu.min.js'
import { options } from './options.js'
import { makeMarks } from './marks.js'
import { parcels } from './parcels.js'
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
  const { c, p } = paint(48)
  const gradient = p.createRadialGradient(24, 24, 1, 24, 24, 24)
  gradient.addColorStop(0, '#ffffffdb')
  gradient.addColorStop(0.3, '#ffffff84')
  gradient.addColorStop(1, '#ffffff00')
  p.fillStyle = gradient
  p.fillRect(0, 0, 48, 48)
  const orbs = Array.from({ length: 14 }, () => {
    const halo = sprite(c, 0.79, 0.79)
    Object.assign(halo.material, {
      blending: T.AdditiveBlending,
      transparent: true,
      alphaTest: 0,
      depthWrite: false,
    })
    scene.add(halo)
    return halo
  })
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
    let used = 0
    for (const orb of orbs) orb.visible = false
    for (const b of game.shots) {
      const theta = Math.atan2(b.vx, b.vz)
      const pitch = -Math.atan2(b.vy, Math.hypot(b.vx, b.vz))
      // The visible tracer starts just below the camera at the muzzle, then
      // converges with the ballistic path before reaching the target.
      if (b.friendly) {
        const age = 2.9 - b.life
        for (let i = 0; i < 6; i++) {
          const lag = 0.0035 * i
          if (lag > age - 0.005) break
          const drop = 0.16 * Math.max(0, 1 - (age - lag) * 9) ** 2
          particle(
            i === 0 ? 0xfff8ba : b.tint,
            b.x - b.vx * lag,
            b.y - b.vy * lag - drop,
            b.z - b.vz * lag,
            0.033 - i * 0.004,
            0.19,
            theta,
            pitch,
          )
        }
        continue
      }
      if (used < orbs.length) {
        const orb = orbs[used++]
        orb.visible = true
        orb.position.set(b.x, b.y, b.z)
        orb.material.color.setHex(b.tint)
        orb.material.opacity = options.dim ? 0.38 : 0.86
      }
      const w = 0.13
      particle(b.tint, b.x, b.y, b.z, w, 0.22, theta, pitch)
      particle(0xfffdd4, b.x, b.y, b.z, w * 0.52, 0.25, theta, pitch)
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
  const mood = palette(game.level)
  scene.background = new T.Color(mood.fog)
  scene.fog = new T.FogExp2(mood.fog, mood.density)
  const marks = makeMarks(scene)
  const fx = effects(scene)
  const lights = dungeon(scene, game)
  const { c, oval } = paint(32)
  oval('#ffffff', 16, 16, 15)
  const shade = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(c),
    color: 0x100a22,
    transparent: true,
    opacity: 0.39,
    depthWrite: false,
  })
  function shadow(size) {
    const o = new T.Mesh(new T.PlaneGeometry(size, size * 0.73), shade)
    o.rotation.x = -Math.PI * 0.5
    scene.add(o)
    return o
  }
  const boxes = parcels(scene, game, shadow)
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
    if (camera.aspect !== aspect || camera.fov !== options.fov) {
      camera.fov = options.fov
      camera.aspect = aspect
      camera.updateProjectionMatrix()
    }
    const bob = options.still ? 0 : p.bob
    camera.position.set(p.x, p.eye + p.height + Math.sin(p.walk * 2) * 0.036 * bob, p.z)
    camera.rotation.set(
      p.pitch + (options.still ? 0 : game.kick * 0.025),
      -p.yaw,
      Math.sin(p.walk) * 0.005 * bob,
      'YXZ',
    )

    for (const e of game.units) {
      // A defeated monster no longer blocks Santa. Avoid walking through
      // the billboard as a full-screen cutout on the last death frame.
      e.obj.visible = !e.dead || Math.hypot(p.x - e.x, p.z - e.z) > 0.68 || !!e.deck
      e.obj.animate(t)
      e.obj.position.y += game.ground(e)
    }
    lights(t)
    for (const d of game.doors) d.obj.position.y = game.doorBottom(d) + d.obj.scale.y * 0.5
    for (const item of game.loot) {
      item.obj.visible = !item.taken
      item.obj.position.y = game.ground(item) + 0.64 + 0.08 * Math.sin(t * 3 + item.x)
    }
    for (const e of game.units) {
      lights.tint(e.obj, t)
      e.shadow.position.set(e.x, game.ground(e) + 0.018, e.z)
    }
    boxes(t)
    marks(game)
    fx(game)
  }
  function dispose() {
    const geometries = new Set(),
      materials = new Set()
    scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose()
      if (o.geometry && !o.isSprite) geometries.add(o.geometry)
      if (o.material) materials.add(o.material)
    })
    for (const g of geometries) g.dispose()
    for (const m of materials) {
      if (!m.userData.sharedAnimation) m.map?.dispose()
      m.dispose()
    }
    boxes.dispose()
    lights.dispose()
    scene.clear()
  }
  return { scene, camera, update, dispose }
}
