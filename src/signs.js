import * as T from '../vendor/three.webgpu.min.js'
import { paint, texture } from './art.js'
import { letters } from './type.js'

// Four faces keep the sign readable from either side of an open gallery.
export function liftSigns(scene, game, block) {
  const signs = []
  for (const lift of [game.lift, ...game.platforms]) {
    const exit = lift === game.lift
    const { x, z } = lift
    const roof = game.roof(x, z)
    const top = exit ? game.ground(lift) : lift.upper
    const y = Math.min(top + 3.45, roof - 0.65)
    const size = 2.15
    block('trim', x, y, z, size, 0.82, size)
    block('iron', x, y - 0.43, z, size + 0.07, 0.09, size + 0.07)
    for (const u of [-0.85, 0.85])
      for (const v of [-0.85, 0.85]) block('pillar', x + u, (roof + y) / 2, z + v, 0.082, roof - y, 0.082)
    const { c, p, rect, line } = paint(100, 32)
    const map = texture(c)
    const faces = new T.InstancedMesh(new T.PlaneGeometry(size, 0.72), new T.MeshBasicMaterial({ map }), 4)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        dist = size / 2 + 0.01
      faces.setMatrixAt(
        i,
        new T.Matrix4().makeRotationY(a).setPosition(x + Math.sin(a) * dist, y, z + Math.cos(a) * dist),
      )
    }
    scene.add(faces)
    let last = -1
    signs.push((t) => {
      const locked = exit && game.boss && !game.boss.dead
      const phase = locked ? 3 : Math.floor(t * 4) % 3
      if (last === phase) return
      last = phase
      const color = locked ? '#ff7754' : exit ? '#71ffd3' : '#97e3ff'
      rect('#22142a', 0, 0, 100, 32)
      rect('#b77540', 1, 1, 98, 30)
      rect('#291a2b', 2, 2, 96, 28)
      rect(locked ? '#641c29' : exit ? '#103737' : '#172e4b', 4, 4, 92, 24)
      letters(p, locked ? 'LOCK' : exit ? 'EXIT' : 'LIFT', 50, 8, color, 2, 1, 3)
      for (const mid of [13, 86]) {
        for (let i = 0; i < 3; i++) {
          const h = 7 + i * 6
          const shade = i === phase || locked ? color : '#756176'
          line(shade, mid - 5, h, mid, h + 3, 2)
          line(shade, mid, h + 3, mid + 5, h, 2)
        }
      }
      map.needsUpdate = true
    })
  }
  return (t) => signs.forEach((draw) => draw(t))
}
