import { letters } from './type.js'
import { TILE } from './levels.js'
import { cell } from './sectors.js'

export function reveal(game) {
  const p = game.player
  const i = cell(p.x),
    j = cell(p.z)
  const revision = i + j * 1000 + game.doors.filter((d) => d.open >= 0.85).length * 100000
  if (game.lastSurvey === revision) return
  game.lastSurvey = revision
  game.chart ??= game.level.map.map((row) => new Uint8Array(row.length))
  for (let z = j - 6; z <= j + 6; z++)
    for (let x = i - 6; x <= i + 6; x++) {
      if (!game.chart[z] || game.wall(x, z)) continue
      if (Math.hypot(z - j, x - i) < 1.6 || game.visible(p, { x: x * TILE, z: z * TILE })) game.chart[z][x] = 1
    }
}

export function automap(g, game, t) {
  const p = game.player
  const w = g.canvas.width,
    mid = Math.floor(w / 2)
  const rows = game.level.map.length,
    cols = game.level.map[0].length
  const unit = Math.max(2, Math.floor(Math.min(218 / rows, (w - 32) / cols)))
  const left = mid - Math.floor((cols * unit) / 2),
    top = 152 - Math.floor((rows * unit) / 2)
  const size = Math.max(268, cols * unit + 24)
  const rect = (color, x, y, a, b) => {
    g.fillStyle = color
    g.fillRect(x, y, a, b)
  }
  rect('#090a16e9', mid - size / 2, 13, size, 276)
  rect('#dc9748', mid - size / 2, 13, size, 1)
  rect('#ae6447', mid - size / 2, 288, size, 1)
  letters(g, game.level.name, mid, 24, '#ffde81', 1, 1, 3)
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = left + i * unit,
        y = top + j * unit
      const type = game.tile(i, j)
      if (!game.chart?.[j]?.[i]) {
        if (type === 'G' && game.chart?.[j + 1]?.[i]) rect('#edaa35', x, y + unit - 2, unit, 2)
        continue
      }
      const zone = game.zones[j][i]
      rect(zone.base > 0 ? '#693441' : zone.base < 0 ? '#202038' : '#392333', x, y, unit, unit)
      if (zone.dir)
        for (let k = 1; k < unit; k += 3) {
          if (zone.dir === 'E' || zone.dir === 'W') rect('#d29a6f', x + k, y, 1, unit)
          else rect('#d29a6f', x, y + k, unit, 1)
        }
      if (type === 'U') {
        rect('#4ac0c3', x + 1, y + 1, unit - 2, unit - 2)
        rect('#203544', x + 2, y + 2, unit - 4, unit - 4)
      }
      if (type === 'S') rect('#bc84df', x + 1, y + 1, unit - 2, unit - 2)
      if (type === 'T') rect('#377660', x + 2, y + 2, unit - 4, unit - 4)
      if (type === 'L') rect('#52e2b9', x + 1, y + 1, unit - 2, unit - 2)
      for (const [a, b] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ]) {
        if (game.wall(i + a, j + b)) {
          const gate = game.tile(i + a, j + b) === 'G'
          rect(
            gate ? '#ffc03a' : '#bf7771',
            x + (a > 0 ? unit - 1 : 0),
            y + (b > 0 ? unit - 1 : 0),
            a ? 1 : unit,
            b ? 1 : unit,
          )
        }
      }
    }
  const pos = (o) => [left + Math.round((o.x / TILE + 0.5) * unit), top + Math.round((o.z / TILE + 0.5) * unit)]
  for (const item of game.loot) {
    if (item.taken || !game.chart?.[cell(item.z)]?.[cell(item.x)]) continue
    const [x, y] = pos(item)
    rect(item.type === 'k' ? '#ffcd30' : '#6dc8f6', x - 2, y - 2, 4, 4)
  }
  const [x, y] = pos(p)
  for (let i = 0; i < 9; i++) {
    const span = Math.floor(i * 0.43)
    for (let k = -span; k <= span; k++) {
      const dx = Math.round(Math.sin(p.yaw) * (5 - i) + Math.cos(p.yaw) * k)
      const dy = Math.round(-Math.cos(p.yaw) * (5 - i) + Math.sin(p.yaw) * k)
      rect(Math.sin(t * 7) > 0 ? '#ffffd9' : '#ffe679', x + dx, y + dy, 2, 2)
    }
  }
  const gate = game.doors.some((d) => d.type === 'G' && d.active)
  letters(
    g,
    gate
      ? game.boss && !game.boss.dead
        ? 'DEFEAT KRAMPUS'
        : 'REACH THE LIFT'
      : p.key
        ? 'OPEN THE STAR GATE'
        : 'FIND THE STAR KEY',
    mid,
    269,
    '#ffdf81',
    1,
    1,
  )
}
