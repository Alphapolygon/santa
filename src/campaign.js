import { reserves } from './arsenal.js'
import { Game } from './game.js'

// Use the totals at level entry. Reading a finished level twice must never
// double-count its loot or kills (saving and advancing are separate actions).
export function nextFloor(game) {
  if (game.mode !== 'won') throw Error('Still in combat')
  if (!game.hasNext) return null
  const p = game.player
  return {
    stage: game.stage + 1,
    total: {
      kills: game.total.kills + game.kills,
      secrets: game.total.secrets + game.secrets,
      time: game.total.time + game.time,
    },
    inventory: {
      hp: Math.max(65, p.hp),
      armor: p.armor,
      ammo: Math.max(60, p.ammo),
      shells: p.gun ? Math.max(8, p.shells) : p.shells,
      gun: p.gun,
      weapon: p.weapon,
      ...reserves(p),
    },
  }
}

export class Campaign {
  constructor(sound, checkpoint = null) {
    this.sound = sound
    this.reset(checkpoint)
  }
  reset(slot) {
    this.total = slot?.total ?? { kills: 0, secrets: 0, time: 0 }
    this.inventory = slot?.inventory ?? {}
    this.stage = slot?.stage ?? 0
  }
  enter() {
    const game = new Game(this.stage, this.sound)
    Object.assign(game.player, this.inventory)
    game.total = { ...this.total }
    return game
  }
  after(game) {
    if (game.mode !== 'dead') this.reset(nextFloor(game))
    return this.enter()
  }
}
