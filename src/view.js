import { palette } from './palettes.js'
import * as T from '../vendor/three.webgpu.min.js'
import { options } from './options.js'
import { makeMarks } from './marks.js'
import { parcels } from './parcels.js'
import { dungeon } from './dungeon.js'

import { sprite, paint } from './art.js'
import { pine, pickup } from './decor.js'
import { chimeRadius } from './attacks.js'
import { weaponIcon } from './workshop.js'
import { actor } from './enemies.js'

function cherryBomb() {
  const { c, oval, rect, line } = paint(24)
  oval('#210f23', 11, 14, 9)
  oval('#861527', 11, 14, 8)
  oval('#e72629', 10, 13, 7)
  oval('#ff5938', 9, 11, 5)
  rect('#ffe176', 6, 9, 4, 2)
  rect('#ffb537', 9, 4, 5, 3)
  line('#ffe59a', 12, 4, 16, 2, 2)
  rect('#ff922c', 14, 2, 7)
  rect('#fffde5', 16, 0, 2, 5)
  rect('#310e27', 7, 12, 10, 5)
  rect('#310e27', 9, 16, 6, 3)
  rect('#ffe379', 8, 13, 3, 2)
  rect('#ffe379', 13, 13, 3, 2)
  return c
}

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
  const cherry = sprite(cherryBomb(), 0.54, 0.54),
    bombs = []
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
    let used = 0,
      thrown = 0
    for (const bomb of bombs) bomb.visible = false
    for (const orb of orbs) orb.visible = false
    // Show area attacks at their locked coordinates, even after the
    // player dodges. Conform the warning ring to individual stair treads.
    for (const e of game.units) {
      if (e.dead || !e.attack) continue
      if (e.dash > 0) {
        for (const s of [-1, 1])
          for (let i = 0; i < 8; i++) {
            const side = s * 0.49
            const x = e.x + side * Math.cos(e.aim) - Math.sin(e.aim) * i * 0.19
            const z = e.z + side * Math.sin(e.aim) + Math.cos(e.aim) * i * 0.19
            particle(
              e.color,
              x,
              game.ground(e) + 0.32 + Math.sin(game.time * 30 + i) * 0.16,
              z,
              0.1 - i * 0.009,
            )
          }
      }
      if (!(e.wind > 0)) continue
      if (e.attack === 'charge') {
        for (let i = 0; i < 10; i++) {
          const h = game.ground(e) + 0.1 + ((i * 0.091 + game.time * 2) % 1)
          const a = i * 2.4 + game.time * 4
          particle(e.color, e.x + Math.sin(a) * 0.67, h, e.z + Math.cos(a) * 0.67, 0.065)
        }
      }
      if (e.attack !== 'chime') continue
      const t = e.target
      for (let j = 0; j < 2; j++) {
        const radius = j ? (chimeRadius * e.wind) / e.windup : chimeRadius
        const height = game.ground(t)
        for (let i = 0; i < 48; i++) {
          const a = (i * Math.PI) / 24 + game.time * (j ? 1 : -0.5)
          const x = t.x + Math.sin(a) * radius,
            z = t.z + Math.cos(a) * radius
          const y = game.floor(x, z)
          if (Math.abs(y - height) > 1.5) continue
          particle(i % 6 ? e.color : 0xfffba6, x, y + 0.07, z, 0.087, 0.17, a + Math.PI / 2)
          if (!j && i % 3 === 0) {
            const h = 0.55 + (1 - e.wind / e.windup) * 0.48
            particle(e.color, x, y + h - 0.12, z, 0.035, 0.15, a, Math.PI / 2)
            if (i % 6 === 0) particle(0xffe26e, x, y + h, z, 0.04, 0.14, a + Math.PI / 2)
          }
        }
      }
    }
    // Beaded lightning links, each with a white filament and a green fringe.
    for (const arc of game.arcs) {
      const { to, until } = arc,
        p = game.player
      // Keep the first bolt anchored to the muzzle while strafing.
      const from = arc.from.muzzle
        ? {
            x: p.x + Math.sin(p.yaw) * 0.68,
            y: p.eye + p.height - 0.15 + Math.tan(p.pitch) * 0.68,
            z: p.z - Math.cos(p.yaw) * 0.68,
          }
        : arc.from
      let prev = from
      const length = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z)
      const n = Math.min(48, Math.max(4, Math.ceil(length * 3.5)))
      for (let i = 1; i <= n; i++) {
        const f = i / n,
          amp = Math.sin(f * Math.PI) * 0.17,
          phase = i * 23.45 + Math.floor(game.time * 36)
        const x = from.x + (to.x - from.x) * f + amp * Math.sin(phase)
        const y = from.y + (to.y - from.y) * f + amp * Math.cos(phase * 3)
        const z = from.z + (to.z - from.z) * f + amp * Math.sin(phase * 4)
        const dx = x - prev.x,
          dy = y - prev.y,
          dz = z - prev.z
        const w = 0.018 + (0.035 * (until - game.time)) / 0.16
        particle(
          i % 3 ? 0xacffcd : 0xffffff,
          x - dx * 0.5,
          y - dy * 0.5,
          z - dz * 0.5,
          w,
          Math.hypot(dx, dy, dz) + 0.018,
          Math.atan2(dx, dz),
          -Math.atan2(dy, Math.hypot(dx, dz)),
        )
        particle(i % 4 ? 0x16ff86 : 0xffe958, x, y, z, w * 1.6)
        prev = { x, y, z }
      }
    }
    for (const e of game.units)
      if (!e.dead && e.frozen > 0) {
        const h = game.ground(e)
        for (let i = 0; i < 18; i++) {
          const a = i * 2.39 + game.time * 1.6
          const rise = (i / 18 + game.time * 0.72) % 1
          particle(
            i % 2 ? 0xd9ffff : 0x74eaff,
            e.x + Math.sin(a) * e.radius,
            h + rise * e.height,
            e.z + Math.cos(a) * e.radius,
            0.047,
            0.16,
            a,
            Math.PI / 2,
          )
        }
      }
    for (const item of game.loot) {
      if (item.type !== 'weapon' || item.taken) continue
      const tint = [0xff426a, 0x68f9ff, 0x4eff91, 0xffcb32][item.index - 2]
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 + game.time * 1.55
        particle(
          tint,
          item.x + Math.sin(a) * 0.74,
          game.ground(item) + 0.065,
          item.z + Math.cos(a) * 0.74,
          0.043,
          0.19,
          a + Math.PI / 2,
        )
        if (i % 4 === 0)
          particle(
            0xffffb1,
            item.x + Math.sin(a) * 0.85,
            game.ground(item) + 0.15 + ((game.time * 0.72 + i / 16) % 1) * 1.2,
            item.z + Math.cos(a) * 0.85,
            0.042,
          )
      }
    }
    for (const b of game.shots) {
      const theta = Math.atan2(b.vx, b.vz)
      const pitch = -Math.atan2(b.vy, Math.hypot(b.vx, b.vz))
      // The visible tracer starts just below the camera at the muzzle, then
      // converges with the ballistic path before reaching the target.
      if (b.friendly) {
        const age = 2.9 - b.life
        if (b.kind) {
          const n = b.kind === 'star' ? 22 : b.kind === 'ice' ? 17 : 9
          for (let i = 0; i < n; i++) {
            const lag = i * (b.kind === 'star' ? 0.008 : 0.004)
            if (lag > age) break
            const t = 1 - i / n,
              angle = i * 1.24 + game.time * 23
            const radius = b.kind === 'ice' ? 0.135 : b.kind === 'star' ? 0.18 : 0.078
            const x = b.x - lag * b.vx,
              z = b.z - lag * b.vz
            const y = b.y - lag * b.vy - 0.18 * Math.max(0, 1 - (age - lag) * 9)
            const c = b.kind === 'star' ? [0xff4326, 0xffcd28, 0xff478d][i % 3] : b.tint
            const dx = Math.cos(angle) * radius,
              dy = Math.sin(angle) * radius
            particle(
              i % 2 ? c : 0xfff9d1,
              x + dx * Math.cos(theta),
              y + dy,
              z - dx * Math.sin(theta),
              0.064 * t,
              0.16 * t,
              theta,
              pitch,
            )
            if (b.kind === 'ice')
              particle(0x169eff, x - dx * Math.cos(theta), y - dy, z + dx * Math.sin(theta), 0.044 * t)
            if (b.kind === 'mint')
              particle(
                0xfffcfa,
                x + Math.cos(theta) * b.side * 0.16 * lag * 10,
                y,
                z - Math.sin(theta) * b.side * 0.16 * lag * 10,
                0.038 * t,
              )
          }
          if (b.kind === 'star') {
            particle(0xad1a35, b.x, b.y, b.z, 0.29, 0.58, theta, pitch)
            particle(0xffdf56, b.x, b.y, b.z, 0.33, 0.13, theta, pitch)
          }
        }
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
      if (b.kind === 'bomb') {
        if (thrown === bombs.length) {
          const bomb = bombs.length ? cherry.clone() : cherry
          bombs.push(bomb)
          scene.add(bomb)
        }
        const bomb = bombs[thrown++]
        bomb.visible = true
        bomb.position.set(b.x, b.y, b.z)
        particle(0xfffcab, b.x + 0.08, b.y + 0.24 + Math.sin(game.time * 36) * 0.03, b.z, 0.055)
        continue
      }
      if (b.kind === 'seeker') {
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + game.time * 8
          particle(
            0xff9aff,
            b.x + Math.cos(a) * 0.21,
            b.y + Math.sin(a) * 0.21,
            b.z + Math.sin(a) * 0.15,
            0.095,
          )
        }
      }
      const w = b.kind === 'seeker' ? 0.22 : 0.13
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
    const o =
      item.type === 'weapon'
        ? sprite(weaponIcon(item.index), 1.85, 1.15)
        : sprite(pickup(item.type), 0.94, 0.94)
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
      if (e.frozen > 0 && !e.dead) e.obj.material.color.setHex(0x53caff).multiplyScalar(2)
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
