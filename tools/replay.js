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
    [12, 16],
    [12, 14],
    [16, 14],
    [18, 14],
    [18, 13],
    [21, 13],
    [21, 8],
    [19, 8],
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
