import { letters } from './type.js'
import { TILE, levels } from './levels.js'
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
      if (game.visible(p, { x: x * TILE, z: z * TILE })) game.chart[z][x] = 1
    }
}

const hints = [
  ['EAST CHAPEL', 'CENTRAL HALL'],
  ['WEST FREIGHT LIFT', 'NORTH OF THE FURNACES'],
  ['EAST AISLE', 'WEST STAIRCASE'],
  ['WEST TOWER LIFT', 'SOUTHEAST CORRIDOR'],
  ['UPPER CATWALK', 'EAST CATWALK'],
  ['NORTHWEST CHAPEL', 'SOUTHWEST STAIRS'],
  ['WEST ORGAN LOFT', 'NORTH SANCTUARY'],
  ['EAST BATTERY', 'NORTH DIAL'],
]

export function automap(g, game, t) {
  const p = game.player
  const w = g.canvas.width,
    mid = Math.floor(w / 2)
  const rows = game.level.map.length,
    cols = game.level.map[0].length
  const full = w >= 448
  const side = full ? 118 : 0
  const size = Math.min(w - 20, 454)
  const mapW = size - side
  const unit = Math.max(3, Math.floor(Math.min(218 / rows, (mapW - 12) / cols)))
  const l = mid - Math.floor(size / 2),
    r = l + size
  const left = l + Math.floor((mapW - cols * unit) / 2),
    top = 150 - Math.floor((rows * unit) / 2)
  const rect = (color, x, y, a, b) => {
    g.fillStyle = color
    g.fillRect(x, y, a, b)
  }
  const gold = '#ffd274',
    ivory = '#ffefd6'
  const pad = (n) => String(n).padStart(2, '0')
  rect('#100b18f5', l - 3, 8, size + 6, 287)
  rect('#402133', l, 10, size, 26)
  rect('#82482f', l, 10, size, 2)
  rect('#bc804e', l, 35, size, 1)
  rect('#bc804e', l, 264, size, 1)
  rect('#db8749', l, 292, size, 1)
  letters(g, pad(game.stage + 1) + ' / ' + pad(levels.length), l + 38, 20, gold, 1, 1)
  letters(g, game.level.name, mid, 19, ivory, 1, 1, 2)
  letters(g, Math.floor(game.time / 60) + ':' + pad(Math.floor(game.time) % 60), r - 31, 20, gold)
  const stride = unit * 3
  for (let i = left; i <= left + cols * unit; i += stride) rect('#271a2a', i, 40, 1, 219)
  for (let j = top; j <= top + rows * unit; j += stride) rect('#271a2a', l + 6, j, mapW - 15, 1)
  if (full) {
    const c = r - side
    rect('#402334', c, 36, side, 228)
    rect('#1a1021', c + 1, 36, side - 1, 228)
    const icons = [
      [game.level.moonLock ? 'STAR / MOON' : 'STAR KEY', '#ffcd30'],
      ['SUPPLIES', '#6dc8f6'],
      ['FREIGHT LIFT', '#4ac0c3'],
      ['EXIT', '#52e2b9'],
      ['SECRET', '#bc84df'],
      ['BALCONY', '#e79e5c'],
      ['WEAPON', '#ff8bdf'],
    ]
    icons.forEach(([label, col], k) => {
      const y = 46 + 17 * k
      rect(col, c + 12, y, 7, 7)
      if (k === 0 && game.level.moonLock) rect('#d7efff', c + 16, y, 3, 7)
      if (k === 2) rect('#203544', c + 13, y + 1, 5, 5)
      if (k === 5) rect('#1a1021', c + 12, y + 2, 7, 3)
      letters(g, label, c + 28 + label.length * 3, y, ivory)
    })
    rect('#663949', c + 9, 169, 100, 1)
    const secrets = game.doors.filter((d) => d.type === 'S').length
    for (const [k, name, value] of [
      [0, 'KILLS', game.kills + '/' + game.units.length],
      [1, 'SECRETS', game.secrets + '/' + secrets],
    ]) {
      const y = 186 + 21 * k
      letters(g, name, c + 12 + name.length * 3, y, '#d9b791')
      letters(g, value, r - 12 - value.length * 3, y, ivory)
    }
    const altitude = game.ground(p)
    letters(g, 'HEIGHT  ' + (altitude > 0 ? '+' : '') + altitude.toFixed(1) + ' M', c + side / 2, 239, gold)
  }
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
  for (const deck of game.balconies) {
    for (let i = -deck.width * 0.5; i < deck.width * 0.5; i += 0.51) {
      for (const s of [-1, 1]) {
        const v = deck.point(i, deck.depth * s * 0.43)
        if (!game.chart?.[cell(v.z)]?.[cell(v.x)]) continue
        const [x, y] = pos(v)
        rect('#e79e5c', x, y, 1, 1)
      }
    }
  }
  for (const item of game.loot) {
    if (item.taken || !game.chart?.[cell(item.z)]?.[cell(item.x)]) continue
    const [x, y] = pos(item)
    rect(
      item.type === 'weapon' || item.type === 'w'
        ? '#ff8bdf'
        : item.type === 'k'
          ? '#ffcd30'
          : item.type === 'm'
            ? '#d7efff'
            : '#6dc8f6',
      x - 2,
      y - 2,
      4,
      4,
    )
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
  const mission = gate
    ? game.boss && !game.boss.dead
      ? 'DEFEAT KRAMPUS'
      : 'REACH THE LIFT'
    : game.missingKey
      ? 'FIND THE ' + game.missingKey
      : 'OPEN THE GATE'
  const region = game.missingKey === 'MOON KEY' ? 'EAST BELFRY' : hints[game.stage]?.[+p.key]
  const line = !gate && full ? mission + '  /  ' + region : mission
  letters(g, line, mid, 275, gold, 1, 1)
}
