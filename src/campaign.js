import { Game } from './game.js'

export class Campaign {
  constructor(sound) {
    this.sound = sound
    this.reset()
  }

  reset() {
    this.total = { kills: 0, secrets: 0, time: 0 }
    this.inventory = {}
    this.stage = 0
  }

  enter() {
    const game = new Game(this.stage, this.sound)
    Object.assign(game.player, this.inventory)
    game.total = { ...this.total }
    return game
  }

  after(game) {
    if (game.mode === 'dead') return this.enter()
    if (game.mode !== 'won') throw Error('Still in combat')
    if (!game.hasNext) {
      this.reset()
      return this.enter()
    }
    const p = game.player
    this.stage = game.stage + 1
    this.total.kills += game.kills
    this.total.time += game.time
    this.total.secrets += game.secrets
    this.inventory = {
      hp: Math.max(65, p.hp),
      armor: p.armor,
      ammo: Math.max(60, p.ammo),
      shells: p.gun ? Math.max(8, p.shells) : p.shells,
      gun: p.gun,
      weapon: p.weapon,
    }
    return this.enter()
  }
}
