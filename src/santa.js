import { paint } from './art.js'

const memo = new Map()
export function santa(hp, look, hurt) {
  const level = hp === 0 ? 4 : hp < 25 ? 3 : hp < 50 ? 2 : hp < 75 ? 1 : 0
  const key = [look, level, hurt].join()
  if (memo.has(key)) return memo.get(key)
  const { c, rect: R, poly: P, oval: O, line: L } = paint(56, 56)
  const ink = '#190e1c',
    dark = '#582033',
    red = '#b11d36',
    hot = '#ed4539',
    skin = '#de7750',
    pink = '#ffad69',
    light = '#ffdd99'
  const dusk = '#5a5068',
    blue = '#948aa0',
    grey = '#c7c1bd',
    cream = '#fff0cd',
    white = '#fffee4'
  O(ink, 28, 34, 25, 30)
  O(red, 27, 17, 21, 17)
  P(red, 15, 5, 39, 0, 49, 6, 54, 17, 46, 16, 40, 12, 25, 12)
  P(hot, 9, 13, 16, 5, 36, 1, 25, 5, 22, 10)
  L(hot, 28, 6, 34, 4, 2)
  O(ink, 50, 17, 5)
  O(cream, 50, 17, 4)
  O(white, 49, 16, 3)
  for (const s of [-1, 1]) {
    const x = (n) => 28 + s * n
    O(blue, x(19), 28, 5, 11)
    O(grey, x(21), 28, 3, 7)
    O(ink, x(18), 30, 4, 6)
    O(skin, x(18), 30, 3, 5)
    O(dark, x(18), 30, 2, 2)
    O(dusk, x(16), 40, 8, 11)
    O(blue, x(16), 39, 7, 9)
    O(grey, x(16), 36, 5, 7)
    P(cream, x(22), 32, x(21), 44, x(17), 41, x(19), 36)
  }
  O(dark, 28, 27, 18, 15)
  O(skin, 28, 25, 16, 12)
  O(pink, 28, 23, 14, 9)
  for (const s of [-1, 1]) {
    const x = (n) => 28 + s * n
    O('#ac4137', x(11), 31, 5, 4)
    O(hot, x(11), 30, 4, 2)
    R(light, x(11), 29, 3, 1)
    P(ink, x(2), 25, x(14), 20, x(14), 26, x(10), 30, x(4), 29)
    P(white, x(4), 26, x(13), 23, x(11), 28, x(5), 28)
    if (level === 4) {
      L(ink, x(5), 24, x(11), 29, 2)
      L(ink, x(5), 29, x(11), 24, 2)
    } else if (hurt || (level >= 3 && s === 1)) {
      L(ink, x(4), 27, x(12), 24, 3)
    } else {
      const px = x(8) + look
      O(ink, px, 26, 2, 3)
      R('#67acc7', px - 1, 26, 2, 2)
      R(white, px - 1, 25)
    }
    P(blue, x(2), 26, x(3), 22, x(16), 17, x(13), 22, x(7), 25)
    P(white, x(2), 23, x(5), 20, x(17), 18, x(13), 21, x(6), 24, x(2), 25)
  }
  O(blue, 28, 44, 17, 15)
  O(grey, 28, 43, 15, 14)
  P(cream, 12, 42, 23, 47, 37, 42, 44, 39, 39, 49, 39, 46, 32, 55, 33, 49, 25, 56, 18, 48, 17, 50)
  O(ink, 28, 39, 9, hurt ? 6 : 3)
  R(cream, 23, 38, 10, 2)
  if (hurt) R(hot, 24, 42, 8, 2)
  for (const s of [-1, 1]) {
    const x = (n) => 28 + s * n
    P(dusk, x(0), 32, x(10), 33, x(18), 38, x(21), 35, x(17), 42, x(10), 43, x(0), 38)
    P(cream, x(0), 32, x(8), 32, x(15), 37, x(21), 35, x(17), 40, x(11), 40, x(0), 36)
    L(white, x(6), 33, x(13), 37, 2)
  }
  O(dark, 28, 32, 6, 4)
  O(hot, 28, 31, 5, 4)
  O(pink, 27, 29, 4, 2)
  R(light, 25, 28, 4, 2)
  // Fur trim and a few irregular tufts.
  O(ink, 27, 14, 22, 6)
  for (let i = 8; i < 48; i += 4) {
    const y = 12 + Math.round(Math.abs(i - 27) / 6)
    O(blue, i, y + 1, 4, 4)
    O(cream, i, y, 4, 4)
    O(white, i, y - 1, 3, 2)
  }
  if (level > 0) {
    L(dark, 39, 18, 36, 28, 2)
    L(red, 39, 18, 36, 30)
    R(red, 35, 30, 2, 4)
    R(hot, 36, 31, 1, 2)
  }
  if (level > 1) {
    L(red, 25, 35, 23, 44, 3)
    L(hot, 25, 35, 23, 43)
    L(dark, 12, 25, 18, 33, 2)
    R(red, 16, 31, 2, 6)
  }
  if (level > 2) {
    L(red, 33, 39, 35, 50, 3)
    L(hot, 33, 41, 34, 49)
    L(dark, 16, 10, 19, 23, 2)
    L(hot, 16, 10, 19, 24)
  }
  memo.set(key, c)
  return c
}
