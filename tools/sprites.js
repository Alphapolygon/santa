import { cel } from '../src/enemies.js'
import { letters } from '../src/type.js'
import { santa } from '../src/santa.js'
import { enemies } from '../src/levels.js'
import { paint } from '../src/art.js'
const canvas = document.getElementById('hud')
const g = canvas.getContext('2d')
canvas.width = 1152
canvas.height = 648
g.imageSmoothingEnabled = false
const { c, p } = paint(13 * 64, 4 * 64)
g.fillStyle = '#100c1b'
g.fillRect(0, 0, 1152, 648)
letters(g, 'SLAY BELLS', 576, 29, '#ffe7a7', 3, 2, 6)
for (const [start, count, name] of [
  [0, 4, 'IDLE'],
  [4, 4, 'WALK'],
  [8, 2, 'FIRE'],
  [10, 3, 'DEATH'],
]) {
  letters(g, name, 140 + start * 76 + count * 38, 86, '#fcaf52', 2, 1, 3)
}
for (const [row, type] of Object.keys(enemies).entries()) {
  letters(g, enemies[type].name, 72, 155 + row * 88, '#f1d8ae', 1, 1, 2)
  const unique = new Set()
  for (let i = 0; i < 13; i++) {
    const c = cel(type, i)
    if (c.width !== 64 || c.height !== 64) throw Error('Incorrect cel size')
    unique.add(c.toDataURL())
    const x = 140 + 76 * i,
      y = 120 + row * 88
    g.fillStyle = (i >= 4 && i < 8) || i >= 10 ? '#282134' : '#1f1b2c'
    g.fillRect(x, y, 74, 80)
    g.drawImage(c, x + 5, y + 7)
    p.drawImage(c, i * 64, row * 64)
  }
  if (unique.size !== 13) throw Error('Duplicate frame on ' + type)
}
letters(g, 'SANTA   /   HEALTH', 576, 488, '#fcaf52', 2, 1, 2)
for (const [i, hp] of [100, 70, 40, 20, 0].entries()) {
  const x = 576 + 125 * (i - 2)
  g.drawImage(santa(hp, 0, false), x - 38, 526, 76, 76)
  letters(g, hp + '%', x, 612, '#ffecb9', 1, 1)
}
console.log('Verified 52 distinct enemy frames in 4 sets of 13')
globalThis.sheet = c.toDataURL()
document.getElementById('status').hidden = true
