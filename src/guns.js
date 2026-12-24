import { drawSpecial } from './workshop.js'
import { options } from './options.js'
import { paint, random } from './art.js'

const ink = '#100d1c',
  edge = '#2d233b',
  violet = '#493853',
  steel = '#65607a',
  silver = '#a6a4b4',
  white = '#ffefc2'
const brass = '#a44524',
  gold = '#f39826',
  shine = '#ffdb63',
  leather = '#591628',
  red = '#b41e33',
  scarlet = '#ff4841'
function cannon() {
  const { c, rect: R, poly: P, oval: O, line: L } = paint(200, 140)
  // Santa's glove, cuff and visible sleeve.
  P(ink, 48, 140, 51, 116, 59, 103, 54, 93, 67, 61, 122, 69, 137, 86, 149, 91, 178, 140)
  P(red, 130, 119, 148, 104, 174, 140, 140, 140)
  P(scarlet, 145, 116, 150, 113, 168, 140, 162, 140)
  P('#6b2334', 140, 137, 146, 127, 158, 140)
  P(red, 51, 140, 55, 120, 67, 120, 74, 140)
  P(edge, 58, 93, 68, 64, 129, 79, 141, 100, 122, 131, 72, 131)
  for (let i = 0; i < 4; i++) {
    const x = 139 - i * 4,
      y = 95 + i * 10
    O(ink, x, y, 10, 8)
    O(silver, x, y, 8, 7)
    O('#eee4d2', x - 1, y - 2, 7, 5)
    O(white, x, y - 4, 5, 3)
    R('#bebac3', x + 2, y, 4, 3)
  }
  for (let i = 0; i < 3; i++) {
    L(edge, 60, 101 + i * 6, 48, 121 + i * 6, 6)
    L('#efe3da', 61, 101 + i * 6, 51, 121 + i * 6, 5)
  }
  // Extra-long blued steel barrel in perspective.
  P(ink, 84, 12, 89, 6, 111, 6, 116, 12, 130, 89, 70, 89)
  for (const s of [-1, 1]) {
    const x = (u) => 100 + s * u
    P(violet, x(10), 10, x(14), 12, x(27), 77, x(17), 71)
    P(steel, x(8), 10, x(12), 10, x(22), 75, x(13), 75)
    L(s < 0 ? silver : edge, x(13), 14, x(23), 71, 2)
    P(edge, x(6), 11, x(9), 11, x(14), 71, x(7), 69)
  }
  P(steel, 92, 9, 108, 9, 112, 65, 88, 65)
  P(silver, 93, 9, 96, 9, 95, 64, 90, 64)
  P(violet, 98, 10, 103, 10, 105, 66, 96, 66)
  for (const [w, y, h] of [
    [15, 11, 6],
    [17, 26, 4],
    [20, 42, 7],
  ]) {
    R(ink, 100 - w, y - 1, w * 2 + 1, h + 3)
    R(brass, 101 - w, y, w * 2 - 1, h)
    R(gold, 103 - w, y, w * 2 - 6, h - 2)
    R(shine, 105 - w, y, w * 2 - 10, 2)
    R(white, 106 - w, y, 5, 2)
    R(leather, 99, y, 3, h)
  }
  R(ink, 97, 0, 7, 12)
  R(scarlet, 99, 2, 3, 6)
  R(white, 99, 2, 3, 2)
  // Cylinder, cutouts, beveled receiver.
  P(ink, 65, 58, 77, 47, 123, 47, 135, 58, 144, 90, 141, 111, 130, 124, 70, 124, 59, 111, 56, 90)
  for (const s of [-1, 1]) {
    const x = (u) => 100 + s * u
    P(edge, x(18), 50, x(24), 50, x(32), 59, x(41), 92, x(38), 109, x(30), 119, x(16), 118)
    P(steel, x(19), 50, x(24), 50, x(31), 60, x(33), 77, x(27), 71)
    P(violet, x(32), 61, x(39), 89, x(35), 91, x(27), 67)
    L(s < 0 ? silver : steel, x(24), 53, x(31), 66, 2)
    L(ink, x(30), 65, x(37), 93, 3)
    L(gold, x(32), 68, x(39), 91, 2)
    for (const [u, y] of [
      [32, 90],
      [29, 105],
      [23, 77],
    ]) {
      O(ink, x(u), y, 6, 7)
      O(brass, x(u), y, 4, 5)
      O(gold, x(u) - 1, y - 1, 3)
      O(shine, x(u) - 1, y - 2, 2)
      O(leather, x(u), y, 1)
    }
  }
  P(ink, 83, 45, 117, 45, 126, 60, 129, 104, 123, 133, 77, 133, 71, 104, 74, 60)
  P(brass, 84, 48, 116, 48, 123, 61, 125, 101, 119, 130, 81, 130, 75, 101, 77, 61)
  P(gold, 85, 48, 115, 48, 122, 62, 78, 62)
  L(shine, 85, 49, 114, 49, 2)
  P(ink, 83, 56, 117, 56, 121, 67, 122, 104, 116, 128, 84, 128, 78, 104, 79, 67)
  P(leather, 83, 63, 117, 63, 119, 104, 113, 124, 87, 124, 81, 104)
  P(red, 84, 64, 116, 64, 117, 100, 113, 111, 87, 111, 83, 100)
  P(scarlet, 85, 65, 93, 65, 89, 102, 84, 99)
  R('#f79965', 85, 67, 2, 22)
  for (const y of [65, 103]) {
    R(ink, 81, y, 39, 7)
    R(gold, 82, y + 1, 36, 3)
    R(shine, 83, y + 1, 27, 1)
    R(white, 85, y + 1, 5, 1)
  }
  for (const x of [83, 109]) {
    R(ink, x, 44, 10, 16)
    R(steel, x + 1, 46, 8, 9)
    R(silver, x + 1, 46, 7, 3)
    R(shine, x + 3, 49, 4, 3)
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    L(shine, 99, 86, 99 + Math.sin(a) * 12, 86 + Math.cos(a) * 12, 2)
    for (const s of [-1, 1]) {
      L(
        shine,
        99 + Math.sin(a) * 6,
        86 + Math.cos(a) * 6,
        99 + Math.sin(a + s * 0.44) * 10,
        86 + Math.cos(a + s * 0.44) * 10,
        2,
      )
    }
  }
  O(white, 100, 87, 3)
  return c
}

function scattergun() {
  const { c, p, rect: R, poly: P, oval: O, line: L } = paint(200, 140)
  // Two dark steel barrels, brass ribs and a striped fore-end.
  P(ink, 0, 131, 41, 77, 64, 62, 132, 62, 160, 103, 166, 140, 0, 140)
  P(red, 0, 137, 32, 93, 64, 124, 54, 140)
  P(scarlet, 0, 136, 35, 94, 42, 99, 15, 140)
  for (let i = 0; i < 7; i++) {
    const x = 34 + i * 6,
      y = 90 + 5 * i
    O(edge, x, y, 10, 12)
    O(silver, x, y, 8, 11)
    O(white, x, y - 3, 7, 8)
  }
  P(edge, 36, 81, 56, 62, 74, 60, 74, 103, 57, 104)
  for (let i = 0; i < 4; i++) {
    L(ink, 38 + i * 5, 78 + i * 6, 63 + i * 4, 63 + i * 7, 8)
    L(violet, 38 + i * 5, 78 + i * 6, 63 + i * 4, 63 + i * 7, 5)
  }
  for (const s of [-1, 1]) {
    const x = (n) => 100 + s * n
    P(ink, x(0), 11, x(18), 11, x(25), 17, x(49), 109, x(4), 112)
    for (let i = 0; i < 17; i++) {
      const color = [
        edge,
        violet,
        violet,
        steel,
        steel,
        silver,
        white,
        silver,
        silver,
        steel,
        steel,
        violet,
        violet,
        edge,
        edge,
        edge,
        ink,
      ][s === 1 ? i : 16 - i]
      P(color, x(2 + i * 1.24), 14, x(3 + i * 1.24), 14, x(6 + i * 2.35), 103, x(3 + i * 2.35), 103)
    }
    for (const y of [15, 42, 77]) {
      const n = 19 + Math.floor(y * 0.23)
      R(ink, Math.min(x(0), x(n)) - 2, y, n + 5, 9)
      R(brass, Math.min(x(0), x(n)), y + 1, n + 1, 6)
      R(gold, Math.min(x(0), x(n)), y + 1, n, 4)
      R(shine, x(n * 0.5) - 6, y + 1, 12, 3)
      R(white, x(n * 0.5) - 3, y + 1, 5, 2)
    }
  }
  R(ink, 96, 7, 9, 83)
  R(brass, 98, 10, 5, 80)
  R(shine, 98, 11, 2, 70)
  R(scarlet, 98, 4, 5, 9)
  P(ink, 54, 81, 146, 81, 159, 115, 148, 140, 52, 140, 41, 115)
  P(brass, 56, 84, 144, 84, 154, 115, 145, 140, 55, 140, 46, 115)
  P(leather, 60, 87, 140, 87, 150, 115, 142, 140, 58, 140, 50, 115)
  for (const x of [77, 123]) {
    O(ink, x, 108, 23)
    O(violet, x, 108, 21)
    O(edge, x, 109, 18)
    O(gold, x, 109, 15)
    O(brass, x, 109, 12)
    O(shine, x, 109, 9)
    O(ink, x, 109, 6)
  }
  R(ink, 90, 81, 20, 45)
  R(steel, 92, 84, 16, 44)
  R(edge, 96, 85, 10, 45)
  return c
}

const pistol = cannon(),
  shotgun = scattergun()
function flare(seed) {
  const { c, poly, oval, rect } = paint(144)
  const rng = random(seed)
  for (let i = 0; i < 17; i++) {
    const a = (i / 17) * 6.28,
      r = 24 + rng() * 46
    poly(
      '#ff6716',
      72,
      72,
      72 + Math.cos(a - 0.3) * 24,
      72 + Math.sin(a - 0.3) * 24,
      72 + Math.cos(a) * r,
      72 + Math.sin(a) * r,
      72 + Math.cos(a + 0.3) * 22,
      72 + Math.sin(a + 0.3) * 22,
    )
    if (i % 2) rect('#ffec5c', 72 + Math.cos(a + 0.17) * r, 72 + Math.sin(a + 0.17) * r, 3, 3)
  }
  oval('#ffb224', 72, 72, 25)
  oval('#fff284', 72, 71, 21)
  oval('#fffbe5', 72, 72, 15)
  return c
}
const flashes = Array.from({ length: 6 }, (_, i) => flare(6321 + i * 1901))
function shell(long) {
  const { c, rect: R } = paint(24, 12)
  const n = long ? 22 : 14
  R(ink, 0, 1, n, 10)
  R(brass, 1, 2, n - 2, 8)
  R(long ? red : gold, 2, 2, n - 5, 6)
  R(long ? scarlet : shine, 2, 3, n - 6, 2)
  R(shine, n - 6, 2, 4, 7)
  R(white, n - 6, 3, 4, 2)
  R(brass, n - 3, 2, 1, 8)
  R(ink, 2, 3, 2, 5)
  return c
}
const cases = [shell(false), shell(true)]

function peppermint() {
  const { c, rect: R, line: L, poly: P, oval: O } = paint(150, 210)
  const curve = []
  for (let i = 0; i <= 70; i++) {
    const a = 3.45 - (i / 70) * 3.45
    curve.push([54 + 30 * Math.cos(a), 41 - 30 * Math.sin(a)])
  }
  for (let i = 42; i < 140; i++) curve.push([84, i])
  for (const [x, y] of curve) O(ink, x, y, 10)
  curve.forEach(([x, y], i) => {
    const candy = i % 21 < 11
    O(candy ? leather : steel, x, y, 8)
    O(candy ? red : silver, x - 1, y - 1, 7)
    O(candy ? scarlet : white, x - 2, y - 2, 5)
    R('#ffedc5', x - 5, y - 3, 2, 2)
  })
  P(ink, 55, 210, 61, 126, 108, 124, 145, 210)
  P(red, 60, 210, 65, 136, 104, 144, 141, 210)
  P(scarlet, 70, 202, 69, 151, 87, 166, 94, 210)
  for (let i = 0; i < 7; i++) {
    const x = 61 + i * 8,
      y = 161 - i * 2
    O(ink, x, y, 9, 12)
    O(silver, x, y, 8, 11)
    O(white, x - 1, y - 3, 7, 7)
  }
  O(ink, 85, 131, 28, 25)
  O(violet, 85, 130, 26, 23)
  for (let i = 0; i < 4; i++) {
    const x = 62 + i * 11,
      y = 124 + i * 2
    O(ink, x, y, 8, 14)
    O(edge, x, y - 1, 7, 12)
    O(steel, x - 1, y - 4, 5, 7)
    R(silver, x - 3, y - 9, 6, 2)
  }
  L(ink, 84, 135, 102, 124, 13)
  L(violet, 85, 136, 103, 125, 10)
  L(steel, 86, 136, 104, 125, 3)
  return c
}
const cane = peppermint()

export function drawGun(g, game, t, baseline) {
  const p = game.player
  const swing = (game.time - (game.meleeAt ?? -1)) / 0.45
  if (swing < 1) {
    const speed = Math.sin(Math.PI * swing)
    g.save()
    g.translate(Math.round(g.canvas.width / 2 + 169 - speed * 169), Math.round(327 - speed * 140))
    g.rotate(0.48 - speed * 1.52)
    g.drawImage(cane, -80, -83)
    g.restore()
    return
  }
  const bob = options.still ? 0 : p.bob
  const age = game.time - (game.firedAt ?? -100)
  const heavy = p.weapon === 1
  const cycle = heavy && age < 0.72 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (age - 0.12) / 0.6))) : 0
  const switchBob = Math.max(0, 1 - (game.time - (game.switchedAt ?? -10)) * 5)
  const x = Math.round(g.canvas.width / 2 + Math.sin(p.walk) * bob * 7 + cycle * 19)
  const y = Math.round(
    baseline -
      105 +
      game.kick * 11 +
      Math.abs(Math.cos(p.walk)) * bob * 5 +
      (options.still ? 0 : Math.sin(t * 2) * 1.3) +
      switchBob * 95 +
      cycle * 39,
  )
  if (p.weapon >= 2) return drawSpecial(g, game, t, x, y - 14)
  const recoil = game.kick * (heavy ? 19 : 10)
  if (game.kick > 0.56 && !options.dim) {
    const flash = flashes[Math.floor(game.time * 80) % flashes.length]
    if (heavy) {
      g.drawImage(flash, x - 91, y - 100)
      g.drawImage(flashes[Math.floor(game.time * 110) % 6], x - 52, y - 100)
    } else g.drawImage(flash, x - 72, y - 87)
  }
  // Draw independent barrel and receiver sections during recoil. A break-action
  // cycle lowers the shotgun and throws the two spent shells in separate arcs.
  g.save()
  g.translate(x, y)
  g.rotate(cycle * 0.26)
  if (heavy) {
    const rise = Math.floor(recoil)
    g.drawImage(shotgun, 0, 0, 200, 80, -100, -rise, 200, 81 + rise)
    g.drawImage(shotgun, 0, 80, 200, 60, -100, 80, 200, 60)
  } else {
    const rise = Math.floor(recoil)
    g.drawImage(pistol, 0, 0, 200, 44, -100, -rise, 200, 45 + rise)
    g.drawImage(pistol, 0, 44, 200, 96, -100, 44, 200, 96)
    const hammer = Math.floor(game.kick * 10)
    g.fillStyle = ink
    g.fillRect(-6, 56 + hammer, 12, 10)
    g.fillStyle = steel
    g.fillRect(-5, 57 + hammer, 10, 7)
    g.fillStyle = silver
    g.fillRect(-4, 58 + hammer, 8, 2)
  }
  g.restore()
  if (game.firedAt != null && game.firedWeapon < 2 && age < 0.78) {
    const type = game.firedWeapon
    for (let i = 0; i <= type; i++) {
      const u = (age - (type ? 0.26 : 0.03) - i * 0.065) / (type ? 0.43 : 0.29)
      if (u < 0 || u > 1) continue
      g.save()
      g.translate(
        Math.round(x + (i ? -1 : 1) * (28 + 143 * u)),
        Math.round(y + 53 - u * (type ? 290 : 201) + u * u * 317),
      )
      g.rotate(u * 11 + i * 3)
      g.drawImage(cases[type], -10, -6)
      g.restore()
    }
  }
}
