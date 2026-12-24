import { Game } from '../src/game.js'
import { TILE } from '../src/levels.js'

// Play via movement/fire/use only. Aiming here is the same yaw and pitch
// adjustment the mouse would apply, with no simulation or inventory cheats.
export function play(stage, route, maxTime = 90, onTick = null, game = new Game(stage)) {
  game.mode = 'play'
  const p = game.player
  const dist = (o) => Math.hypot(o.x - p.x, o.z - p.z)
  const sight = (o) => Math.atan2(o.x - p.x, p.z - o.z)
  let index = 0
  for (let t = 0; t < 120 * maxTime && game.mode !== 'won' && game.mode !== 'dead'; t++) {
    const [i, j] = route[Math.min(index, route.length - 1)]
    const point = { x: i * TILE, z: j * TILE }
    if (dist(point) < 0.49 && index < route.length) index++
    onTick?.(game, t, index)
    if (t % 15 === 0 && game.mode === 'play') game.use()
    const targets = game.units.filter((e) => !e.dead && dist(e) < 14 && game.visible(p, e))
    targets.sort((a, b) => dist(a) - dist(b))
    const e = targets[0]
    p.yaw = sight(e ?? point)
    p.pitch = e ? Math.atan2(game.ground(e) + e.height * 0.5 - p.eye - p.height, dist(e)) : 0
    const a = sight(point) - p.yaw
    const speed = e && dist(e) < 3 ? 0 : 1
    game.step(1 / 120, {
      right: Math.sin(a) * speed,
      forward: Math.cos(a) * speed,
      turn: 0,
      run: false,
      fire: !!e,
    })
  }

  game.waypoint = index
  return game
}
export const routes = [
  [
    [6, 15],
    [4, 15],
    [8, 15],
    [9, 11],
    [3, 11],
    [3, 12],
    [3, 11],
    [15, 11],
    [15, 8],
    [17, 7],
    [22, 7],
    [25, 7],
    [25, 4],
    [26, 4],
    [25, 4],
    [25, 13],
    [22, 13],
    [18, 13],
    [16, 13],
    [15, 11],
    [15, 8],
    [15, 11],
    [9, 11],
    [9, 7],
    [9, 4],
    [9, 1],
  ],
  [
    [11, 16],
    [3, 16],
    [3, 12],
    [4, 11],
    [4, 10],
    [4, 9],
    [3, 9],
    [3, 7],
    [3, 4],
    [4, 4],
    [4, 2],
    [6, 2],
    [6, 4],
    [5, 4],
    [5, 7],
    [3, 7],
    [3, 9],
    [4, 9],
    [4, 10],
    [4, 12],
    [3, 12],
    [3, 16],
    [11, 16],
    [11, 10],
    [11, 7],
    [11, 4],
    [11, 1],
  ],
  [
    [16, 18],
    [24, 18],
    [24, 14],
    [25, 14],
    [25, 5],
    [27, 5],
    [28, 5],
    [28, 14],
    [29, 14],
    [29, 18],
    [16, 18],
    [5, 18],
    [5, 9],
    [5, 3],
    [13, 3],
    [13, 7],
    [14, 7],
  ],
  [
    [6, 16],
    [6, 10],
    [6, 9],
    [6, 8],
    [6, 4],
    [4, 4],
    [6, 5],
    [14, 5],
    [22, 5],
    [27, 5],
    [27, 14],
    [27, 19],
    [27, 24],
  ],
  [
    [18, 23],
    [6, 23],
    [5, 23],
    [5, 14],
    [5, 10],
    [5, 9],
    [5, 5],
    [18, 5],
    [18, 3],
    [18, 5],
    [29, 5],
    [29, 14],
    [28, 14],
    [28, 18],
    [26, 18],
    [26, 23],
    [29, 23],
    [29, 24],
  ],
  [
    [26, 12],
    [26, 5],
    [15, 5],
    [15, 7],
    [4, 7],
    [4, 5],
    [4, 15],
    [6, 16],
    [6, 23],
    [6, 25],
    [15, 25],
    [15, 29],
  ],
  [
    [19, 28],
    [31, 28],
    [31, 22],
    [30, 22],
    [30, 16],
    [31, 13],
    [31, 5],
    [31, 16],
    [22, 16],
    [22, 14],
    [19, 14],
    [6, 14],

    [6, 6],
    [4, 6],
    [4, 5],
    [6, 5],
    [6, 14],
    [19, 14],
    [19, 8],
    [19, 2],
  ],
  [
    [12, 16],
    [12, 14],
    [16, 14],
    [18, 14],
    [18, 13],
    [21, 13],
    [21, 8],
    [19, 8],
    [26, 8],
    [27, 8],
    [27, 4],
    [30, 4],
    [31, 4],
    [31, 14],
    [22, 14],
    [22, 13],
    [21, 8],
    [21, 13],
    [18, 13],
    [18, 14],
    [12, 14],
    [12, 7],
    [12, 4],
    [12, 1],
  ],
]

// Alternative paths from spawn, used by the stair and shortcut tests.
export const shortcuts = [
  [
    [9, 11],
    [3, 11],
    [3, 6],
    [6, 6],
    [6, 7],
    [9, 7],
  ],
  [
    [11, 16],
    [17, 16],
    [17, 15],
    [19, 15],
    [19, 11],
    [18, 11],
    [18, 9],
    [17, 9],
    [17, 7],
    [13, 7],
    [11, 7],
  ],
]
