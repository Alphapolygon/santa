import { Game, clamp } from './game.js'
import { TILE } from './levels.js'

// Short routes through the opening fights. Skip the secret passages and
// leave the later puzzles to the player. These are steering goals only.
const tracks = [
  [
    0,
    [
      [9, 11],
      [15, 11],
      [15, 8],
      [17, 7],
      [22, 7],
      [25, 7],
      [25, 4],
      [26, 4],
      [25, 4],
      [25, 13],
    ],
  ],
  [
    3,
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
    ],
  ],
  [
    1,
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
    ],
  ],
  [
    2,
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
    ],
  ],
]

export function demoRun(index = 0) {
  const [stage, path] = tracks[index % tracks.length]
  const game = new Game(stage)
  const p = game.player
  game.mode = 'play'
  game.demo = true
  let next = 0,
    stalled = 0,
    tick = 0,
    target
  const dist = (o) => Math.hypot(o.x - p.x, o.z - p.z)
  const bearing = (o) => Math.atan2(o.x - p.x, p.z - o.z)
  function step(dt) {
    const [x, z] = path[next]
    const goal = { x: x * TILE, z: z * TILE }
    if (dist(goal) < 0.5) {
      stalled = 0
      next++
    }
    if (++tick % 16 === 0) game.use()
    if (!target || target.dead || dist(target) > 16 || !game.visible(p, target)) {
      target = game.units
        .filter((e) => !e.dead && dist(e) < 15 && game.visible(p, e))
        .sort((a, b) => dist(a) - dist(b))[0]
    }
    const delta = bearing(target ?? goal) - p.yaw
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
    p.yaw += clamp(turn * dt * 14, -dt * 4.3, dt * 4.3)
    const pitch = target
      ? Math.atan2(game.ground(target) + target.height * 0.55 - p.eye - p.height, dist(target))
      : 0
    p.pitch += clamp(pitch - p.pitch, -dt * 2, dt * 2)
    const a = bearing(goal) - p.yaw
    const speed = target ? (dist(target) < 3 ? 0 : 0.58) : 1
    const fire = target && Math.abs(turn) * dist(target) < target.radius && Math.abs(pitch - p.pitch) < 0.09
    game.step(dt, { forward: Math.cos(a) * speed, right: Math.sin(a) * speed, turn: 0, fire })
    stalled += dt
    return next === path.length || game.time > 29 || stalled > 8 || game.mode !== 'play'
  }
  return { game, step }
}
