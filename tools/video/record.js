// Records the intro video from the live app code. Usage: node tools/video/record.js <ar|en> <out.mp4>
// Wording is in script.json, the look is in stage.html. Needs Playwright and ffmpeg.
// Voice (optional): one recording per scene in a folder, named by scene (title.m4a, upload.m4a, ...), given as
// the third argument. Each scene stays up until its recording has finished.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os'),{spawn,execFileSync}=require('child_process');
const L=process.argv[2]==='en'?'en':'ar',out=path.resolve(process.argv[3]||`intro-${L}.mp4`);
const root=path.resolve(__dirname,'../..'),port=L==='ar'?9831:9832,base=`http://localhost:${port}`;
const cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'script.json'))),T=k=>cfg.scenes[k][L];
const vdir=process.argv[4],voice={};
if(vdir)for(const file of fs.readdirSync(vdir)){const k=path.parse(file).name;if(cfg.scenes[k])voice[k]={file:path.join(vdir,file),len:+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',path.join(vdir,file)])}}
const sleep=t=>new Promise(r=>setTimeout(r,t));
const sv=spawn('python3',['-m','http.server',String(port),'-d',root],{stdio:'ignore'});
let page;
(async()=>{
  await sleep(700);
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'vid-')),b=await chromium.launch();
  const c=await b.newContext({viewport:{width:1920,height:1080},locale:L,serviceWorkers:'block'});
  await c.addInitScript(l=>{try{localStorage.setItem('hakli_seen_intro','true');localStorage.setItem('hgr_ui_lang',l)}catch(e){}
    // hide the app's scrollbars, as on a phone
    if(self!==top)document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='::-webkit-scrollbar{display:none}';document.head.append(s)})},L);
  await c.route(/gstatic/,r=>r.abort());
  const p=page=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>console.log('page error:',e.message));
  await p.goto(`${base}/tools/video/stage.html`);
  await p.evaluate(l=>{document.documentElement.dir=l==='ar'?'rtl':'ltr';document.documentElement.lang=l;document.querySelector('#app').src='/index.html'},L);
  const f=p.frameLocator('#app'),V=r=>f.locator('button:visible').filter({hasText:r});
  const upload=f.locator('input[name=imageUpload]').first();
  await upload.waitFor({state:'attached'});await p.evaluate(()=>Promise.all([...document.fonts].map(f=>f.load())));await sleep(2500);
  let last;
  const begin=k=>{last=k;if(voice[k])voice[k].at=Date.now()/1000+.3};
  const finish=async()=>{const v=voice[last];if(v)await sleep(Math.max(0,(v.at+v.len+.5)*1000-Date.now()))};
  const step=async(n,k)=>{await finish();await p.evaluate(([n,t])=>step(n,t),[n,T(k)]);begin(k)};
  const tap=async loc=>{await loc.scrollIntoViewIfNeeded();await sleep(300);const x=await loc.boundingBox();await p.evaluate(([x,y])=>tap(x,y),[x.x+x.width/2,x.y+x.height/2])};
  const press=async loc=>{await tap(loc);await loc.evaluate(e=>e.click())};
  // capture: the browser sends a frame whenever the picture changes
  await p.evaluate(t=>card(t),T('title'));await sleep(300);
  const frames=[],cdp=await c.newCDPSession(p);let n=0;
  cdp.on('Page.screencastFrame',e=>{const file=path.join(tmp,`${n++}.jpg`);fs.writeFileSync(file,Buffer.from(e.data,'base64'));frames.push([file,e.metadata.timestamp]);cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})});
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:1920,maxHeight:1080});
  begin('title');await sleep(3800);
  await step(1,'upload');await sleep(2200);
  await tap(V(/📤/).first());
  await upload.setInputFiles(path.join(root,cfg.photo));await sleep(3500);
  await step(2,'clean');await sleep(1800);await press(V(/Auto clean up|تنظيف تلقائي/).first());await sleep(5000);
  await step(3,'recognize');await sleep(1500);await press(V(/🔍/).first());await sleep(7000);
  await step(4,'review');await sleep(1500);
  for(let i=0;i<2;i++){await press(V(/^✓$/).nth(1));await sleep(900)}
  await sleep(1500);
  const glide=async loc=>{await loc.evaluate(e=>e.scrollIntoView({behavior:'smooth',block:'start'}));await sleep(1300)};
  await step(5,'reading');await sleep(1200);await press(V(/📖/).first());await sleep(1500);
  await press(V(/^▼$/).nth(1));await sleep(1500);
  const notes=f.getByText(/^🌍/).last();await glide(notes);await press(notes);await sleep(700);
  await f.locator('input[type=text]:visible').first().pressSequentially('KMH 9-10',{delay:110});await sleep(2200);
  await step(6,'save');await sleep(600);await glide(f.getByText(/^💾/).last());await sleep(5000);
  await finish();await p.evaluate(t=>card(t),T('end'));begin('end');await sleep(4000);await finish();
  const end=Date.now()/1000;await cdp.send('Page.stopScreencast');await b.close();sv.kill();
  const list=frames.map(([file,t],i)=>`file '${file}'\nduration ${Math.max(.001,(frames[i+1]?.[1]??end)-t).toFixed(4)}`).join('\n')+`\nfile '${frames.at(-1)[0]}'\n`;
  fs.writeFileSync(path.join(tmp,'list.txt'),list);
  const vs=Object.values(voice).filter(v=>v.at),sound=vs.flatMap(v=>['-i',v.file]);
  if(vs.length)sound.push('-filter_complex',vs.map((v,i)=>`[${i+1}:a]loudnorm=I=-16,aresample=48000,asetpts=N/SR/TB,adelay=${Math.round((v.at-frames[0][1])*1000)}:all=1[a${i}]`).join(';')+';'+vs.map((_,i)=>`[a${i}]`).join('')+`amix=inputs=${vs.length}:normalize=0,asetpts=N/SR/TB,apad[a]`,'-map','0:v','-map','[a]','-c:a','aac','-b:a','160k','-shortest');
  execFileSync('ffmpeg',['-loglevel','error','-y','-f','concat','-safe','0','-i',path.join(tmp,'list.txt'),...sound,'-vf','fps=30,format=yuv420p','-c:v','libx264','-crf','18','-preset','slow','-movflags','+faststart',out],{stdio:'inherit'});
  fs.rmSync(tmp,{recursive:true});console.log(out,n,'frames');
})().catch(async e=>{console.log('Failed:',e.message.slice(0,600));await page?.screenshot({path:out+'.fail.png'}).catch(()=>{});sv.kill();process.exit(1)});
