import { levels, TILE, enemies } from './levels.js'

export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const distance = (a,b) => Math.hypot(a.x-b.x, a.z-b.z)
const grid = n => Math.round(n / TILE)
export const weapons = [
  {name:'Jingle Gun', delay:.17, count:1, damage:22, speed:52, spread:.009, tint:0xffae38},
  {name:'Yuleshot', delay:.72, count:9, damage:15, speed:46, spread:.135, tint:0xff6c28},
]
const loot = {h:'+25 health', b:'+50 armor', a:'+30 rounds', k:'Star key', w:'Yuleshot'}
const ease = (a,b,dt) => a+(b-a)*(1-Math.exp(-dt*20))

export class Game {
  constructor(stage=0) {
    this.level = levels[stage]
    this.stage = stage
    this.time = this.kills = this.secrets = 0
    this.units = []
    this.props = []
    this.loot = []
    this.shots = []
    this.sparks = []
    this.doors = []
    this.player = {
      radius:.35, yaw:0, pitch:0, hp:100, armor:35, ammo:90, shells:0, weapon:0,
      vx:0, vz:0, walk:0, bob:0, height:1.36, key:false, gun:false,
    }
    this.cool = this.hit = this.hurt = this.kick = this.notice = this.freeze = 0
    this.level.map.forEach((row,j)=>[...row].forEach((type,i)=>{
      const pos = {type,x:i*TILE,z:j*TILE}
      if(type==='@') Object.assign(this.player,pos)
      if(enemies[type]) this.units.push({...enemies[type],...pos,
        seed: this.units.length*2.39, wind:0, flash:0, pain:0, cooldown:.5, dead:0,
      })
      if(loot[type]) this.loot.push(pos)
      if('SG'.includes(type)) this.doors.push({...pos,i,j,open:0})
      if(type==='L') this.lift=pos
      if(type==='T') this.props.push({...pos,radius:.58})
    }))
    this.mode='ready'
  }

  tile(i,j){return this.level.map[j]?.[i] ?? '#'}
  wall(i,j){
    const type=this.tile(i,j)
    if(type==='#') return true
    if(type==='G'||type==='S') return this.doors.some(d=>d.i===i && d.j===j && d.open<.85)
    return false
  }

  // Axis-separated circle collision preserves strafe speed along walls.
  move(body, dx, dz){
    const radius=body.radius
    for(const axis of ['x','z']){
      const delta=axis==='x'?dx:dz
      if(!delta) continue
      body[axis]+=delta
      const x=body.x,z=body.z
      for(let j=grid(z-radius);j<=grid(z+radius);j++){
        for(let i=grid(x-radius);i<=grid(x+radius);i++){
          if(!this.wall(i,j))continue
          const gap=Math.max(0, Math.abs(axis==='x'?z-j*TILE:x-i*TILE)-TILE*.5)
          if(gap>=radius)continue
          const limit=TILE*.5+Math.sqrt(radius*radius-gap*gap)
          const center=TILE*(axis==='x'?i:j)
          if(Math.abs(body[axis]-center)<limit)
            body[axis]=center-Math.sign(delta)*limit
        }
      }
      const separate=other=>{
        if(other===body||other.dead)return
        const safe=radius+other.radius
        if(distance(body,other)<safe){
          const gap=axis==='x'?z-other.z:x-other.x
          const side=Math.sign(body[axis]-other[axis])||-Math.sign(delta)
          body[axis]=other[axis]+side*Math.sqrt(Math.max(0,safe*safe-gap*gap))
        }
      }
      separate(this.player)
      this.props.forEach(separate)
      this.units.forEach(separate)
    }
  }

  visible(a,b){
    const n=Math.ceil(distance(a,b)/.32)
    for(let i=1;i<n;i++){
      const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
      if(this.wall(grid(x),grid(z))) return false
    }
    return true
  }

  say(message){
    this.message=message.toUpperCase()
    this.notice=2
  }

  collect(){
    const p=this.player
    for(const item of this.loot){
      if(item.taken||distance(p,item)>1.05)continue
      switch(item.type){
        case 'h': if(p.hp>=100) continue
          p.hp=Math.min(100,p.hp+25); break
        case 'b': if(p.armor>=100) continue
          p.armor=Math.min(100,p.armor+50); break
        case 'a': p.ammo=Math.min(250,p.ammo+30);p.shells+=4;break
        case 'k': p.key=true;break
        case 'w': p.gun=true;p.weapon=1;p.shells+=14;break
      }
      item.taken=true
      this.say(loot[item.type])
    }
  }

  use(){
    const p=this.player
    for(const d of this.doors){
      if(d.active||distance(p,d)>3.2)continue
      if(d.type==='G'&&!p.key)return this.say('Find the star key')
      d.active=true
      if(d.type==='S'){this.secrets++;this.say('Secret found')}
      else this.say('Gate unlocked')
      return
    }
    if(distance(p,this.lift)<1.55) this.mode='won'
  }

  fire(){
    const p=this.player, w=weapons[p.weapon]
    const slot=p.weapon?'shells':'ammo'
    if(!p[slot]){
      if(p.gun && p[p.weapon?'ammo':'shells'])p.weapon=1-p.weapon
      else this.say('Out of ammo')
      this.cool=.18
      return
    }
    p[slot]--
    this.cool=w.delay
    this.kick=1
    // Classic vertical aim assist when looking close to the horizon.
    let slope=Math.tan(p.pitch),nearest=Infinity
    for(const e of this.units){
      const d=distance(p,e)
      if(e.dead||d>nearest)continue
      const angle=Math.atan2(e.x-p.x,p.z-e.z)-p.yaw
      const dy=e.height*.55-p.height
      if(Math.cos(angle)>0 && Math.abs(Math.sin(angle)*d)<e.radius+.12
          && Math.abs(slope*d-dy)<e.height*.6 && this.visible(p,e)){
        slope=dy/d; nearest=d
      }
    }
    for(let i=0;i<w.count;i++){
      let offset=w.count===1?0:(i/(w.count-1)*2-1)*w.spread
      this.bolt(p,p.height,p.yaw+offset,slope+(Math.random()-.5)*w.spread,w)
    }
  }
  bolt(from,y,yaw,slope,w){
    const friendly=from===this.player
    this.shots.push({x:from.x,z:from.z,y,vx:Math.sin(yaw)*w.speed,vz:-Math.cos(yaw)*w.speed,
      vy:slope*w.speed,life:2.9,friendly,damage:w.damage,tint:w.tint})
  }

  burst(at,color,count,power=1){
    for(let n=0;n<count;n++){
      const a=Math.random()*6.28, speed=(1+Math.random()*3)*power
      this.sparks.push({x:at.x,y:at.y,z:at.z,vx:Math.sin(a)*speed,vz:Math.cos(a)*speed,
        vy:(Math.random()-.22)*speed*2, life:.16+Math.random()*.38,
        size:.025+Math.random()*.065*power,tint:n%4?color:0xffde96})
    }
  }

  damage(amount){
    if(this.hurt>.32||this.mode!=='play')return
    const p=this.player, absorbed=Math.min(p.armor,Math.ceil(amount*.55))
    p.armor-=absorbed
    p.hp=Math.max(0,p.hp-amount+absorbed)
    this.hurt=.43
    if(!p.hp)this.mode='dead'
  }
  projectiles(dt){
    const p=this.player
    for(const b of this.shots){
      b.life-=dt
      b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt
      if(this.wall(grid(b.x),grid(b.z))||b.y<0||b.y>5||
          this.props.some(o=>distance(b,o)<.31)){
        this.burst(b,b.tint,6)
        b.life=0
        continue
      }
      if(b.friendly){
        for(const e of this.units){
          if(e.dead||b.y>e.height+.08||distance(e,b)>e.radius+.1)continue
          b.life=0
          e.hp-=b.damage
          e.pain=.1
          e.alert=true
          this.hit=.14
          this.burst(b,0xe71d41,9)
          if(e.hp<=0){
            e.dead=.001
            this.kills++
            this.burst(b,0xb01937,16,1.3)
          }
          break
        }
      } else if(distance(p,b)<p.radius+.16&&b.y<1.78){
        this.damage(b.damage)
        b.life=0
      }
    }
    this.shots=this.shots.filter(b=>b.life>0)
    for(const s of this.sparks){
      s.life-=dt
      s.vy-=12*dt
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt
      if(s.y<.03){s.y=.03;s.vy=Math.abs(s.vy)*.38}
    }
    this.sparks=this.sparks.filter(b=>b.life>0)
  }

  think(e,dt){
    if(e.dead){e.dead+=dt;return}
    const p=this.player,d=distance(e,p)
    e.cooldown-=dt
    e.pain-=dt
    e.flash-=dt
    e.walking=false
    if(d>22||!this.visible(e,p))return
    if(e.wind>0){
      e.wind-=dt
      if(e.wind<=0){
        e.flash=.17
        e.cooldown=e.rate
        const y=e.height*.58, slope=(1.03-y)/d
        if(d<1.4) this.damage(e.damage)
        else {
          const spread=e.type==='D'?[-.19,0,.19]:e.type==='n'?[-.045,.045]:[0]
          for(const angle of spread)this.bolt(e,y,e.aim+angle,slope,
            {damage:e.damage,speed:e.type==='n'?12:7.6,tint:e.type==='s'?0x3bf7ff:0xff4025})
        }
      }
    } else if(d<14 && e.cooldown<=0){
      e.wind=.39
      e.aim=Math.atan2(p.x-e.x,e.z-p.z)
    } else if(d>1.17&&e.flash<=0&&e.pain<=0){
      const pace=e.speed*dt/d
      const sidestep=d<8?.5*Math.sin(this.time*2+e.seed):0
      const dx=p.x-e.x,dz=p.z-e.z
      this.move(e,(dx+dz*sidestep)*pace,(dz-dx*sidestep)*pace)
      e.walking=true
    }
  }

  step(dt,input){
    if(this.mode!=='play')return
    this.time+=dt
    const p=this.player
    for(const k of ['cool','hurt','hit','notice','kick'])this[k]=Math.max(0,this[k]-dt*(k==='kick'?5:1))
    p.yaw+=input.turn*dt*2.48
    const s=Math.sin(p.yaw),c=Math.cos(p.yaw)
    const speed=(input.run?8.6:5.7)/Math.max(1,Math.hypot(input.right,input.forward))
    p.vx=ease(p.vx,(input.forward*s+input.right*c)*speed,dt)
    p.vz=ease(p.vz,(-input.forward*c+input.right*s)*speed,dt)
    const v=Math.hypot(p.vx,p.vz)
    p.walk+=dt*v*1.76
    p.bob=ease(p.bob,Math.min(1,v/5),dt)
    this.move(p,p.vx*dt,p.vz*dt)
    this.collect()
    if(input.fire && !this.cool)this.fire()
    for(const d of this.doors)if(d.active)d.open=Math.min(1,d.open+dt*1.1)
    for(const e of this.units)this.think(e,dt)
    this.projectiles(dt)
  }
}
