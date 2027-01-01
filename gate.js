const el=id=>document.getElementById(id),tau=2*Math.PI
let seed=5621
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const canvas=el('cosmos'),ctx=canvas.getContext('2d')
function sky(){
 seed=5621
 const scale=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight
 canvas.width=W*scale;canvas.height=H*scale;ctx.scale(scale,scale)
 function haze(x,y,r,c){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 haze(W*.5,H*.32,W*.68,'#252130');haze(0,H*.62,W*.52,'#38223588');haze(W,H*.38,W*.54,'#263044aa')
 function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
 for(let i=0;i<W*H/365;i++){
 const x=random()*W,y=random()*H,r=.2+Math.pow(random(),9)*1.16
 ctx.globalAlpha=.12+random()*.72;dot(x,y,r,i%4?'#ffdc9c':'#f3edff')
 if(r>1.27){haze(x,y,10,'#ffb45475');ctx.fillRect(x-.25,y-4,.5,8);ctx.fillRect(x-3,y-.25,6,.5)}
 }
 for(let side of [-1,1]){
 for(let i=0;i<W*H*.048;i++){
 const u=random(),x=(side===1?1-u:u)*W
 if(u>.46)continue
 const t=(random()+random()+random()-1.5),y=H*(.49+side*(.21-.73*u+.08*Math.sin(13*u))+t*(.1+.25*u)+.018*Math.sin(u*31+t*6))
 ctx.globalAlpha=(1-u/.46)*random()*.51
 dot(x,y,.16+random()**4*.84,'#e3b375')
 }
 }
 ctx.globalAlpha=1
}
sky();let delay;window.addEventListener('resize',()=>{clearTimeout(delay);delay=setTimeout(sky,180)})
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
el('orbit').innerHTML=seq(120,i=>'<path transform="rotate('+i*3+')" stroke-opacity="'+(i%5?.5:1)+'" d="M0 171V'+(i%5?175:183)+'"/>')+seq(8,i=>'<use href="#spark" transform="rotate('+i*45+') translate(0 163) scale(.58)"/>')
el('rings').innerHTML=seq(24,i=>'<ellipse rx="78" ry="156" transform="rotate('+i*7.5+')" stroke-opacity=".41" stroke-width=".72"/>')
el('traces').innerHTML=seq(14,i=>'<ellipse rx="'+(10+i*5.5)+'" ry="'+(145-i*.6)+'" stroke-opacity=".38"/>')
el('about').onclick=()=>el('details').showModal()
el('close').onclick=()=>el('details').close()
let audio,gain,ambientOn=false
window.__cubeSuspendAmbient=()=>{if(audio&&audio.state==='running')audio.suspend().catch(()=>{})}
window.__cubeResumeAmbient=()=>{if(audio&&ambientOn&&audio.state==='suspended')audio.resume().catch(()=>{})}
el('sound').onclick=async()=>{
 if(!audio){
 audio=new AudioContext();gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination)
 for(const hz of [110,164.81,220.2,329.62]){
 const o=audio.createOscillator(),v=audio.createGain();o.frequency.value=hz;v.gain.value=10/hz;o.connect(v);v.connect(gain);o.start()
 }
 }
 await audio.resume()
 const on=ambientOn=el('sound').getAttribute('aria-pressed')!=='true'
 gain.gain.setTargetAtTime(on?.55:0,audio.currentTime,.25)
 el('sound').setAttribute('aria-pressed',String(on));el('sound').querySelector('span').textContent=on?'Sound on':'Sound off'
}
el('begin').onclick=()=>{
 el('begin').disabled=true;el('gate').classList.add('cross')
 setTimeout(()=>{el('gate').hidden=true;el('intro').hidden=false;document.body.classList.add('inside');window.scrollTo(0,0);el('introTitle').focus({preventScroll:true})},matchMedia('(prefers-reduced-motion: reduce)').matches?0:1460)
}
