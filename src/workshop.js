import { paint } from './art.js'
import { options } from './options.js'

const ink = '#100c1e',
  iron = '#33263e',
  silver = '#a7a5bc',
  brass = '#a74a20',
  gold = '#fdad32',
  cream = '#fff0c1'
const tones = [
  ['#611632', '#ae1532', '#ff3548', '#fff0d6'],
  ['#102952', '#21549d', '#46eafe', '#d9ffff'],
  ['#0b382e', '#00805b', '#62ff85', '#f3ffac'],
  ['#561648', '#a22658', '#ff733c', '#ffee72'],
]
const sides = [-1, 1]
function body(index, frame) {
  const { c, rect: R, oval: O, line: L, poly: P } = paint(220, 136)
  const [dark, mid, hot, light] = tones[index - 2]
  const phase = (frame * Math.PI) / 4
  function jewel(x, y, w, h = w) {
    for (const [i, t] of [ink, brass, gold, ink, dark, mid, hot].entries())
      if (w > i && h > i) O(t, x, y, w - i, h - i)
    O(light, x - 2, y - 3, Math.max(1, w * 0.23), Math.max(1, h * 0.24))
    R(cream, x - 3, y - 5, 3, 2)
  }
  function band(x, y, w) {
    R(ink, x - w - 1, y - 1, w * 2 + 3, 9)
    R(brass, x - w, y, w * 2 + 1, 6)
    R(gold, x - w + 2, y, 2 * w - 4, 4)
    R(cream, x - w + 4, y, Math.round(w * 0.7), 2)
    for (const s of sides) R(iron, x + s * (w - 4), y + 2, 2, 2)
  }
  function star(x, y, r, col) {
    const pts = []
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        l = i % 2 ? r * 0.48 : r
      pts.push(x + Math.sin(a) * l, y - Math.cos(a) * l)
    }
    P(col, ...pts)
  }
  // Foreshortened housing with paired gauntlets.
  for (const s of sides) {
    const x = (n) => 110 + s * n
    P(ink, x(18), 130, x(36), 81, x(57), 76, x(93), 136, x(12), 136)
    P('#a21d38', x(48), 103, x(70), 104, x(88), 136, x(34), 136)
    for (let i = 0; i < 5; i++) {
      O(ink, x(48 + i * 5), 107 - i * 2, 9, 10)
      O(silver, x(48 + i * 5), 106 - i * 2, 7, 8)
      O(cream, x(47 + i * 5), 103 - i * 2, 6, 6)
    }
    for (let j = 0; j < 4; j++) {
      O(ink, x(50 - j * 3), 76 + j * 7, 12, 7)
      O(iron, x(50 - j * 3), 75 + j * 7, 10, 5)
      L('#716078', x(47 - j * 3), 72 + j * 7, x(56 - j * 3), 72 + j * 7, 2)
    }
  }
  P(ink, 87, 28, 133, 28, 163, 96, 158, 135, 62, 135, 57, 96)
  P(dark, 88, 36, 132, 36, 157, 94, 63, 94)
  for (const s of sides) {
    const x = (n) => 110 + s * n
    if (index === 2) {
      // Twinned peppermint barrels with counter-rotating stripes.
      for (let i = 0; i < 5; i++) {
        const w = 10 - i
        P(
          [ink, iron, mid, hot, dark][i],
          x(20 - w),
          10,
          x(20 + w),
          10,
          x(37 + w * 1.72),
          84,
          x(37 - w * 1.72),
          84,
        )
      }
      for (let j = 0; j < 7; j++) {
        const y = 13 + j * 11 + frame
        const m = 20 + (y - 10) * 0.22
        P(cream, x(m - 7), y, x(m + 7), y - 6, x(m + 8), y - 1, x(m - 6), y + 5)
        L('#e7a5a7', x(m - 6), y + 5, x(m + 8), y - 1)
      }
      for (const y of [10, 33, 58]) band(x(20 + (y - 10) * 0.22), y, 12 + Math.floor(y / 10))
      jewel(x(36), 85, 19, 21)
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + phase
        O(ink, x(36 + Math.sin(a) * 11), 85 + Math.cos(a) * 12, 3)
      }
    } else if (index === 3) {
      // Faceted ice fins around a suspended crystal.
      for (const [j, col] of [ink, mid, hot].entries()) {
        P(col, x(8 + j), 65, x(24), 32 + j * 4, x(38 - j), 6 + j * 4, x(34 - j), 46, x(23), 83)
        P(col, x(26), 85, x(48 - j), 37 + j * 4, x(46 - j), 74, x(37), 93)
      }
      P(light, x(24), 37, x(36), 13, x(27), 49, x(14), 62)
      L(cream, x(45), 46, x(35), 75, 2)
      for (const y of [65, 76, 87]) band(x(32), y, 15)
    } else if (index === 4) {
      const height = 14 + Math.round(3 * Math.sin(phase))
      P(ink, x(16), 81, x(36), height, x(48), height, x(45), 86)
      for (let j = 0; j < 8; j++) {
        const y = height + j * 8,
          dx = 40 - j * 1.1
        O(ink, x(dx), y, 13, 6)
        O(brass, x(dx), y, 12, 4)
        O(gold, x(dx), y - 1, 11, 2)
        L(j === frame ? cream : hot, x(dx - 8), y + 3, x(dx + 6), y + 3, 2)
      }
      jewel(x(42), height, 13)
      for (let j = 0; j < 16; j++) {
        const a = j / 15
        R(j % 2 ? light : hot, x(41 * (1 - a)), height + 16 * a + Math.sin(j * 4 + phase) * 3, 2, 2)
      }
      band(x(32), 80, 16)
    } else {
      // Imperial firework mortar, lacquer and brass trunnions.
      P(ink, x(21), 9, x(34), 10, x(54), 78, x(39), 102, x(15), 76)
      P(mid, x(22), 18, x(33), 17, x(49), 74, x(35), 80)
      L(hot, x(28), 23, x(42), 70, 4)
      for (let j = 0; j < 3; j++) star(x(28 + j * 5), 26 + j * 17, 6, cream)
      jewel(x(45), 82, 14)
    }
  }
  if (index === 5) {
    R(ink, 78, 7, 65, 58)
    R(dark, 81, 12, 59, 48)
    band(110, 8, 36)
    band(110, 25, 39)
    band(110, 53, 43)
    for (let j = 0; j < 6; j++) R(j <= frame ? light : mid, 88 + j * 8, 39, 5, 8)
  } else if (index === 3) {
    const y = 24 + Math.round(Math.sin(phase) * 4)
    P(ink, 110, y - 20, 123, y, 110, y + 33, 97, y)
    P(hot, 110, y - 17, 120, y, 110, y + 29, 100, y)
    P(cream, 110, y - 16, 110, y + 5, 101, y)
    P(mid, 110, y + 4, 119, y, 110, y + 26)
  } else if (index === 2) {
    R(ink, 100, 24, 21, 49)
    R(silver, 104, 27, 13, 42)
    R(iron, 107, 30, 7, 35)
  } else {
    jewel(110, 43, 20)
  }
  for (const [i, col] of [ink, brass, gold, iron, mid, dark].entries()) {
    const w = 32 - i
    P(
      col,
      110 - w,
      63 + i * 2,
      110 + w,
      63 + i * 2,
      110 + w + 8,
      92,
      110 + w - 2,
      126,
      112 - w,
      126,
      102 - w,
      92,
    )
  }
  band(110, 61, 31)
  for (const s of sides)
    for (let j = 0; j < 3; j++) {
      const x = 110 + s * (29 + j)
      R(ink, x - 3, 77 + j * 8, 7, 6)
      R(j === frame % 3 ? cream : hot, x - 2, 78 + j * 8, 5, 3)
    }
  jewel(110, 91, 23)
  if (index === 2) {
    for (let i = 0; i < 6; i++) {
      const a = phase + i * 1.047
      P(
        cream,
        110,
        91,
        110 + Math.cos(a) * 16,
        91 + Math.sin(a) * 16,
        110 + Math.cos(a + 0.48) * 16,
        91 + Math.sin(a + 0.48) * 16,
      )
    }
  } else if (index === 3) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      L(light, 110, 91, 110 + Math.sin(a) * 13, 91 + Math.cos(a) * 13, 2)
    }
  } else if (index === 4) P(cream, 114, 76, 101, 93, 110, 93, 107, 105, 119, 88, 111, 88)
  else {
    star(110, 91, 16, ink)
    star(110, 91, 14, light)
  }
  return c
}

const cache = new Map()
export function drawSpecial(g, game, t, x, y) {
  const i = game.player.weapon
  const phase = options.still ? 0 : Math.floor(game.time * (i === 2 && game.kick ? 35 : 8)) % 8
  const id = i * 8 + phase
  if (!cache.has(id)) cache.set(id, body(i, phase))
  const [, , hot, light] = tones[i - 2]
  const age = game.time - (game.firedAt ?? -1)
  if (age < 0.12 && game.firedWeapon === i && !options.dim) {
    const m = x + (i === 2 ? (game.player.mint % 2 ? 20 : -20) : 0)
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4 + age * 7,
        r = (k % 3 ? 18 : 32) * (1 - age * 4)
      g.fillStyle = k % 2 ? hot : light
      g.beginPath()
      g.moveTo(m - 6, y + 9)
      g.lineTo(m + Math.cos(a) * r, y + Math.sin(a) * r)
      g.lineTo(m + 6, y - 4)
      g.fill()
    }
    g.fillStyle = '#fffee6'
    g.fillRect(m - 6, y - 6, 13, 13)
  }
  g.drawImage(cache.get(id), x - 110, y + Math.round((i === 5 ? 16 : 6) * game.kick))
}

export function weaponIcon(index) {
  const { c, rect: R, oval: O, line: L, poly: P } = paint(64, 40)
  const [dark, mid, hot, light] = tones[index - 2]
  P(ink, 6, 11, 52, 11, 60, 21, 54, 27, 47, 26, 52, 36, 40, 36, 34, 26, 15, 26, 14, 21, 6, 21)
  R(mid, 9, 13, 43, 9)
  R(hot, 10, 14, 39, 3)
  L(brass, 38, 25, 42, 32, 5)
  R(gold, 18, 11, 3, 12)
  if (index === 2) {
    for (const y of [9, 19]) {
      R(ink, 2, y, 25, 8)
      R(hot, 3, y + 1, 24, 6)
      for (let i = 4; i < 26; i += 6) L(cream, i, y + 5, i + 3, y + 1, 2)
    }
  } else if (index === 3) {
    for (let i = 0; i < 3; i++) P(i === 1 ? light : hot, 1 + i * 6, 2 + i * 11, 25, 12, 24, 22)
  } else if (index === 4) {
    for (const y of [6, 21])
      for (let i = 0; i < 5; i++) {
        R(brass, 6 + i * 4, y, 3, 9)
        R(gold, 6 + i * 4, y, 2, 6)
      }
    L(light, 1, 7, 3, 26, 2)
  } else {
    R(dark, 2, 7, 32, 20)
    R(gold, 3, 7, 5, 20)
    R(mid, 9, 10, 24, 13)
    P(light, 21, 9, 24, 15, 30, 15, 25, 19, 27, 25, 21, 21, 15, 25, 17, 19, 12, 15, 19, 15)
  }
  O(ink, 39, 17, 10)
  O(gold, 39, 17, 8)
  O(dark, 39, 17, 7)
  O(hot, 39, 17, 5)
  O(light, 37, 15, 2)
  return c
}
