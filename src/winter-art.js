// Extra monster cels share the original pixel brushes and bevel pass.
const ink = '#100b17',
  white = '#fffae5'
const brass = ['#57202a', '#aa4921', '#ef9525', '#ffe385']
const velvet = ['#25153f', '#482264', '#8b43bc', '#ed8cff']
const mint = ['#0f2638', '#106566', '#22daca', '#aaffef']
const cookie = ['#642235', '#ac4821', '#df7931', '#ffc674']
const hide = ['#291b31', '#553342', '#8b4e43', '#d38557']
const frost = ['#303953', '#5a8baf', '#a0d4eb', '#e4ffff']
const berry = ['#4a0f35', '#a61535', '#fb2743', '#ffad75']

export function winterCel(type, frame, brush) {
  const { p, R, L, O, P, bulb, limb, rng } = brush
  const walk = frame >= 4 && frame <= 7,
    wind = frame === 8,
    fire = frame === 9
  const death = Math.max(0, frame - 9)
  const step = [0, 1, 0, -1][frame % 4]
  const swing = walk ? step : 0
  const drift = [-1, 0, 1, 0][frame % 4]
  const bob = death ? [0, -1, 10, 0][death] : walk ? -Math.abs(step) * 2 : wind ? 2 : fire ? -2 : step
  const shade = { r: frost, g: cookie, W: velvet, B: mint }[type]
  const sides = [-1, 1]
  function glint(x, y, color = white, r = 2) {
    L(color, x - r, y, x + r, y)
    L(color, x, y - r, x, y + r)
    R(white, x, y)
  }
  function bell(x, y, s) {
    bulb(brass, x, y, s, s + 1)
    R(ink, x - s - 1, y + s, s * 2 + 3, 3)
    R(brass[2], x - s - 1, y + s, s * 2 + 3)
    R(white, x - s, y + s, s, 1)
    R(brass[2], x - 1, y + s + 2, 3, 2)
  }
  function antler(x, y, d) {
    const limbIce = (u, v, a, b) => {
      limb(frost, x + d * u, y - v, x + d * a, y - b, 4)
      L(white, x + d * u - 1, y - v - 1, x + d * a - 1, y - b - 1)
    }
    limbIce(0, 0, 12, 5)
    limbIce(12, 5, 18, 14)
    limbIce(7, 3, 4, 13)
    limbIce(12, 6, 12, 17)
    limbIce(14, 9, 21, 10)
  }
  function eyes(x, y, spread, col) {
    for (const s of sides) {
      const u = x + s * spread
      O(ink, u, y, 4, 3)
      L(col, u - s * 2, y, u + s * 2, y - 2, 2)
      if (frame !== 2) R(white, u, y - 1, 1, 3)
      L(ink, u - s * 4, y - 2, u + s * 4, y - 5, 2)
    }
  }
  if (death) {
    O(ink, 32, 59, 15 + death * 4, 4)
    for (let j = 0; j < 28; j++) R(shade[1 + (j % 3)], rng() * 61, 59 - rng() * (4 - death) * 13, 2, 2)
  }
  if (death === 3) {
    for (let i = 0; i < 10; i++) bulb(shade, 10 + i * 5, 54 + Math.round(rng() * 4), 5, 3 + (i % 3))
    if (type === 'r') {
      antler(28, 55, -1)
      antler(35, 55, 1)
      bulb(frost, 31, 52, 10, 7)
      R(ink, 24, 51, 5, 2)
      R(ink, 34, 51, 5, 2)
      bulb(berry, 30, 57, 4, 3)
    } else if (type === 'g') {
      bulb(cookie, 20, 50, 10, 8)
      for (const x of [15, 23]) {
        L(ink, x, 47, x + 3, 50)
        L(ink, x, 50, x + 3, 47)
      }
      for (let i = 0; i < 4; i++) bulb(i % 2 ? mint : berry, 32 + i * 5, 53 + (i % 2) * 4, 2)
    } else if (type === 'W') {
      P(velvet[1], 15, 54, 24, 47, 19, 40, 36, 47, 42, 55)
      R(brass[2], 13, 53, 34, 2)
      L(brass[1], 6, 57, 48, 50, 3)
      bulb(velvet, 51, 49, 6)
    } else {
      bell(31, 48, 10)
      L(ink, 31, 39, 26, 48, 2)
      L(ink, 26, 48, 31, 52, 2)
      L(ink, 31, 52, 28, 58, 2)
      for (let i = 0; i < 5; i++) glint(11 + i * 9, 45 - (i % 3) * 3, mint[3], 1)
    }
    return
  }
  const sway = walk ? drift * 2 : drift
  if (type === 'r' || type === 'g') {
    for (const s of sides) {
      const x = 32 + s * (type === 'r' ? 10 : 8) + swing * 3
      const y = 57 - Math.max(0, swing * s) * 6
      const skin = type === 'r' ? hide : cookie
      limb(skin, 32 + s * 6, 42 + bob, x, y, type === 'r' ? 10 : 9)
      bulb(skin, x + 2 * s, y, 6, 4)
      L(type === 'r' ? brass[2] : white, x - 4, y - 5, x + 3, y - 5, 2)
      if (type === 'r') {
        R(ink, x - 4, y, 12, 4)
        R(frost[1], x - 2, y, 3, 1)
        R(hide[2], x + 1, y + 1, 1, 3)
      }
    }
  }
  p.save()
  p.translate(sway, bob)
  if (death === 2) {
    p.translate(0, 13)
    p.scale(1, 0.74)
  }
  if (type === 'r') {
    bulb(hide, 32, 37, 14, 13)
    for (const s of sides) {
      const x = 32 + s * 15
      const hand = wind ? 30 : fire ? 23 : 47 - s * swing * 5
      limb(hide, x, 32, x + s * 6, hand, 10)
      bulb(hide, x, 31, 9, 7)
      for (let k = 0; k < 4; k++) {
        const a = x + s * (k * 3 - 5)
        P(hide[1], a - 3, 32, a + 3, 32, a + s * 3, 40 - (k % 2) * 3)
        L(hide[3], a, 32, a + s * 2, 36)
      }
      bulb(frost, x + 6 * s, hand, 5, 5)
      for (let j = -1; j < 2; j++)
        P(white, x + 6 * s + j * 3 - 1, hand + 2, x + 6 * s + j * 3 + 2, hand + 2, x + 7 * s + j * 3, hand + 7)
      L(berry[1], 32, 45, x, 32, 4)
      L(berry[3], 32, 45, x, 32)
    }
    bell(32, 43, 4)
    p.translate(0, wind ? 4 : fire ? 6 : 0)
    for (const s of sides) {
      antler(32 + s * 8, 21, s)
      P(ink, 32 + s * 9, 23, 32 + s * 24, 18, 32 + s * 17, 27, 32 + s * 9, 28)
      L(hide[3], 32 + s * 9, 24, 32 + s * 19, 21, 2)
    }
    bulb(hide, 32, 24, 12, 10)
    P(frost[2], 21, 16, 32, 19, 43, 16, 38, 28, 37, 36, 27, 36, 26, 28)
    P(white, 27, 18, 32, 20, 38, 18, 32, 29)
    eyes(32, 25, 6, berry[2])
    bulb(frost, 32, 34, 7, 5)
    bulb(berry, 32, 32, 5, 4)
    glint(30, 30, white, fire ? 6 : 1)
    for (const x of [27, 35]) P(white, x, 35, x + 2, 35, x, 40)
  } else if (type === 'g') {
    bulb(cookie, 32, 39, 13, 12)
    for (const s of sides) {
      const y = 36 + s * swing * 4 + (s === 1 ? (wind ? -17 : fire ? -4 : 5) : 2)
      limb(cookie, 32 + s * 9, 34, 32 + s * 20, y, 10)
      bulb(cookie, 32 + s * 20, y, 5)
      L(white, 32 + s * 15, y - 4, 32 + s * 17, y + 3, 2)
    }
    for (let k = 0; k < 3; k++) bulb([berry, mint, berry][k], 32, 34 + k * 6, 2)
    bulb(cookie, 31, 19, 16, 14)
    for (let i = 0; i < 34; i++) {
      const a = (i * Math.PI) / 17
      R(white, 31 + Math.sin(a) * 13, 18 + Math.cos(a) * 11, 2, 2)
    }
    for (let i = 0; i < 18; i++) R(cookie[1], 20 + rng() * 22, 10 + rng() * 13)
    eyes(32, 17, 6, '#70fff2')
    R(ink, 24, 23, 16, 4)
    for (let j = 0; j < 5; j++) R(white, 25 + j * 3, 23 + (j % 2), 2, 2)
    for (const s of sides) P(berry[2], 32, 32, 32 + s * 9, 29, 32 + s * 8, 36)
    bulb(berry, 32, 32, 3)
    // Peppermint satchel and a cherry bomb with a spitting fuse.
    bulb(berry, 11, 38 - swing * 4, 7)
    for (let i = 0; i < 4; i++)
      L(white, 11, 38 - swing * 4, 11 + Math.cos(i * 1.57) * 6, 38 - swing * 4 + Math.sin(i * 1.57) * 6, 2)
    if (!fire) {
      const y = wind ? 12 : 33 + step * 2
      bulb(berry, 52, y, 8)
      R(brass[2], 50, y - 10, 5, 3)
      L(ink, 52, y - 10, 47, y - 13, 2)
      glint(47, y - 12, brass[3], (frame % 2) + 2)
      R(ink, 49, y - 3, 7, 5)
      R(white, 50, y - 2, 2, 2)
      R(white, 54, y - 2, 2, 2)
      R(ink, 51, y + 1, 3, 3)
    } else glint(50, 27, brass[3], 8)
  } else if (type === 'W') {
    const wave = 3 * swing + drift
    for (const s of sides) {
      const x = 32 + s * 12
      P(ink, 32, 24, x + 4 * s, 31, x + 11 * s + wave, 57, 32, 60)
      P(velvet[1], 32, 25, x + 3 * s, 32, x + 9 * s + wave, 55, 32, 58)
      P(velvet[2], 32, 32, x, 36, x + 6 * s + wave, 54, 32, 50)
      L(brass[2], x + 7 * s + wave, 54, 32, 58, 2)
      L(velvet[3], 32 + s * 8, 33, x + 4 * s + wave, 51)
      const h = s > 0 ? 35 : wind ? 16 : fire ? 27 : 36 + wave
      limb(velvet, x, 29, x + 9 * s, h, 9)
      bulb(frost, x + 9 * s, h, 4)
      for (let k = 0; k < 5; k++) bulb(frost, x - s * (k - 1) * 3, 28 + k, 3)
    }
    P(ink, 27, 29, 37, 29, 42 + wave, 57, 24 + wave, 57)
    for (let i = 0; i < 5; i++) R(brass[2], 31 + (i * wave) / 5, 35 + i * 4, 2, 2)
    bulb(velvet, 32, 19, 12, 12)
    O(ink, 32, 20, 9, 8)
    eyes(32, 23, 5, '#ff5fed')
    for (const s of sides) {
      L('#ed67ff', 32 + s * 2, 24, 32 + s * 7, 22, 2)
      R(white, 32 + s * 4, 23, 2, 2)
    }
    for (const s of sides) {
      L(frost[2], 32 + 10 * s, 17, 32 + 9 * s, 29, 3)
      L(white, 32 + 11 * s, 19, 32 + 10 * s, 25)
    }
    P(ink, 14, 16, 23, 10, 38, 2, 49, 8, 39, 8, 44, 15, 51, 18, 16, 18)
    P(velvet[2], 17, 15, 26, 9, 38, 3, 45, 7, 36, 6, 42, 15)
    L(brass[2], 19, 15, 46, 15, 2)
    bulb(velvet, 32, 14, 3)
    limb(brass, 53, 19, 51 + wave, 54, 5)
    O(brass[2], 53, 14, 7, 8)
    O(ink, 53, 14, 6, 7)
    bulb(velvet, 53, 14 + step, 4)
    const y = wind ? 11 : fire ? 26 : 29 + wave
    bulb(velvet, 10, y, fire ? 8 : wind ? 7 : 4)
    glint(9, y - 2, '#ffb7ff', wind || fire ? 6 : 2)
  } else {
    // A miniature floating belfry and a star of cold fire beneath the rim.
    for (const s of sides) {
      for (let i = 0; i < 4; i++) {
        const x = 32 + s * (2 + i * 4)
        const end = 56 - i * 3 + (i % 2 ? step * 2 : -step * 2)
        P(mint[1], x - 5, 28, x + 5, 28, x + swing * 4 + s * 5, end)
        L(mint[2], x, 32, x + swing * 4 + s * 4, end - 4, 2)
      }
      const x = 32 + s * 22,
        y = wind ? 16 : fire ? 33 : 39 + s * (swing * 4 + drift)
      for (let i = 0; i < 6; i++) {
        const t = i / 5,
          u = 32 + s * (10 + 12 * t),
          v = 26 + (y - 26) * t + Math.sin(t * 3.14) * 4
        O(ink, u, v, 3, 3)
        O(brass[2], u, v, 2, 2)
        O(ink, u, v, 1, 1)
      }
      bell(x, y, 5)
      if (fire || wind) glint(x, y + 9, mint[3], fire ? 7 : 3)
    }
    O(ink, 32, 35, 12, 10)
    eyes(32, 39, 5, mint[2])
    O(brass[1], 32, 8, 6, 6)
    O(ink, 32, 8, 3, 4)
    bulb(brass, 32, 23, 14, 14)
    P(brass[1], 18, 19, 45, 19, 51, 32, 13, 32)
    P(brass[2], 19, 17, 33, 13, 28, 31, 15, 31)
    L(brass[3], 22, 16, 18, 30, 2)
    for (const y of [20, 29, 32]) {
      const w = y === 20 ? 14 : y === 29 ? 17 : 19
      R(ink, 32 - w, y, w * 2 + 1, 3)
      R(brass[3], 33 - w, y, w * 2 - 2, 1)
    }
    R(mint[0], 26, 21, 13, 8)
    glint(32, 24, white, 5)
    for (const s of sides) {
      L(mint[2], 32 + s * 3, 39, 32 + s * 8, 37, 2)
      R(white, 32 + s * 5, 38, 2, 2)
    }
    bulb(mint, 32 + drift * 3, 48, 5)
    for (let i = 0; i < 5; i++) glint(12 + 10 * i, 51 + ((i * 3) % 7), mint[2], 1)
  }
  p.restore()
}
