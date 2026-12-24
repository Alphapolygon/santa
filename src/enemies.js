import * as T from '../vendor/three.webgpu.min.js'
import {paint,texture,random} from './art.js'

const ink='#100b17',pitch='#211426',fur='#462037',hide='#7b3241',rose='#bb4b44',peach='#ee8558'
const red=['#410f27','#991932','#d92935','#ff6544']
const ice=['#293357','#536a93','#98bbc9','#e4f7ed']
const gold=['#62302a','#b75d25','#ffa82c','#fff298']
const steel=['#241a37','#3a3554','#706988','#bdb9c2']
const green=['#0c232a','#0b4844','#18875b','#56c972']
const coal=['#190e21','#3b2338','#654052','#956161']
const bone=['#553039','#ac6856','#eab580','#fff0bc']

// A 64 px cel has a one pixel silhouette. Figures are assembled from shaded
// volumes with separate joints, so feet, robe, weapon and face move independently.
function cel(type,frame){
  const {c,p,rect:R,line:L,oval:O,poly:P}=paint(64)
  const rng=random(33)
  const idle=frame<4,walk=frame>=4&&frame<8,aim=frame===8,fire=frame===9
  const death=Math.max(0,frame-9)
  const step=[0,1,0,-1][frame%4]
  const stride=walk?step:0
  const bob=death?[0,1,11,26][death]:walk?Math.abs(step)*-2:idle?step:fire?-2:1
  const elf=type==='e',snow=type==='s',demon=type==='D',guard=type==='n'
  const coat=elf?green:snow?ice:demon?coal:red
  function bulb(cols,x,y,w,h=w){
    O(ink,x,y,w+1,h+1)
    O(cols[0],x,y,w,h)
    O(cols[1],x-1,y-1,w-1,h-1)
    if(w>2&&h>2)O(cols[2],x-1,y-2,w-2,h-2)
    if(w>3&&h>3)O(cols[3],x-2,y-3,Math.max(1,Math.floor(w*.4)),Math.floor(h*.3))
  }
  function limb(cols,a,b,x,y,width){
    for(let i=0;i<4;i++){
      const n=width-i
      L([ink,...cols][i],a-width/2+i*.32,b-width/2+i*.32,x-width/2+i*.32,y-width/2+i*.32,n)
    }
  }
  function spark(x,y,cold=false){
    for(let i=0;i<8;i++){
      const a=i/4*Math.PI, r=i%2?7:10
      L(cold?'#42ffff':'#ff9222',x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,2)
    }
    O(cold?'#6cffff':'#ffc330',x,y,6)
    O('#fff9dc',x,y,4)
  }
  function eye(x,y,s){
    P(ink,x-s*6,y-1,x+s*6,y-5,x+s*5,y+3,x,y+4)
    L(demon?'#f52416':'#ff7917',x-s*3,y,x+s*4,y-2,3)
    L('#ffe82d',x-s*2,y+1,x+s*4,y-1,1)
    R('#fffec3',x,y-1,2,3)
  }
  if(death){
    O('#370e20',31,59,12+death*5,4)
    O('#801328',30,58,11+death*4,3)
    for(let n=0;n<28;n++)R(n%2?rose:red[1],rng()*62,59-rng()*(4-death)*13,1+rng()*2,2)
  }
  if(death===3){
    O(ink,31,54,23,6);O(coat[1],31,53,21,5)
    for(let n=0;n<6;n++)bulb(n%2?coat:coal,10+n*8,54+(n%2)*2,6,4)
    bulb(snow?ice:bone,23,51,9,7)
    R(ink,17,50,5,2);R(ink,25,51,4,2)
    for(let n=0;n<15;n++)R(n%2?red[1]:red[0],14+rng()*29,55+rng()*5,3,2)
    if(elf||snow||guard){
      const hat=elf?red:steel
      R(hat[0],12,43,22,6);R(hat[1],13,43,18,4);R(hat[2],14,44,13,1)
      R(gold[2],17,45,3,2)
    }else{
      P(bone[2],17,51,11,44,12,39,7,44,10,51)
      P(bone[2],29,51,37,44,37,38,41,46,36,51)
    }
    return c
  }
  // Grounded legs, knees and soles
  for(const s of [-1,1]){
    const b=s*stride
    const x=32+s*(demon?11:8)+b*2
    const foot=59-Math.max(0,b)*5
    if(!snow){
      limb(demon?coal:steel,32+s*6,42+bob,x,foot-2,demon?10:8)
      bulb(demon?hidePalette:steel,x,49+bob/2-b*2,demon?5:4,4)
      bulb(coal,x+s*2,foot-1,6,3)
      R(ink,x-6+s*2,foot+1,13,2)
      if(!demon){
        R(gold[1],x-3,foot-6,7,2);R(gold[3],x-2,foot-6,3)
        if(elf)L(coal[2],x+4*s,foot-2,x+8*s,foot-4,2)
      } else for(let j=0;j<3;j++)R(bone[2],x-3+j*3,foot,2,2)
    }
  }
  const sway=walk?stride*2:0
  p.save();p.translate(sway,bob)
  if(snow){
    bulb(ice,32,49-Math.round(bob*.7),16,11)
    bulb(ice,32,37,13,13)
    for(let i=0;i<3;i++)bulb(coal,32,34+i*7,2)
  }else if(demon){
    bulb(coal,32,35,16,12)
    for(let i=0;i<5;i++){
      const x=20+i*6
      P(i%2?coal[1]:coal[2],x-3,32,x+3,34,x+2,49+i%2*4,x-2,45)
    }
    for(let j=0;j<3;j++)for(const s of [-1,1]){
      L(bone[1],32+s*(4+j*3),40-j*2,32+s*(8+j*3),37-j*2,2)
      R(bone[3],32+s*(5+j*3),39-j*2,2)
    }
    bulb(gold,32,42,5,5);R(ink,30,40,4,4)
  }else{
    P(ink,18,30,31,25,46,30,43,41,47,49,32,47,17,49,21,41)
    P(coat[1],20,31,31,27,43,30,41,42,45,47,32,45,19,47,23,42)
    P(coat[2],22,32,31,30,29,44,21,46,24,40)
    R(coat[3],24,33,2,6)
    R(pitch,20,40,24,5)
    R(gold[1],28,40,8,5);R(gold[3],29,40,6)
    R(ink,30,41,4,3)
    for(let i=0;i<3;i++){
      R(gold[1],30,29+i*4,4,3)
      R(gold[3],30,29+i*4,3)
      if(guard)L(gold[2],23,30+i*4,41,30+i*4)
    }
    if(elf)for(let i=0;i<4;i++)P(red[2],19+6*i,30,26+6*i,30,24+6*i,37)
  }
  for(const s of [-1,1]){
    const shoulder=32+s*(demon?16:12)
    const raised=aim||fire
    const elbow=shoulder+s*(raised?5:3)
    const hand=32+s*(death?24:raised?7:demon?22:14)-stride
    const y=death?23:fire?31:aim?34:(demon?43:42)+stride*s*4+(idle?step*s:0)
    const arm=snow?bone:coat
    limb(arm,shoulder,32,elbow,38,demon?9:snow?4:7)
    limb(arm,elbow,38,hand,y,demon?8:snow?4:6)
    if(!snow)bulb(guard?gold:coat,shoulder,31,demon?7:5,5)
    if(demon){
      P(bone[1],shoulder+s*3,31,shoulder+s*11,21,shoulder+s*7,32)
      L(bone[2],shoulder+s*3,30,shoulder+s*10,22)
    }
    bulb(guard?ice:snow?red:coal,hand,y,demon?5:4,4)
    if(demon)for(let i=-1;i<=1;i++)L(bone[2],hand+3*i,y+2,hand+3*i-s,y+7,2)
    if(!raised&&!death&&s===1){
      if(elf){
        L(ink,45,y,50,y-16,4);L(red[2],46,y,51,y-15,2)
        for(let j=0;j<3;j++)L(bone[3],47+j,y-4-j*4,49+j,y-3-j*4,2)
        bulb(gold,53,y-15,3)
      } else if(guard){
        R(ink,46,y-20,6,29);R(steel[2],47,y-19,2,24);R(gold[2],46,y-13,6,2)
        R(coal[2],46,y+3,5,6)
      } else if(snow)bulb(ice,hand,y-6,5)
    }
  }
  // Faces
  if(elf){
    for(const s of [-1,1]){
      P(ink,32+s*9,17,32+s*25,11,32+s*20,24,32+s*11,29)
      P(hide,32+s*9,19,32+s*23,14,32+s*18,23,32+s*10,26)
      L(peach,32+s*12,18,32+s*21,15)
      L(fur,32+s*13,23,32+s*19,18,2)
      R(gold[2],32+s*18,24,2,3)
    }
    bulb(hidePalette,32,22,13,11)
    for(const s of [-1,1]){
      L(rose,32+s*5,23,32+s*11,20,3)
      eye(32+s*7,21,s)
    }
    P(ink,22,25,30,28,42,25,38,31,32,33,26,31)
    for(let i=0;i<6;i++)R(bone[3],24+i*3,26+(i>0&&i<5?2:0),2,i%5===0?4:2)
    P(rose,32,20,35,26,30,25);R(peach,31,24,3)
    const tip=49+step*2
    P(ink,17,17,23,7,34,2,42,4,tip,12,39,10,46,18)
    P(red[1],19,15,25,7,35,3,41,5,tip,11,37,8,44,16)
    P(red[2],21,14,26,8,36,4,31,10,39,13)
    L(red[3],24,12,29,7,2)
    R(pitch,17,14,30,5);R(green[2],18,14,28,3);R(green[3],20,14,17)
    for(let i=0;i<5;i++)R(gold[2],20+i*6,15,2)
    bulb(gold,tip,12,3)
  }else if(snow){
    R(red[0],16,27,32,6);R(red[2],17,27,28,4)
    P(red[1],37,29,43,29,45,42+step,39,46,36,36)
    L(red[3],38,32,41,40,2)
    bulb(ice,32,20,13,11)
    for(const s of [-1,1])eye(32+s*6,19,s)
    for(let i=0;i<6;i++)O(ink,23+i*3,28-Math.round((i-2.5)**2/2),1)
    P(brass,30,20,36,20,38,24,25,26)
    P('#ff6a1e',31,20,35,21,26,25);L('#ffbe3d',31,21,28,23)
    R(ink,20,2,24,12);R(steel[1],21,3,21,8);R(steel[2],23,3,3,8)
    R('#eb2646',21,9,22,3);R(ink,15,12,34,4);R(steel[2],16,12,30,1)
    R(green[2],36,7,7,4);R(red[3],37,8,3,3)
  }else if(guard){
    R(ink,20,8,24,22);R(bone[1],22,12,20,17);R(bone[2],23,14,15,14)
    R(steel[0],18,3,28,14);R(steel[1],19,4,26,10);R(steel[2],21,4,4,10)
    R(gold[2],18,4,28,2);R(gold[1],18,13,28,2)
    bulb(gold,32,9,5);R(red[2],30,7,4,4)
    for(const s of [-1,1]){
      eye(32+s*5,19,s)
      L(ink,32+s,23,32+s*9,25,3);L(ink,32+s*9,25,32+s*13,21,2)
      R(red[2],31+s*10,20,3,3)
    }
    R(ink,25,26,14,6);R(bone[3],26,26,12,4)
    for(let j=0;j<4;j++)R(hide,28+j*3,26,1,4)
    R(rose,30,19,4,5);R(peach,31,19,1,4)
  }else{
    for(const s of [-1,1]){
      const x=n=>32+s*n
      P(ink,x(8),21,x(20),18,x(25),8,x(22),0,x(19),10,x(9),13)
      P(bone[1],x(9),18,x(19),17,x(24),8,x(22),2,x(21),10,x(10),14)
      L(bone[3],x(14),13,x(21),10,2);L(bone[2],x(21),10,x(22),3)
      for(let j=0;j<3;j++)L(fur,x(15+2*j),13-j,x(16+2*j),16-j)
      P(hide,x(9),21,x(23),17,x(17),25,x(8),27)
    }
    bulb(coal,32,21,14,12)
    for(const s of [-1,1]){
      eye(32+s*6,20,s)
      L(hide,32+s*3,16,32+s*10,14,2)
    }
    O(hide,32,26,8,6);O(ink,32,25,5,3)
    O(ink,32,31,8,4)
    L(rose,30,32,33+step,38,3)
    for(const s of [-1,1]){
      P(bone[3],32+s*8,28,32+s*4,28,32+s*6,34)
      R(bone[2],31+s*2,29,2,2)
    }
  }
  if(aim||fire){
    const y=fire?34:37
    if(guard||elf){
      bulb(steel,32,y,7,6);O(ink,32,y,4);O(rose,32,y,2)
    }else bulb(snow?ice:red,32,y,5)
    if(fire)spark(32,y,snow)
  }
  p.restore()
  // Keep the entire animation on a stable pivot.
  return c
}
const hidePalette=[fur,hide,rose,peach],brass='#a3391a'
const cache=new Map()
export function actor(e){
  if(!cache.has(e.type)){
    cache.set(e.type,Array.from({length:13},(_,i)=>texture(cel(e.type,i))))
  }
  const frames=cache.get(e.type)
  const o=new T.Sprite(new T.SpriteMaterial({map:frames[0],alphaTest:.45,transparent:false}))
  o.scale.set(e.height,e.height,1)
  o.position.set(e.x,e.height*.5,e.z)
  o.animate=t=>{
    const f=e.dead?10+Math.min(2,Math.floor(e.dead*8)):e.flash>0?9:e.wind>0?8:
      e.walking?4+Math.floor(t*9+e.seed)%4:Math.floor(t*4+e.seed)%4
    o.material.map=frames[f]
    o.material.color.setHex(e.pain>0&&!e.dead?0xff6464:0xffffff)
    o.position.set(e.x,e.height*.5,e.z)
  }
  return o
}
