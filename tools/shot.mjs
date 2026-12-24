import {chromium} from 'playwright-core'
import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
const server=http.createServer(async(req,res)=>{
  try{
    let name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
    if(!path.resolve(name).startsWith(process.cwd()+path.sep))throw Error()
    let content=await fs.readFile(name)
    res.setHeader('content-type',name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':'text/html')
    res.end(content)
  }catch{res.writeHead(404).end()}
})
server.listen(0,'127.0.0.1')
await fs.mkdir('shots',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1152,height:648}})
  page.on('console',m=>console.log(m.text().slice(0,500)))
  page.on('pageerror',console.error)
  await page.goto('http://127.0.0.1:'+server.address().port)
  await page.waitForTimeout(1400)
  if(process.argv[3]==='play'){
    await page.mouse.click(576,324)
    await page.keyboard.down('w')
    await page.waitForTimeout(770)
    await page.keyboard.up('w')
    await page.mouse.down()
    await page.waitForTimeout(365)
  }
  await page.screenshot({path:'shots/'+(process.argv[2]||'test')+'.png'})
}finally{await browser.close();server.close()}


