import { liftSigns } from './signs.js'
import { garlands } from './garlands.js'
import { chandeliers } from './chandeliers.js'
import { buildBalconies } from './balconies.js'
import { options } from './options.js'
import { vault, isWindow } from './vault.js'
import { foundry } from './foundry.js'
import * as T from '../vendor/three.webgpu.min.js'
import { RISERS } from './sectors.js'
import { TILE } from './levels.js'
import { paint, sprite, random, texture } from './art.js'
import { lightField } from './materials.js'

function fire(frame, cold) {
  const { c, rect: R, oval: O, poly: P } = paint(32, 64)
  const palette = cold
    ? ['#2240ab', '#18bcf0', '#7effff', '#faffff']
    : ['#c42616', '#ff681e', '#ffd724', '#fff7a4']
  const rng = random(frame + 817)
  for (let i = 0; i < 4; i++) {
    const w = 10 - 2 * i
    const h = 12 + 4 * i
    for (let k = 0; k < 8; k++) {
      const x = 16 + (rng() - 0.5) * w * 1.6
      P(palette[i], x - w * 0.4, 33, x + (rng() - 0.5) * 10, h + rng() * 15 - 6, x + w * 0.4, 34)
    }
    O(palette[i], 16, 34, w, 6 - i)
  }
  for (let i = 0; i < 9; i++) R(palette[i % 3], 6 + rng() * 20, rng() * 23, 1, 2)
  R('#1c1524', 12, 40, 8, 24)
  R('#744034', 14, 41, 3, 21)
  for (let i = 0; i < 11; i++) {
    R('#120f1b', i * 0.5 + 3, 36 + i, 27 - i, 1)
    if (i > 1) R('#603039', i * 0.5 + 5, 36 + i, 21 - i, 1)
  }
  R('#da7736', 4, 37, 24, 2)
  R('#ffe46e', 7, 37, 14)
  for (let i = 0; i < 3; i++) R('#d58a4c', 10, 44 + i * 5, 12, 2)
  return texture(c)
}

function halo(cold) {
  const { c, p } = paint(64)
  const g = p.createRadialGradient(32, 32, 1, 32, 32, 32)
  g.addColorStop(0, cold ? '#44ecffdb' : '#ffaf31c8')
  g.addColorStop(0.38, cold ? '#159afe55' : '#f25e1259')
  g.addColorStop(1, '#00000000')
  p.fillStyle = g
  p.fillRect(0, 0, 64, 64)
  const o = sprite(c, 2.7, 2.7)
  o.center.set(0.5, 0.5)
  Object.assign(o.material, {
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    alphaTest: 0,
  })
  return o
}

function banner() {
  const { c, rect: R, line: L, poly: P } = paint(56, 112)
  P('#310f24', 1, 4, 54, 4, 54, 89, 28, 111, 1, 89)
  P('#9d1731', 3, 5, 52, 5, 52, 88, 28, 108, 3, 88)
  for (let i = 0; i < 4; i++) {
    const x = 7 + i * 13
    R('#601831', x, 5, 4, 86)
    R('#ba2632', x + 5, 5, 4, 86)
  }
  for (const x of [6, 49]) {
    L('#ffa840', x, 5, x, 86, 2)
    L('#ffa840', x, 86, 28, 103, 2)
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.28
    const branch = (start, r, offset) =>
      L(
        '#ffd582',
        27 + Math.sin(a) * start,
        51 + Math.cos(a) * start,
        27 + Math.sin(a + offset) * r,
        51 + Math.cos(a + offset) * r,
        2,
      )
    branch(0, 18, 0)
    branch(9, 15, 0.37)
    branch(9, 15, -0.37)
  }
  R('#2d1730', 0, 1, 56, 4)
  R('#ebae54', 0, 1, 56, 2)
  return c
}

export function dungeon(scene, game) {
  const ice = game.level.theme === 'ice'
  const forge = game.level.theme === 'forge'
  const batches = {},
    lamps = [],
    cube = new T.BoxGeometry()
  const hanging = sprite(banner(), 1.45, 2.9)
  function block(kind, x, y, z, w, h, d, angle = 0) {
    const m = new T.Matrix4().makeRotationZ(angle)
    m.scale(new T.Vector3(w, h, d)).setPosition(x, y, z)
    ;(batches[kind] ??= []).push(m)
  }
  const lamp = (u, v, cold = false) => lamps.push({ u, v, cold, y: game.floor(u * TILE, v * TILE) + 2.4 })
  game.level.map.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      const x = i * TILE,
        z = j * TILE
      const zone = game.zones[j][i],
        roof = zone.roof
      const base = game.floor(x, z)
      const neighbors = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].filter(([u, v]) => !'#F'.includes(game.tile(i + u, j + v)))
      if (ch === '#' || ch === 'F') {
        const around = neighbors.map(([u, v]) => game.zones[j + v][i + u])
        if (around.length) {
          const bottom = Math.min(...around.map((z) => Math.min(z.base, z.top)))
          const top = Math.max(...around.map((z) => z.roof))
          const glass = ice && isWindow(i, j)
          const material = ch === 'F' ? 'furnace' : forge ? 'iron' : glass ? 'glass' : 'wall'
          if (glass)
            for (const [u, v] of neighbors)
              lamps.push({
                u: i + u * 0.72,
                v: j + v * 0.72,
                y: (top + bottom) / 2,
                cold: true,
                hidden: true,
                power: 0.65,
              })
          block(material, x, (top + bottom) / 2, z, TILE, top - bottom, TILE)
          if (ch === 'F')
            for (const [u, v] of neighbors) {
              lamps.push({
                u: i + u * 0.69,
                v: j + v * 0.69,
                y: bottom + (top - bottom) * 0.55,
                power: 1.55,
                cold: false,
                ember: true,
              })
            }
        }
        return
      }
      const strip = i === game.level.aisle && j > 4
      if (zone.dir) {
        if (zone.dir === 'E') {
          const slope = zone.top - zone.base
          const length = Math.hypot(TILE, slope)
          for (const side of [-1, 1]) {
            const railZ = z + side * (TILE / 2 - 0.13)
            for (const h of [0.26, 1.04]) {
              block(
                'trim',
                x,
                (zone.base + zone.top) * 0.5 + h,
                railZ,
                length,
                0.105,
                0.15,
                Math.atan2(slope, TILE),
              )
            }
            for (const t of [-0.4, 0, 0.4]) {
              const y = zone.base + slope * (0.5 + t)
              block('pillar', x + TILE * t, y + 0.44, railZ, 0.16, 1.24, 0.17)
              block('arch', x + TILE * t, y + 1.12, railZ, 0.21, 0.18, 0.21)
            }
          }
          if (Math.min(zone.base, zone.top) < 0) {
            for (const side of [-1, 1]) lamp(i, j + side * 0.385)
          }
        }
        for (let n = 0; n < RISERS; n++) {
          const alongZ = zone.dir === 'N' || zone.dir === 'S'
          const offset = ((n + 0.5) / RISERS - 0.5) * TILE
          const sx = x + (alongZ ? 0 : offset),
            sz = z + (alongZ ? offset : 0)
          const h = game.floor(sx, sz)
          const depth = TILE / RISERS
          block(
            strip ? 'runner' : 'step',
            sx,
            h - 0.105,
            sz,
            alongZ ? TILE : depth,
            0.21,
            alongZ ? depth : TILE,
          )
        }
      } else if (ch !== 'L' && ch !== 'U')
        block(
          forge ? (strip ? 'track' : 'grate') : strip ? 'rug' : ice ? 'frost' : 'floor',
          x,
          base - 0.12,
          z,
          TILE,
          0.24,
          TILE,
        )
      block(ice ? 'night' : 'roof', x, roof + 0.12, z, TILE, 0.24, TILE)
      if (j % 2 === 0) block('trim', x, roof - 0.125, z, TILE, 0.25, 0.36)
      for (const [u, v] of neighbors) {
        const other = game.zones[j + v][i + u]
        if (other.roof >= roof) continue
        block(
          'wall',
          x + u * (TILE * 0.5 + 0.1),
          (roof + other.roof) / 2,
          z + v * (TILE * 0.5 + 0.1),
          u ? 0.2 : TILE,
          roof - other.roof,
          v ? 0.2 : TILE,
        )
      }
      if (ch === 'L' || ch === 'k' || ch === 'm' || ch === 'w') lamp(i, j, true)
      if (ch === 'G') for (const s of [-1, 1]) lamp(i + s * 0.98, j + 0.62)
      if (ch === 'T') lamp(i, j)
      if (ch === 'h') lamp(i, j)
      for (const s of [-1, 1]) {
        if (game.tile(i + s, j) === '#' && j % 2 === 0) {
          const edge = x + s * 1.55
          block('pillar', edge, (base + roof) / 2, z, 0.42, roof - base, 0.91)
          block('trim', edge, roof - 0.65, z, 0.76, 0.32, 1.26)
          block('trim', edge, base + 0.21, z, 0.75, 0.42, 1.15)
          block('wall', edge - s * 0.68, roof - 0.51, z, 1.78, 0.44, 0.75, s * -0.58)
          if ((j + i) % 3 !== 1) lamp(i + s * 0.33, j)
        }
      }
      if (!ice && !zone.dir && ch !== 'S' && game.tile(i, j - 1) === '#' && i % 3 !== 0 && ch !== 'L') {
        const flag = hanging.clone()
        flag.position.set(x, base + 2.38, z - 1.42)
        scene.add(flag)
      }
    }),
  )
  for (const [i, j] of game.level.vaults ?? []) {
    const x = i * TILE,
      z = j * TILE,
      roof = game.roof(x, z),
      base = game.floor(x, z)
    for (const s of [-1, 1]) {
      const col = x + s * 2 * TILE
      for (const side of [-1, 1]) {
        block('pillar', col, base + 1.6, z + side * 1.65, 2.24, roof - base + 0.6, 0.44)
        block('trim', col, base - 0.5, z + side * 1.67, 2.7, 0.45, 0.53)
        block('trim', col, roof - 0.55, z + side * 1.67, 2.75, 0.56, 0.67)
        block('wall', col, roof - 0.17, z + side * 1.67, 2.96, 0.34, 0.83)
        lamp(i + s * 2, j + side * 0.69, side === 1)
      }
      for (let k = 0; k < 6; k++) {
        // Stepped voussoirs follow a shallow elliptical vault.
        const theta = ((k + 0.5) * Math.PI) / 12
        const dx = 4.75 * Math.sin(theta)
        const y = roof - 0.32 - 1.82 * (1 - Math.cos(theta))
        const len = (Math.hypot(4.75 * Math.cos(theta), 1.82 * Math.sin(theta)) * Math.PI) / 12
        const ang = -s * Math.atan2(1.82 * Math.sin(theta), 4.75 * Math.cos(theta))
        block('arch', x + s * dx, y, z, len + 0.055, 0.65, 2.08, ang)
        block('arch', x + s * dx, y + 0.45, z, len + 0.18, 0.79, 1.9, ang)
        block('trim', x + s * dx, y - 0.3, z, len + 0.045, 0.14, 2.18, ang)
      }
    }
    block('trim', x, roof - 0.55, z, 0.74, 1.1, 2.36)
  }
  const animate = forge ? foundry(scene, game, lamps) : ice ? vault(scene, game) : null
  for (const lift of game.platforms) {
    // Leave the two exits at their actual heights, only fill under the landing.
    block('iron', lift.x, lift.upper * 0.5, lift.z - TILE / 2 - 0.15, TILE, lift.upper, 0.3)
    lamp(lift.i, lift.j, true)
  }
  for (const item of game.loot) if (item.type === 'weapon') lamp(item.x / TILE, item.z / TILE, true)
  buildBalconies(game, block, lamps)
  garlands(scene, game)
  const signs = liftSigns(scene, game, block)
  const candles = chandeliers(scene, game, lamps)
  const field = lightField(game, lamps)
  for (const lift of game.platforms) {
    const deck = new T.Mesh(cube, field.material('lift'))
    deck.scale.set(TILE, 0.2, TILE)
    const sides = new T.Mesh(cube, field.material('iron'))
    sides.scale.set(TILE, lift.upper, TILE)
    lift.deck = deck
    lift.sides = sides
    scene.add(deck, sides)
  }
  for (const [kind, batch] of Object.entries(batches)) {
    const o = new T.InstancedMesh(cube, field.material(kind), batch.length)
    batch.forEach((m, i) => o.setMatrixAt(i, m))
    scene.add(o)
  }
  const lift = new T.Mesh(cube, field.material('lift'))
  lift.scale.set(TILE, 0.2, TILE)
  scene.add(lift)
  const { x: lx, z: lz } = game.lift
  for (const [u, v] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const edge = new T.Mesh(cube, field.material('wall'))
    edge.scale.set(u ? 0.15 : TILE, 5, v ? 0.15 : TILE)
    edge.position.set(lx + u * (TILE / 2 + 0.075), game.ground(game.lift) - 2.5, lz + v * (TILE / 2 + 0.075))
    scene.add(edge)
  }
  for (const d of game.doors) {
    const block = new T.Mesh(
      cube,
      field.material(
        d.type === 'S'
          ? forge
            ? 'iron'
            : ice && isWindow(d.i, d.j)
              ? 'glass'
              : 'wall'
          : ice
            ? 'clock'
            : 'gate',
      ),
    )
    const bottom = game.ground(d)
    const adjacent = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ].filter(([u, v]) => !game.wall(d.i + u, d.j + v))
    const height =
      Math.max(game.roof(d.x, d.z), ...adjacent.map(([u, v]) => game.roof(d.x + u * TILE, d.z + v * TILE))) -
      bottom
    block.position.set(d.x, bottom + height / 2, d.z)
    block.scale.set(TILE, height, TILE)
    scene.add(block)
    d.obj = block
  }
  const flames = [false, true].map((cold) => Array.from({ length: 6 }, (_, i) => fire(i, cold)))
  const glow = [halo(false), halo(true)]
  for (const l of lamps) {
    if (l.ember || l.hidden) continue
    if (Number.isInteger(l.u) && Number.isInteger(l.v)) continue
    l.o = new T.Sprite(new T.SpriteMaterial({ map: flames[+l.cold][0], alphaTest: 0.5, transparent: false }))
    l.o.scale.set(0.73, 1.46, 1)
    l.o.position.set(l.u * TILE, l.y - 0.21, l.v * TILE)
    l.halo = glow[+l.cold].clone()
    l.halo.position.copy(l.o.position)
    l.halo.position.y += 0.21
    scene.add(l.o, l.halo)
  }
  const update = (t) => {
    lift.position.set(lx, game.ground(game.lift) - 0.1, lz)
    for (const l of game.platforms) {
      l.deck.position.set(l.x, l.height - 0.1, l.z)
      l.sides.position.set(l.x, l.height - 0.2 - l.upper * 0.5, l.z)
    }
    signs(t)
    candles?.(t)
    animate?.(t)
    field.update(t)
    field.kick.value = options.dim ? 0 : game.kick ** 3
    for (const l of lamps)
      if (l.o) {
        // Skip fully fogged sconces in remote wings of the larger maps.
        const far = (game.player.x - l.o.position.x) ** 2 + (game.player.z - l.o.position.z) ** 2 > 60 * 60
        l.o.visible = l.halo.visible = !far
        if (far) continue
        l.o.material.map = flames[+l.cold][Math.floor(t * 13 + l.u * 7) % 6]
        l.halo.scale.setScalar(2.6 + 0.16 * Math.sin(t * 9 + l.u))
      }
  }
  update.tint = field.tint
  update.dispose = () => {
    for (const map of flames.flat()) map.dispose()
    field.dispose()
  }
  return update
}
