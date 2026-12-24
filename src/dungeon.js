import * as T from '../vendor/three.webgpu.min.js'
import { TILE } from './levels.js'
import { paint, sprite, random, texture } from './art.js'
import { lightField } from './materials.js'

function fire(frame,cold){
  const {c,rect:R,oval:O,poly:P}=paint(32,64)
  const palette=cold?['#2240ab','#18bcf0','#7effff','#faffff']:['#c42616','#ff681e','#ffd724','#fff7a4']
  const rng=random(frame+817)
  for(let i=0;i<4;i++){
    const w=10-2*i
    const h=12+4*i
    for(let k=0;k<8;k++){
      const x=16+(rng()-.5)*w*1.6
      P(palette[i],x-w*.4,33,x+(rng()-.5)*10,h+rng()*15-6,x+w*.4,34)
    }
    O(palette[i],16,34,w,6-i)
  }
  for(let i=0;i<9;i++)R(palette[i%3],6+rng()*20,rng()*23,1,2)
  R('#1c1524',12,40,8,24)
  R('#744034',14,41,3,21)
  for(let i=0;i<11;i++){
    R('#120f1b',i*.5+3,36+i,27-i,1)
    if(i>1)R('#603039',i*.5+5,36+i,21-i,1)
  }
  R('#da7736',4,37,24,2);R('#ffe46e',7,37,14)
  for(let i=0;i<3;i++)R('#d58a4c',10,44+i*5,12,2)
  return texture(c)
}

function halo(cold){
  const {c,p}=paint(64)
  const g=p.createRadialGradient(32,32,1,32,32,32)
  g.addColorStop(0,cold?'#44ecffdb':'#ffaf31c8')
  g.addColorStop(.38,cold?'#159afe55':'#f25e1259')
  g.addColorStop(1,'#00000000')
  p.fillStyle=g;p.fillRect(0,0,64,64)
  const o=sprite(c,2.7,2.7)
  o.center.set(.5,.5)
  Object.assign(o.material,{transparent:true,blending:T.AdditiveBlending,depthWrite:false,alphaTest:0})
  return o
}

function banner(){
  const {c,rect:R,line:L,poly:P}=paint(56,112)
  P('#310f24',1,4,54,4,54,89,28,111,1,89)
  P('#9d1731',3,5,52,5,52,88,28,108,3,88)
  for(let i=0;i<4;i++){
    const x=7+i*13
    R('#601831',x,5,4,86);R('#ba2632',x+5,5,4,86)
  }
  for(const x of [6,49]){
    L('#ffa840',x,5,x,86,2)
    L('#ffa840',x,86,28,103,2)
  }
  for(let i=0;i<6;i++){
    const a=i/6*6.28
    const branch=(start,r,offset)=>L('#ffd582',27+Math.sin(a)*start,51+Math.cos(a)*start,
      27+Math.sin(a+offset)*r,51+Math.cos(a+offset)*r,2)
    branch(0,18,0);branch(9,15,.37);branch(9,15,-.37)
  }
  R('#2d1730',0,1,56,4);R('#ebae54',0,1,56,2)
  return c
}

export function dungeon(scene,game){
  const batches={},lamps=[],cube=new T.BoxGeometry()
  const hanging=sprite(banner(),1.45,2.9)
  function block(kind,x,y,z,w,h,d,angle=0){
    const m=new T.Matrix4().makeRotationZ(angle)
    m.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
    ;(batches[kind]??=[]).push(m)
  }
  const lamp=(u,v,cold=false)=>lamps.push({u,v,cold})
  game.level.map.forEach((row,j)=>[...row].forEach((ch,i)=>{
    const x=i*TILE,z=j*TILE
    if(ch==='#'){
      const exposed=[[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>game.tile(i+u,j+v)!=='#')
      if(exposed)block('wall',x,2.1,z,TILE,4.2,TILE)
      return
    }
    const strip=i===9 && j>4
    block(ch==='L'?'lift':strip?'rug':'floor',x,-.1,z,TILE,.2,TILE)
    block('roof',x,4.32,z,TILE,.24,TILE)
    if(j%2===0)block('trim',x,4.075,z,TILE,.25,.36)
    if(ch==='L'||ch==='k'||ch==='w')lamp(i,j,true)
    if(ch==='G')for(const s of [-1,1])lamp(i+s*.98,j+.62)
    if(ch==='S')lamp(i+.65,j,true)
    if(ch==='T')lamp(i,j)
    if(ch==='h')lamp(i,j)
    for(const s of [-1,1]){
      if(game.tile(i+s,j)==='#'&&j%2===0){
        const edge=x+s*1.55
        block('pillar',edge,2.02,z,.42,4.04,.91)
        block('trim',edge,3.55,z,.76,.32,1.26)
        block('trim',edge,.21,z,.75,.42,1.15)
        block('wall',edge-s*.68,3.69,z,1.78,.44,.75,s*-.58)
        if((j+i)%3!==1)lamp(i+s*.33,j)
      }
    }
    if(game.tile(i,j-1)==='#' && i%3!==0 && ch!=='L'){
      const flag=hanging.clone()
      flag.position.set(x,2.38,z-1.42)
      scene.add(flag)
    }
  }))
  const field=lightField(game,lamps)
  for(const [kind,batch] of Object.entries(batches)){
    const o=new T.InstancedMesh(cube,field.material(kind),batch.length)
    batch.forEach((m,i)=>o.setMatrixAt(i,m))
    scene.add(o)
  }
  for(const d of game.doors){
    const block=new T.Mesh(cube,field.material(d.type==='S'?'wall':'gate'))
    block.position.set(d.x,2.1,d.z)
    block.scale.set(TILE,4.2,TILE)
    scene.add(block)
    d.obj=block
  }
  const flames=[false,true].map(cold=>Array.from({length:6},(_,i)=>fire(i,cold)))
  const glow=[halo(false),halo(true)]
  for(const l of lamps){
    if(Number.isInteger(l.u)&&Number.isInteger(l.v))continue
    l.o=new T.Sprite(new T.SpriteMaterial({map:flames[+l.cold][0],alphaTest:.5,transparent:false}))
    l.o.scale.set(.73,1.46,1)
    l.o.position.set(l.u*TILE,2.19,l.v*TILE)
    l.halo=glow[+l.cold].clone()
    l.halo.position.copy(l.o.position)
    l.halo.position.y+=.21
    scene.add(l.o,l.halo)
  }
  return t=>{
    field.kick.value=game.kick**3
    for(const l of lamps)if(l.o){
      l.o.material.map=flames[+l.cold][Math.floor(t*13+l.u*7)%6]
      l.halo.scale.setScalar(2.6+.16*Math.sin(t*9+l.u))
    }
  }
}

