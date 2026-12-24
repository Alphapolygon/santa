import { letters } from './type.js'

const settings = [
  ['sensitivity', 'AIM SPEED', 20, 200, 10, 100],
  ['fov', 'FIELD OF VIEW', 60, 100, 2, 72],
  ['volume', 'VOLUME', 0, 100, 10, 80],
  ['difficulty', 'DIFFICULTY', 0, 2, 1, 1],
  ['invert', 'INVERT Y', 0, 1, 1, 0],
  ['still', 'REDUCE MOTION', 0, 1, 1, 0],
  ['dim', 'DIM FLASHES', 0, 1, 1, 0],
]
const storageKey = 'slay-bells-options-v1'
export const options = {}
let selected = 0
let stored = {}
try {
  stored = JSON.parse(localStorage.getItem(storageKey)) ?? {}
} catch {}
for (const [id, , min, max, , initial] of settings) {
  const n = stored[id]
  options[id] = Number.isInteger(n) && n >= min && n <= max ? n : initial
}
export function changeOption(index, delta) {
  selected = index
  const [id, , min, max, step] = settings[index]
  options[id] = max === 1 ? 1 - options[id] : Math.min(max, Math.max(min, options[id] + step * delta))
  try {
    localStorage.setItem(storageKey, JSON.stringify(options))
  } catch {}
}

export function optionKey(code) {
  if (code === 'ArrowUp' || code === 'ArrowDown') {
    selected = (selected + settings.length + (code === 'ArrowUp' ? -1 : 1)) % settings.length
  } else if (code === 'ArrowLeft' || code === 'ArrowRight')
    changeOption(selected, code === 'ArrowLeft' ? -1 : 1)
  else return false
  return true
}

export function optionPoint(x, y) {
  const row = Math.floor((y - 81) / 18)
  if (row < 0 || row >= settings.length || Math.abs(x) > 115) return false
  changeOption(row, x < 58 ? -1 : 1)
  return true
}

export function optionsPanel(g, touch = false) {
  const x = Math.floor(g.canvas.width / 2)
  g.fillStyle = '#0c0815ea'
  g.fillRect(x - 122, 75, 244, 138)
  g.fillStyle = '#b98150'
  g.fillRect(x - 122, 74, 244, 1)
  g.fillRect(x - 122, 213, 244, 1)
  settings.forEach(([id, label, , max], i) => {
    const y = 87 + 18 * i
    if (i === selected) {
      g.fillStyle = '#6b1c2b'
      g.fillRect(x - 116, y - 5, 232, 17)
    }
    const value =
      id === 'difficulty'
        ? ['EASY', 'NORMAL', 'HARD'][options[id]]
        : max === 1
          ? options[id]
            ? 'ON'
            : 'OFF'
          : String(options[id]) + ((max === 100 && id === 'volume') || id === 'sensitivity' ? '%' : '')
    const color = i === selected ? '#fff5b1' : '#eedcbe'
    letters(g, label, x - 102 + Math.floor(label.length * 3.5), y, color, 1, 1)
    letters(g, '<', x + 18, y, '#ffb142', 1, 1)
    letters(g, value, x + 58, y, color, 1, 1)
    letters(g, '>', x + 98, y, '#ffb142', 1, 1)
  })
  letters(g, touch ? 'TAP RESUME TO PLAY' : 'ARROWS TO ADJUST    ENTER TO RESUME', x, 221, '#e6d5bd')
}
