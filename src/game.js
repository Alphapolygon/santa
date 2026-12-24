import { prepareAttack, specialAttack, chargeStep, steer, detonate } from './attacks.js'
import { makeBalconies } from './balconies.js'
import { sectors, elevation, cell } from './sectors.js'
import {
  weapons,
  owns,
  takeWeapon,
  restock,
  reserves,
  hitMonster,
  specialImpact,
  celebrate,
} from './arsenal.js'
export { weapons } from './arsenal.js'
import { levels, TILE, enemies, weaponCaches } from './levels.js'

export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const grid = cell
const loot = { h: '+25 health', b: '+50 armor', a: '+30 rounds', k: 'Star key', m: 'Moon key', w: 'Yuleshot' }
const ease = (a, b, dt) => a + (b - a) * (1 - Math.exp(-dt * 20))

export class Game {
  constructor(stage = 0, sound = () => {}) {
    this.difficulty = 1
    this.sound = sound
    this.level = levels[stage]
    this.zones = sectors(this.level)
    this.stage = stage
    this.hasNext = stage + 1 < levels.length
    this.nextName = levels[stage + 1]?.name
    this.time = this.kills = this.secrets = 0
    this.units = []
    this.props = []
    this.parcels = []
    this.platforms = []
    this.loot = []
    this.shots = []
    this.flashes = []
    this.arcs = []
    this.sparks = []
    this.marks = []
    this.doors = []
    this.player = {
      radius: 0.35,
      yaw: 0,
      pitch: 0,
      hp: 100,
      armor: 35,
      ammo: 90,
      shells: 0,
      ...reserves({}),
      weapon: 0,
      vx: 0,
      vz: 0,
      walk: 0,
      bob: 0,
      height: 1.36,
      key: false,
      moon: false,
      gun: false,
    }
    this.cool = this.hit = this.hurt = this.kick = this.notice = 0
    this.level.map.forEach((row, j) =>
      [...row].forEach((type, i) => {
        const pos = { type, x: i * TILE, z: j * TILE }
        if (type === '@') Object.assign(this.player, pos)
        if (enemies[type])
          this.units.push({
            ...enemies[type],
            ...pos,
            seed: this.units.length * 2.39,
            wind: 0,
            flash: 0,
            pain: 0,
            cooldown: 0.5,
            dead: 0,
          })
        if (loot[type]) this.loot.push(pos)
        if ('SG'.includes(type)) this.doors.push({ ...pos, i, j, open: 0 })
        if (type === 'L') this.lift = pos
        if (type === 'U') this.platforms.push({ ...pos, i, j, height: 0, target: 0, upper: 2.4 })
        if (type === 'X') this.parcels.push({ ...pos, radius: 0.54, height: 1.55 })
        if (type === 'T') this.props.push({ ...pos, radius: 0.58 })
      }),
    )
    const [number, col, row] = weaponCaches[stage]
    this.loot.push({ type: 'weapon', index: number - 1, x: col * TILE, z: row * TILE })
    this.balconies = makeBalconies(this.level)
    for (const deck of this.balconies) {
      const type = deck.type
      const pos = deck.point(0, deck.depth / 2 - 0.49)
      this.units.push({
        ...enemies[type],
        type,
        ...pos,
        deck,
        seed: this.units.length * 2.39,
        wind: 0,
        flash: 0,
        pain: 0,
        cooldown: 1.55 + (this.units.length % 2),
        dead: 0,
      })
    }
    if (this.level.final) {
      this.boss = this.units.find((e) => e.type === 'D')
      Object.assign(this.boss, {
        boss: true,
        name: 'Krampus',
        maxHp: 460,
        hp: 460,
        height: 3.85,
        radius: 0.9,
        rate: 1.55,
        damage: 16,
        volley: 0,
      })
    }
    this.lift.travel = 0
    this.player.eye = this.ground(this.player)
    this.mode = 'ready'
  }

  floor(x, z) {
    const i = cell(x),
      j = cell(z)
    const base = elevation(this.zones[j]?.[i], x, z)
    if (this.tile(i, j) === 'U') return this.platforms.find((d) => d.i === i && d.j === j).height
    return this.tile(i, j) === 'L' ? base - this.lift.travel : base
  }
  ground(body) {
    return body.deck?.y ?? this.floor(body.x, body.z)
  }
  roof(x, z) {
    return this.zones[cell(z)]?.[cell(x)]?.roof ?? 0
  }
  tile(i, j) {
    return this.level.map[j]?.[i] ?? '#'
  }
  doorBottom(door) {
    return this.ground(door) + door.open * 4.3
  }
  // Body movement requires clearance. A ray only needs a gap at its height.
  wall(i, j, rayY) {
    const type = this.tile(i, j)
    if (type === '#' || type === 'F') return true
    if (type === 'G' || type === 'S') {
      const d = this.doors.find((d) => d.i === i && d.j === j)
      return rayY === undefined ? d.open < 0.85 : rayY >= this.doorBottom(d)
    }
    return false
  }

  // Axis-separated circle collision preserves strafe speed along walls.
  move(body, dx, dz) {
    const radius = body.radius
    for (const axis of ['x', 'z']) {
      const delta = axis === 'x' ? dx : dz
      if (!delta) continue
      const before = body[axis]
      const was = this.ground(body)
      body[axis] += delta
      if (Math.abs(was - this.ground(body)) > 0.31) {
        body[axis] = before
        continue
      }
      const x = body.x,
        z = body.z
      for (let j = grid(z - radius); j <= grid(z + radius); j++) {
        for (let i = grid(x - radius); i <= grid(x + radius); i++) {
          if (!this.wall(i, j)) continue
          const gap = Math.max(0, Math.abs(axis === 'x' ? z - j * TILE : x - i * TILE) - TILE * 0.5)
          if (gap >= radius) continue
          const limit = TILE * 0.5 + Math.sqrt(radius * radius - gap * gap)
          const center = TILE * (axis === 'x' ? i : j)
          if (Math.abs(body[axis] - center) < limit) body[axis] = center + Math.sign(before - center) * limit
        }
      }
      const separate = (other) => {
        if (other === body || other.dead || other.deck) return
        const safe = radius + other.radius
        if (distance(body, other) < safe) {
          const gap = axis === 'x' ? z - other.z : x - other.x
          const side = Math.sign(body[axis] - other[axis]) || -Math.sign(delta)
          body[axis] = other[axis] + side * Math.sqrt(Math.max(0, safe * safe - gap * gap))
        }
      }
      separate(this.player)
      this.props.forEach(separate)
      this.parcels.forEach(separate)
      this.units.forEach(separate)
      body[axis] = clamp(body[axis], Math.min(before, before + delta), Math.max(before, before + delta))
    }
  }

  hitsDeck(x, y, z) {
    for (const deck of this.balconies) if (y <= deck.y && y >= deck.y - 0.48 && deck.contains(x, z)) return true
    return false
  }
  visible(a, b, y = this.ground(a) + 1, end = this.ground(b) + 1) {
    const rise = end - y
    const n = Math.ceil(Math.max(distance(a, b), Math.abs(rise)) / 0.24)
    for (let i = 1; i < n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n,
        z = a.z + ((b.z - a.z) * i) / n
      const h = y + (rise * i) / n
      if (
        this.wall(grid(x), grid(z), h) ||
        this.floor(x, z) > h ||
        this.roof(x, z) < h ||
        this.hitsDeck(x, h, z)
      )
        return false
    }
    return true
  }

  say(message) {
    this.message = message.toUpperCase()
    this.notice = 2
  }

  collect() {
    const p = this.player
    for (const item of this.loot) {
      if (item.taken || distance(p, item) > 1.05) continue
      let reward = loot[item.type]
      switch (item.type) {
        case 'weapon':
          reward = takeWeapon(this, item.index)
          break
        case 'h':
          if (p.hp >= 100) continue
          reward = '+' + Math.min(25, 100 - p.hp) + ' HEALTH'
          p.hp = Math.min(100, p.hp + 25)
          break
        case 'b':
          if (p.armor >= 100) continue
          reward = '+' + Math.min(50, 100 - p.armor) + ' ARMOR'
          p.armor = Math.min(100, p.armor + 50)
          break
        case 'a':
          reward = (p.ammo < 250 ? '+' + Math.min(30, 250 - p.ammo) + ' ROUNDS   ' : '') + '+4 SHELLS'
          p.ammo = Math.min(250, p.ammo + 30)
          p.shells += 4
          restock(p)
          if (this.hasSpecial) reward = 'Ammo for all weapons'
          break
        case 'm':
          p.moon = true
          break
        case 'k':
          p.key = true
          break
        case 'w':
          p.gun = true
          this.equip(1)
          p.shells += 14
          break
      }
      this.sound(p, 'pickup', item, 0.45)
      item.taken = true
      this.say(reward)
    }
  }

  platformAction() {
    const p = this.player
    for (const lift of this.platforms) {
      if (distance(p, lift) > 2.7) continue
      if (lift.height !== lift.target) return { lift, action: 'MOVING' }
      if (cell(p.x) === lift.i && cell(p.z) === lift.j)
        return { lift, action: lift.height ? 'DESCEND' : 'ASCEND' }
      if (Math.abs(this.ground(p) - lift.height) > 0.35) return { lift, action: 'CALL LIFT' }
      return { lift, action: 'STEP ON LIFT' }
    }
  }

  // Cast from the player's eyes to the first solid cell. Only a deliberate
  // use within arm's reach of the actual face can reveal a hidden passage.
  touchedWall() {
    const p = this.player
    for (let i = 1; i <= 20; i++) {
      const x = grid(p.x + Math.sin(p.yaw) * i * 0.05),
        z = grid(p.z - Math.cos(p.yaw) * i * 0.05)
      if (this.wall(x, z)) return this.doors.find((d) => d.i === x && d.j === z)
    }
  }

  get missingKey() {
    if (!this.player.key) return 'STAR KEY'
    if (this.level.moonLock && !this.player.moon) return 'MOON KEY'
    return null
  }

  use() {
    const call = this.platformAction()
    if (call) {
      if (call.action === 'MOVING' || call.action === 'STEP ON LIFT') return
      call.lift.target = call.lift.height === 0 ? call.lift.upper : 0
      this.sound(this.player, 'gate', call.lift, 0.75, 0.9)
      return
    }
    const p = this.player
    for (const d of this.doors) {
      if (d.active || distance(p, d) > 3.2) continue
      if (d.type === 'S' && this.touchedWall() !== d) continue
      if (d.type === 'G' && this.missingKey) return this.say('FIND THE ' + this.missingKey)
      this.sound(p, 'gate', d, 0.6)
      d.active = true
      if (d.type === 'S') {
        this.secrets++
        this.say('Secret found')
      } else this.say('Gate unlocked')
      return
    }
    if (distance(p, this.lift) < 1.55) {
      if (this.boss && !this.boss.dead) return this.say('Defeat Krampus')
      this.sound(p, 'gate', this.lift, 0.75, 0.72)
      this.mode = 'riding'
    }
  }

  get hasSpecial() {
    return weapons.some((_, i) => i >= 2 && owns(this.player, i))
  }
  cycle(direction = 1, loaded = false) {
    const p = this.player
    for (let i = 1; i < weapons.length; i++) {
      const n = (p.weapon + direction * i + weapons.length) % weapons.length
      if (owns(p, n) && (!loaded || p[weapons[n].slot] > 0)) {
        this.equip(n)
        return true
      }
    }
    return false
  }
  equip(index) {
    const p = this.player
    if (index === p.weapon || !owns(p, index)) return
    p.weapon = index
    this.switchedAt = this.time
    this.cool = Math.max(0.16, this.cool)
    this.kick = 0
  }
  fire() {
    const p = this.player,
      w = weapons[p.weapon]
    const slot = w.slot
    if (!p[slot]) {
      if (!this.cycle(1, true)) return this.swing()
      this.cool = 0.18
      return
    }
    this.sound(
      p,
      w.sound ?? (p.weapon ? 'blast' : 'cannon'),
      p,
      p.weapon === 2 ? 0.33 : p.weapon ? 0.75 : 0.62,
      w.pitch ?? 1,
    )
    this.firedAt = this.time
    this.firedWeapon = p.weapon
    p[slot]--
    this.cool = w.delay
    this.kick = p.weapon === 2 ? 0.58 : 1
    // Classic vertical aim assist when looking close to the horizon.
    let slope = Math.tan(p.pitch),
      nearest = Infinity
    // A parcel in the crosshair wins over a more distant balcony guard.
    // Aim assist must not pull a deliberate shot away from an explosive.
    for (const box of this.parcels) {
      if (box.dead) continue
      const dx = box.x - p.x,
        dz = box.z - p.z
      const along = dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw)
      if (along <= 0 || Math.abs(dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw)) > box.radius) continue
      const h = p.eye + p.height + slope * along - this.ground(box)
      if (h >= 0 && h <= box.height && this.visible(p, box)) nearest = Math.min(nearest, along)
    }
    for (const e of this.units) {
      const d = distance(p, e)
      if (e.dead || d > nearest) continue
      const angle = Math.atan2(e.x - p.x, p.z - e.z) - p.yaw
      const dy = this.ground(e) + e.height * 0.55 - p.eye - p.height
      if (
        Math.cos(angle) > 0 &&
        Math.abs(Math.sin(angle) * d) < e.radius + 0.12 &&
        (Math.abs(Math.tan(p.pitch) * d - dy) < e.height * 0.6 ||
          (e.deck && Math.abs(p.pitch) < 0.08 && dy < d * 0.92)) &&
        this.visible(p, e)
      ) {
        slope = dy / d
        nearest = d
      }
    }
    for (let i = 0; i < w.count; i++) {
      let offset = w.count === 1 ? 0 : ((i / (w.count - 1)) * 2 - 1) * w.spread
      this.bolt(p, p.eye + p.height, p.yaw + offset, slope + (Math.random() - 0.5) * w.spread, w)
      const shot = this.shots.at(-1)
      if (p.weapon >= 2) shot.kind = w.slot
      if (w.slot === 'ice') shot.pierced = new Set()
      if (w.slot === 'coil') shot.origin = { muzzle: true }
      if (w.slot === 'mint') shot.side = p.mint % 2 ? 1 : -1
    }
  }
  bolt(from, y, yaw, slope, w) {
    const friendly = from === this.player
    this.shots.push({
      x: from.x,
      z: from.z,
      y,
      vx: Math.sin(yaw) * w.speed,
      vz: -Math.cos(yaw) * w.speed,
      vy: slope * w.speed,
      life: 2.9,
      friendly,
      damage: w.damage,
      tint: w.tint,
    })
  }

  burst(at, color, count, power = 1) {
    for (let n = 0; n < count; n++) {
      const a = Math.random() * 6.28,
        speed = (1 + Math.random() * 3) * power
      this.sparks.push({
        x: at.x,
        y: at.y,
        z: at.z,
        vx: Math.sin(a) * speed,
        vz: Math.cos(a) * speed,
        vy: (Math.random() - 0.22) * speed * 2,
        life: 0.16 + Math.random() * 0.38,
        size: 0.025 + Math.random() * 0.065 * power,
        tint: n % 4 ? color : 0xffde96,
      })
    }
  }

  damage(amount, source) {
    if (this.hurt > 0.32 || this.mode !== 'play') return
    amount = Math.round(amount * [0.55, 1, 1.35][this.difficulty])
    const p = this.player,
      absorbed = Math.min(p.armor, Math.ceil(amount * 0.55))
    if (source) this.hurtFrom = Math.atan2(source.x - p.x, p.z - source.z)
    p.armor -= absorbed
    p.hp = Math.max(0, p.hp - amount + absorbed)
    this.sound(p, 'hit', p, 0.88, 0.67)
    this.hurt = 0.43
    if (!p.hp) this.mode = 'dead'
  }
  strike(e, damage, where) {
    const tint = e.color ?? (e.type === 's' ? 0x85e2ff : e.type === 'n' ? 0xff8c31 : 0xe71d41)
    e.hp -= damage
    e.pain = 0.1
    e.alert = true
    this.sound(this.player, 'hit', e, 0.68, e.hp <= 0 ? 0.74 : 1.04)
    this.hit = 0.14
    this.burst(where, tint, 9)
    if (e.hp <= 0) {
      e.dead = 0.001
      this.kills++
      this.burst(where, tint, 16, 1.3)
      if (e.boss) {
        this.burst(where, 0xff842f, 140, 2.1)
        this.sound(this.player, 'blast', e, 1, 0.65)
        this.say('Krampus defeated')
      }
    }
  }

  swing() {
    const p = this.player
    this.meleeAt = this.time
    this.cool = 0.45
    this.kick = 0
    const hits = this.units.filter((e) => {
      const angle = Math.atan2(e.x - p.x, p.z - e.z) - p.yaw
      return (
        !e.dead && !e.deck && distance(p, e) < 1.9 + e.radius && Math.cos(angle) > 0.68 && this.visible(p, e)
      )
    })
    for (const e of hits) {
      this.strike(e, 44, { x: e.x, y: this.ground(e) + e.height * 0.58, z: e.z })
      if (e.type !== 'D') {
        e.wind = 0
        e.dash = 0
        e.cooldown = Math.max(e.cooldown, 0.42)
        for (let i = 0; i < 6; i++) this.move(e, Math.sin(p.yaw) * 0.08, -Math.cos(p.yaw) * 0.08)
      }
    }
    if (!hits.length) this.sound(p, 'ice', p, 0.17, 0.73)
  }
  explode(box) {
    if (box.dead) return
    box.dead = true
    this.revision = null
    box.blastAt = this.time
    box.y = this.ground(box) + 0.76
    this.sound(this.player, 'blast', box, 1, 0.6)
    this.burst(box, 0xff6722, 92, 2.1)
    this.burst(box, 0xdb1c32, 37, 1.4)
    const power = (target) => {
      const d = Math.hypot(distance(box, target), this.ground(target) - this.ground(box))
      return d < 5.8 && this.visible(box, target) ? 1 - d / 5.8 : 0
    }
    const hit = power(this.player)
    if (hit > 0) this.damage(Math.ceil(38 * hit), box)
    for (const enemy of this.units) {
      if (enemy.dead) continue
      const amount = power(enemy)
      if (amount > 0)
        this.strike(enemy, Math.ceil(amount * 180), { x: enemy.x, y: this.ground(enemy) + 0.85, z: enemy.z })
    }
    for (const other of this.parcels) if (!other.dead && power(other) > 0.17) this.explode(other)
  }

  impact(b, dt) {
    const type = this.tile(grid(b.x), grid(b.z))
    if ('SGUL'.includes(type)) return
    const mark = {
      x: b.x,
      y: b.y,
      z: b.z,
      nx: 0,
      ny: 0,
      nz: 0,
      size: b.friendly ? 0.2 : 0.38,
      angle: (this.time * 29) % 6.28,
    }
    // Trace backwards from the penetration point. When two cell boundaries
    // were crossed in a single step, the last one entered the solid tile.
    if (type === '#' || type === 'F') {
      const tx = b.vx ? (b.x - TILE * (grid(b.x) - Math.sign(b.vx) * 0.5)) / b.vx : Infinity
      const tz = b.vz ? (b.z - TILE * (grid(b.z) - Math.sign(b.vz) * 0.5)) / b.vz : Infinity
      const t = Math.min(tx, tz)
      if (t < 0 || t > dt) return
      if (tx < tz) mark.nx = -Math.sign(b.vx)
      else mark.nz = -Math.sign(b.vz)
      mark.x -= b.vx * t
      mark.y -= b.vy * t
      mark.z -= b.vz * t
    } else {
      const floor = this.ground(b),
        roof = this.roof(b.x, b.z)
      if (!b.vy || (b.y >= floor && b.y <= roof)) return
      mark.ny = b.y < floor ? 1 : -1
      mark.y = mark.ny > 0 ? floor : roof
      const t = (b.y - mark.y) / b.vy
      if (t < 0 || t > dt) return
      mark.x -= b.vx * t
      mark.z -= b.vz * t
      if (mark.ny > 0 && this.ground(mark) !== floor) return
    }
    this.marks.push(mark)
    if (this.marks.length > 96) this.marks.shift()
    return mark
  }
  projectiles(dt) {
    const p = this.player
    if (this.flashes.length) this.flashes = this.flashes.filter((f) => this.time - f.blastAt < 0.48)
    if (this.arcs.length) this.arcs = this.arcs.filter((a) => a.until > this.time)
    for (const b of this.shots) {
      if (b.steer > 0) steer(this, b, dt)
      if (b.gravity) b.vy -= b.gravity * dt
      b.life -= dt
      b.x += b.vx * dt
      b.z += b.vz * dt
      b.y += b.vy * dt
      if (
        this.wall(grid(b.x), grid(b.z), b.y) ||
        this.hitsDeck(b.x, b.y, b.z) ||
        b.y < this.ground(b) ||
        b.y > this.roof(b.x, b.z) ||
        this.props.some((o) => distance(b, o) < 0.31)
      ) {
        if (b.kind === 'bomb') {
          detonate(this, b, dt)
          continue
        }
        // Spawn sparks on the incoming side of the solid surface.
        const mark = this.impact(b, dt)
        const point = mark
          ? { x: mark.x + mark.nx * 0.06, y: mark.y + mark.ny * 0.06, z: mark.z + mark.nz * 0.06 }
          : { x: b.x - b.vx * dt, z: b.z - b.vz * dt, y: b.y - b.vy * dt }
        if (b.friendly && specialImpact(this, b, point, mark)) continue
        this.burst(point, b.tint, b.friendly ? 9 : 18)
        b.life = 0
        continue
      }
      const parcel = this.parcels.find(
        (o) => !o.dead && distance(o, b) < o.radius + 0.1 && b.y < this.ground(o) + o.height,
      )
      if (parcel) {
        b.life = 0
        if (b.kind === 'star') celebrate(this, b, b)
        this.explode(parcel)
        continue
      }
      if (b.kind === 'bomb') {
        if (b.life <= 0 || (distance(p, b) < p.radius + 0.2 && b.y < this.ground(p) + 1.78)) detonate(this, b)
        continue
      }
      if (b.friendly) {
        for (const e of this.units) {
          if (
            e.dead ||
            b.pierced?.has(e) ||
            b.y < this.ground(e) - 0.04 ||
            b.y > this.ground(e) + e.height + 0.08 ||
            distance(e, b) > e.radius + 0.1
          )
            continue
          hitMonster(this, b, e)
          break
        }
      } else if (distance(p, b) < p.radius + 0.16 && b.y < this.ground(p) + 1.78) {
        this.damage(b.damage, { x: b.x - b.vx, z: b.z - b.vz })
        b.life = 0
      }
    }
    this.shots = this.shots.filter((b) => b.life > 0)
    for (const s of this.sparks) {
      s.life -= dt
      s.vy -= 12 * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.z += s.vz * dt
      const bottom = this.ground(s) + 0.03
      if (s.y < bottom) {
        s.y = bottom
        s.vy = Math.abs(s.vy) * 0.38
      }
    }
    this.sparks = this.sparks.filter((b) => b.life > 0)
  }

  // All alerted monsters share one reverse flood from Santa's cell.
  // Compute a new field only on cell changes and gate transitions.
  route(e) {
    const w = this.level.map[0].length
    const here = (obj) => cell(obj.x) + cell(obj.z) * w
    const goal = here(this.player)
    const revision = goal + 10000 * this.doors.filter((d) => d.open >= 0.85).length
    if (revision !== this.revision) {
      this.revision = revision
      const next = new Int32Array(w * this.level.map.length).fill(-1)
      next[goal] = goal
      const todo = [goal]
      for (let i = 0; i < todo.length; i++) {
        const id = todo[i]
        for (const n of [id - 1, id + 1, id - w, id + w]) {
          if (next[n] !== -1) continue
          const x = n % w,
            z = Math.floor(n / w)
          if (
            this.wall(x, z) ||
            this.tile(x, z) === 'T' ||
            (this.tile(x, z) === 'X' && this.parcels.some((o) => !o.dead && here(o) === n))
          )
            continue
          next[n] = id
          todo.push(n)
        }
      }
      this.next = next
    }
    const current = here(e)
    const n = this.next[current]
    if (n === -1) return
    const x = (n % w) * TILE,
      z = Math.floor(n / w) * TILE
    // Round corners through the center of the current tile.
    return {
      x: current % w === n % w ? x : cell(e.x) * TILE * 0.35 + x * 0.65,
      z: Math.floor(current / w) === Math.floor(n / w) ? z : cell(e.z) * TILE * 0.35 + z * 0.65,
    }
  }

  think(e, dt) {
    if (e.dead) {
      e.dead += dt
      return
    }
    const p = this.player,
      d = distance(e, p)
    if (e.frozen > 0) {
      e.frozen -= dt
      e.walking = false
      if (e.frozen <= 0) this.burst({ x: e.x, y: this.ground(e) + 1, z: e.z }, 0x9beaff, 12)
      return
    }
    e.cooldown -= dt
    e.pain -= dt
    e.flash -= dt
    e.walking = false
    if (e.dash > 0) return chargeStep(this, e, dt)
    if (e.recover > 0) {
      e.recover -= dt
      return
    }
    if (d > 22 || !this.visible(e, p)) {
      e.wind = 0
      if (!e.deck && e.alert && d < 30) {
        const step = this.route(e)
        if (step) {
          const pace = (e.speed * dt) / Math.max(0.05, distance(e, step))
          this.move(e, (step.x - e.x) * pace, (step.z - e.z) * pace)
          e.walking = true
        }
      }
      return
    }
    e.alert = true
    if (e.wind > 0) {
      e.wind -= dt
      if (e.wind <= 0) {
        this.sound(p, 'ice', e, 0.58, e.type === 'D' ? 0.64 : 1)
        e.flash = 0.17
        e.cooldown = e.rate * [1.25, 1, 0.82][this.difficulty]
        if (e.boss) {
          e.volley++
          if (e.hp < e.maxHp / 2) e.cooldown *= 0.97 / e.rate
        }
        const y = this.ground(e) + e.height * 0.58,
          slope = (p.eye + 1.03 - y) / Math.max(0.05, d)
        if (e.attack) return specialAttack(this, e, y)
        if (d < 1.4 && !e.deck) this.damage(e.damage, e)
        else {
          const spread = e.boss
            ? e.volley % 2 === 1
              ? [-0.42, -0.21, 0, 0.21, 0.42]
              : [-0.32, -0.12, 0.12, 0.32]
            : e.type === 'D'
              ? [-0.19, 0, 0.19]
              : e.type === 'n'
                ? [-0.045, 0.045]
                : [0]
          for (const angle of spread)
            this.bolt(e, y, e.aim + angle, slope, {
              damage: e.damage,
              speed: e.type === 'n' ? 12 : e.boss ? 10 : e.type === 's' ? 6.45 : 7.6,
              tint: e.type === 's' || (e.boss && e.volley % 2 === 0) ? 0x3bf7ff : 0xff4025,
            })
        }
      }
    } else if (d < (e.deck ? 20 : 14) && e.cooldown <= 0) {
      e.wind = e.windup ?? (e.type === 'D' ? 0.53 : 0.39)
      if (e.attack) prepareAttack(this, e)
      e.aim = Math.atan2(p.x - e.x, e.z - p.z)
    } else if (e.deck) {
      if (e.flash <= 0 && e.pain <= 0) {
        const offset = Math.sin(this.time * 0.91 + e.seed) * 0.91
        const { x, z } = e.deck.point(offset, e.deck.depth * 0.5 - 0.49)
        const step = e.speed * dt * 0.61
        e.x += clamp(x - e.x, -step, step)
        e.z += clamp(z - e.z, -step, step)
        e.walking = Math.hypot(x - e.x, z - e.z) > 0.002
      }
    } else if (d > 1.17 && e.flash <= 0 && e.pain <= 0) {
      const pace = (e.speed * dt) / d
      const sidestep = d < 10 ? (e.type === 'e' ? 0.87 : 0.5) * Math.sin(this.time * 2 + e.seed) : 0
      const dx = p.x - e.x,
        dz = p.z - e.z
      const advance = (e.boss || e.type === 'n') && d < 5 ? -0.23 : 1
      this.move(e, (dx * advance + dz * sidestep) * pace, (dz * advance - dx * sidestep) * pace)
      e.walking = true
    }
  }

  step(dt, input) {
    if (this.mode === 'riding') {
      this.lift.travel += dt * 2.7
      this.player.eye = this.ground(this.player)
      if (this.lift.travel >= 3.8) this.mode = 'won'
      return
    }
    if (this.mode !== 'play') return
    this.time += dt
    for (const lift of this.platforms) {
      lift.height += clamp(lift.target - lift.height, -dt * 2, dt * 2)
    }
    const p = this.player
    for (const k of ['cool', 'hurt', 'hit', 'notice', 'kick'])
      this[k] = Math.max(0, this[k] - dt * (k === 'kick' ? 5 : 1))
    p.yaw += input.turn * dt * 2.48
    if (input.tilt) p.pitch = clamp(p.pitch + input.tilt * dt * 1.6, -0.82, 0.82)
    const s = Math.sin(p.yaw),
      c = Math.cos(p.yaw)
    const speed = (input.run ? 8.6 : 5.7) / Math.max(1, Math.hypot(input.right, input.forward))
    p.vx = ease(p.vx, (input.forward * s + input.right * c) * speed, dt)
    p.vz = ease(p.vz, (-input.forward * c + input.right * s) * speed, dt)
    const prevX = p.x,
      prevZ = p.z
    this.move(p, p.vx * dt, p.vz * dt)
    const v = Math.hypot(p.x - prevX, p.z - prevZ) / dt
    p.walk += dt * v * 1.76
    p.bob = ease(p.bob, Math.min(1, v / 5), dt)
    p.eye = ease(p.eye, this.ground(p), dt)
    this.collect()
    if (input.melee && !this.cool) this.swing()
    else if (input.fire && !this.cool) this.fire()
    for (const d of this.doors) if (d.active) d.open = Math.min(1, d.open + dt * 1.1)
    for (const e of this.units) this.think(e, dt)
    this.projectiles(dt)
  }
}
