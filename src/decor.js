import { paint, random } from './art.js'

export function pine() {
  const { c, rect, line, poly } = paint(96, 144),
    rng = random(227)
  rect('#371d29', 43, 96, 10, 48)
  rect('#663341', 45, 105, 4, 36)
  const bulbs = ['#ff325d', '#ffe759', '#75ffff', '#ff8728']
  for (let i = 0; i < 5; i++) {
    const y = 124 - i * 20,
      w = 45 - i * 7
    poly('#081e2a', 48, y - 48, 48 + w, y, 48, y + 8, 48 - w, y)
    for (let n = 0; n < 60; n++) {
      const side = n % 2 ? -1 : 1,
        span = rng()
      const x = 48 + side * span * w
      const end = y - span * 7 + rng() * 11
      const color = ['#0f383b', '#175348', '#186553', '#278468'][Math.floor(rng() * 4)]
      poly(color, x, end, x - 6 * side, end - 4, x - (6 + rng() * 6) * side, end - 17, x, end - 9)
      if (n % 4 === 0) line('#7ab7b4', x, end - 5, x - side * 4, end - 9, 2)
    }
    for (let n = -w + 3; n < w - 2; n += 2) {
      const h = y - 14 + Math.cos((n / w) * 2) * 4 + n * 0.12
      rect('#ffd9ac', 48 + n, h, 3, 1)
      if ((n + w) % 8 === 3) {
        const color = bulbs[Math.floor(rng() * bulbs.length)]
        rect(color + '45', 44 + n, h - 3, 9, 10)
        rect(color, 47 + n, h - 1, 4, 5)
        rect('#fffbc9', 48 + n, h, 2, 2)
      }
    }
  }
  poly('#ffab38', 48, 0, 51, 7, 60, 8, 53, 13, 55, 21, 48, 17, 41, 21, 43, 13, 36, 8, 45, 7)
  poly('#fff69e', 48, 1, 49, 10, 56, 9, 49, 13, 48, 17, 46, 12, 39, 9, 46, 9)
  return c
}

export function pickup(type) {
  const { c, rect, oval, line, poly } = paint(32)
  const ink = '#170f23',
    ivory = '#fff4d7'
  if (type === 'k') {
    oval(ink, 10, 10, 9)
    oval('#e57928', 10, 10, 8)
    oval('#ffcc3c', 10, 9, 7)
    oval('#61273a', 10, 9, 4)
    line(ink, 13, 13, 24, 24, 7)
    line('#ee8b29', 14, 14, 25, 25, 5)
    line('#ffdd49', 14, 13, 26, 25, 3)
    line(ivory, 13, 12, 25, 24)
    for (let i = 0; i < 2; i++) line('#ffd329', 16 + i * 5, 25 + i * 5, 20 + i * 5, 21 + i * 5, 2)
    rect(ivory, 7, 3, 6, 2)
  } else if (type === 'm') {
    line(ink, 12, 12, 23, 23, 7)
    line('#3f61a5', 14, 14, 25, 25, 5)
    line('#b6edff', 14, 13, 26, 25, 3)
    line('#ffffff', 13, 12, 25, 24)
    for (let i = 0; i < 2; i++) line('#82ccff', 16 + i * 5, 25 + i * 5, 20 + i * 5, 21 + i * 5, 2)
    oval(ink, 10, 10, 10)
    oval('#3e74a8', 10, 10, 9)
    oval('#cffbff', 10, 9, 8)
    oval('#38255e', 13, 6, 7)
    rect('#ffffff', 12, 5, 4, 1)
    rect('#ffffff', 13, 4, 1, 4)
  } else if (type === 'w') {
    line(ink, 0, 9, 16, 15, 7)
    line(ink, 12, 16, 25, 24, 7)
    line('#92533a', 14, 17, 26, 25, 5)
    line('#d9874b', 15, 17, 26, 25, 2)
    line('#5c6076', 1, 10, 16, 16, 4)
    line('#c4cbcc', 1, 10, 15, 16)
    rect('#eab039', 4, 11, 2, 6)
    rect('#eab039', 12, 14, 2, 6)
    line(ink, 16, 19, 14, 25, 4)
    line('#af6731', 16, 20, 14, 25, 2)
  } else if (type === 'b') {
    poly(ink, 3, 6, 16, 1, 29, 6, 27, 21, 16, 31, 5, 21)
    poly('#46ddff', 5, 7, 16, 3, 27, 7, 25, 20, 16, 28, 7, 20)
    poly('#1f559c', 8, 9, 16, 6, 24, 9, 22, 19, 16, 24, 10, 19)
    line(ivory, 16, 11, 16, 19, 2)
    line(ivory, 13, 14, 19, 14, 2)
  } else {
    rect(ink, 1, 9, 30, 22)
    rect(type === 'h' ? '#d5e0dc' : '#1f8365', 3, 10, 26, 18)
    rect(type === 'h' ? '#fff' : '#3aa079', 3, 10, 26, 4)
    rect(ink, 2, 14, 28, 2)
    if (type === 'h') {
      rect('#d51b3d', 13, 12, 6, 14)
      rect('#d51b3d', 8, 16, 16, 6)
    } else {
      for (let x = 8; x < 26; x += 6) {
        rect('#ffce67', x, 12, 4, 12)
        rect('#ff7312', x, 18, 4, 4)
      }
    }
  }
  return c
}
