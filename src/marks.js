import * as T from '../vendor/three.webgpu.min.js'
import { paint, texture } from './art.js'

// A level-wide ring of marks in one draw. Keep the geometry static between
// impacts, including while the weapon itself is moving or reloading.
export function makeMarks(scene) {
  const { c, oval, rect, line } = paint(16)
  oval('#42222c', 8, 8, 6, 5)
  for (const [x, y] of [
    [1, 5],
    [14, 2],
    [5, 15],
    [15, 11],
  ]) {
    line('#231628', 8, 8, x, y, 1)
    rect('#967055', x, y + 1, 1, 1)
  }
  oval('#826056', 8, 9, 5, 4)
  oval('#1b101d', 8, 7, 5, 4)
  oval('#090713', 8, 8, 3, 3)
  rect('#c48351', 6, 12, 3, 1)
  const material = new T.MeshBasicMaterial({
    map: texture(c),
    alphaTest: 0.5,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(), material, 96)
  mesh.count = 0
  mesh.frustumCulled = false
  const obj = new T.Object3D()
  scene.add(mesh)
  let previous
  return (game) => {
    if (previous === game.marks.at(-1)) return
    previous = game.marks.at(-1)
    mesh.count = game.marks.length
    game.marks.forEach(({ x, y, z, nx, ny, nz, size, angle }, i) => {
      obj.position.set(x + nx * 0.003, y + ny * 0.003, z + nz * 0.003)
      obj.rotation.set((-ny * Math.PI) / 2, Math.atan2(nx, nz), angle, 'YXZ')
      obj.scale.setScalar(size)
      obj.updateMatrix()
      mesh.setMatrixAt(i, obj.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }
}
