import { paint, random } from './art.js'

// Each row is a five-bit scanline. At native resolution the stems stay
// aligned with the rest of the framebuffer, including fractional CSS sizes.
const alphabet = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [15, 16, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 17, 17, 17, 17, 14],
  1: [4, 12, 4, 4, 4, 4, 14],
  2: [30, 1, 1, 14, 16, 16, 31],
  3: [30, 1, 1, 14, 1, 1, 30],
  4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 16, 30, 1, 1, 30],
  6: [14, 16, 16, 30, 17, 17, 14],
  7: [31, 1, 2, 4, 4, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14],
  9: [14, 17, 17, 15, 1, 1, 14],
  '%': [25, 25, 2, 4, 8, 19, 19],
  '+': [0, 4, 4, 31, 4, 4, 0],
  '-': [0, 0, 0, 31, 0, 0, 0],
  '/': [1, 1, 2, 4, 8, 16, 16],
  '.': [0, 0, 0, 0, 0, 12, 12],
  ':': [0, 12, 12, 0, 12, 12, 0],
  '!': [4, 4, 4, 4, 4, 0, 4],
  '?': [14, 17, 1, 2, 4, 0, 4],
  '>': [16, 8, 4, 2, 4, 8, 16],
  '<': [1, 2, 4, 8, 4, 2, 1],
  '[': [14, 8, 8, 8, 8, 8, 14],
  ']': [14, 2, 2, 2, 2, 2, 14],
}
export function letters(g, text, x, y, color = '#ffeab2', scale = 1, weight = 0, space = 1, shadow = true) {
  const str = String(text).toUpperCase()
  const step = 5 * scale + space + weight
  const left = Math.round(x - (step * str.length - space) / 2)
  function print(dx, dy, c) {
    for (let i = 0; i < str.length; i++) {
      const glyph = alphabet[str[i]]
      if (!glyph) continue
      for (let j = 0; j < 7; j++) {
        g.fillStyle = Array.isArray(c) ? c[j] : c
        for (let k = 0; k < 5; k++)
          if (glyph[j] & (16 >> k)) {
            g.fillRect(left + dx + i * step + k * scale, Math.round(y) + dy + j * scale, scale + weight, scale)
          }
      }
    }
  }
  if (shadow) print(1, scale > 1 ? 2 : 1, '#0e0716')
  print(0, 0, color)
}

function emblem() {
  const { c, rect: R, line: L, poly: P, oval: O } = paint(54, 58)
  const ink = '#170d20',
    gold = '#e79214',
    light = '#fff69b',
    brass = '#813621'
  for (const s of [-1, 1]) {
    const x = (u) => 27 + s * u
    P(ink, x(0), 16, x(18), 0, x(19), 5, x(26), 4, x(22), 16, x(26), 20, x(14), 23, x(7), 20)
    P('#0a654e', x(1), 15, x(17), 3, x(18), 8, x(24), 6, x(20), 15, x(24), 18, x(14), 21, x(6), 18)
    L('#5fbc75', x(4), 16, x(21), 9)
    L('#47a965', x(9), 13, x(16), 7, 2)
  }
  for (const s of [-1, 1]) {
    const x = (u) => 27 + s * u
    O(ink, x(17), 49, 5)
    O(brass, x(17), 49, 4)
    O(gold, x(17), 49, 2)
    P(ink, x(-2), 19, x(11), 16, x(19), 24, x(21), 35, x(27), 41, x(6), 52, x(-1), 47, x(2), 38, x(-4), 24)
    P(brass, x(0), 20, x(10), 18, x(17), 24, x(19), 36, x(24), 40, x(5), 49, x(2), 46, x(4), 39, x(-2), 24)
    P(gold, x(0), 21, x(9), 19, x(15), 24, x(18), 37, x(6), 42, x(1), 28)
    P('#ffca26', x(1), 22, x(7), 19, x(14), 26, x(11), 27, x(15), 36, x(9), 38, x(3), 27)
    L(light, x(6), 23, x(10), 30, 2)
    L(light, x(4), 44, x(21), 36, 2)
    L(gold, x(4), 46, x(22), 38, 2)
    O(ink, x(7), 16, 6)
    O('#9e1927', x(7), 16, 5)
    O('#f33925', x(8), 15, 3)
    R('#ffb473', x(9), 13, 2, 2)
  }
  O(ink, 27, 13, 6)
  O('#dd1c27', 27, 12, 5)
  O('#ff7940', 26, 10, 2)
  return c
}

function titleArt() {
  const { c, p, rect: R } = paint(384, 89)
  const rng = random(546)
  const word = 'SLAY BELLS'
  const masks = []
  for (let i = 0; i < word.length; i++) {
    const ch = word[i]
    if (ch === ' ') continue
    const a = alphabet[ch]
    const start = i < 4 ? 12 + i * 34 : 196 + (i - 5) * 34
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 5; col++) {
        if (!(a[row] & (16 >> col))) continue
        for (let dy = 0; dy < 7; dy++) {
          const y = row * 7 + dy
          const x = start + col * 5 + Math.round(4 - y * 0.14)
          const h = Math.round(Math.abs(start - 175) * 0.04)
          masks.push([x, 12 + y + h, 9, y])
        }
      }
  }
  // Extruded lacquer letters. Snow sits on upward-facing edges only.
  for (const [color, d, b] of [
    ['#130916', 6, 9],
    ['#2d1021', 4, 8],
    ['#7c3023', 3, 6],
    ['#270d20', 3, 3],
    ['#fdb449', 2, 1],
    ['#fff2a1', 1, 0],
  ]) {
    for (const [x, y, w] of masks) R(color, x - d, y - d, w + 2 * d, 1 + 2 * d + b)
  }
  const ramp = [
    '#fff5b4',
    '#ffe76b',
    '#ffc83d',
    '#ffae28',
    '#ff8322',
    '#f44426',
    '#d7242d',
    '#ba192d',
    '#a20d2b',
    '#df2724',
  ]
  for (const [x, y, w, dy] of masks) {
    R(ramp[Math.floor(dy / 5)], x, y, w)
    if (rng() < 0.63) R('#fffcc932', x + Math.round(rng() * 6), y, 2)
  }
  const snowTop = new Map()
  for (const [x, y, w] of masks)
    for (let k = x; k < x + w; k++) snowTop.set(k, Math.min(y, snowTop.get(k) ?? 99))
  for (const [x, y] of snowTop) {
    if (y > 32) continue
    const height = 5 + Math.round(1.3 * Math.sin(x * 0.48) + rng() * 2)
    const drop = rng() < 0.06 ? 6 : 1
    R('#735676', x, y - height + 2, 1, height + drop + 2)
    R('#8ecae0', x, y - height + 1, 1, height + drop + 1)
    R('#fcffed', x, y - height, 1, height)
  }
  p.drawImage(emblem(), 144, 17)
  return c
}
export const logo = titleArt()
