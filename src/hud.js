import { drawGun } from './guns.js'
import { santa } from './santa.js'

export function drawHud(g,game,t){
  const w=g.canvas.width,h=g.canvas.height,x=Math.floor(w/2),p=game.player
  g.clearRect(0,0,w,h)
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
  const label=(s,cx,y,size=12,color='#fff0c9')=>{
    g.font='900 '+size+'px monospace';g.textAlign='center'
    g.fillStyle='#100c19';g.fillText(s,cx+1,y+2)
    g.fillStyle=color;g.fillText(s,cx,y)
  }
  rect('#ffeaca',x-4,180,9,1);rect('#ffeaca',x,176,1,9)
  if(game.hit>0)for(let k of [-1,1])for(let j of [-1,1]){
    for(let i=4;i<8;i++)rect('#ff3939',x+k*i,180+j*i,2,2)
  }
  drawGun(g,game,t,311)
  if(game.hurt>0)rect('rgba(222,0,15,'+game.hurt+')',0,0,w,h)
  rect('#140f21',0,311,w,49)
  rect('#6c4450',0,312,w,2)
  rect('#382536',0,314,w,43)
  rect('#21182a',0,318,w,36)
  const rim=(cx,y,width,height)=>{
    rect('#190f18',cx-width/2-2,y-2,width+4,height+4)
    rect('#764134',cx-width/2,y,width,height)
    rect('#ffcb6b',cx-width/2,y,width,2)
    rect('#bd7332',cx-width/2,y+2,width,3)
    rect('#241626',cx-width/2+2,y+2,width-4,height-4)
    rect('#150f1e',cx-width/2+4,y+4,width-8,height-8)
  }
  const stat=(cx,labelText,num,tint)=>{
    rim(cx,315,86,41)
    label(labelText,cx,327,9,'#f3c092')
    label(num,cx,348,22,tint)
  }
  stat(x-166,'AMMO',p.weapon?p.shells:p.ammo,'#ffe177')
  stat(x-77,'HEALTH',p.hp+'%','#ff534b')
  stat(x+77,'ARMOR',p.armor+'%','#69e0f6')
  stat(x+166,'KILLS',game.kills+'/'+game.units.length,'#ffefd0')
  rim(x,299,62,60)
  g.drawImage(santa(p.hp,Math.round(Math.sin(t*2))*1,game.hurt>.14),x-28,301)
  if(game.mode==='play'){
    const nearby=game.doors.find(d=>!d.active&&Math.hypot(d.x-p.x,d.z-p.z)<3.2)
    let prompt=nearby?(nearby.type==='S'?'[E] INSPECT WALL':p.key?'[E] UNLOCK GATE':'STAR KEY NEEDED'):''
    if(Math.hypot(p.x-game.lift.x,p.z-game.lift.z)<1.55)prompt='[E] USE LIFT'
    if(prompt)label(prompt,x,220,10)
    if(p.key)label('STAR KEY',w-44,22,10,'#ffc549')
    if(game.notice>0)label(game.message,x,60)
  }
  if(game.mode!=='play'){
    label(({ready:'SLAY BELLS',paused:'PAUSED',dead:'SANTA DOWN',won:'CLEAR'})[game.mode],x,62,34)
    rect('#151123de',x-149,254,298,39)
    label('CLICK TO '+({ready:'PLAY',paused:'RESUME',dead:'RETRY',won:'RESTART'})[game.mode],x,270,12)
    label('WASD MOVE    MOUSE AIM    CLICK FIRE    E USE',x,286,10)
  }
}

