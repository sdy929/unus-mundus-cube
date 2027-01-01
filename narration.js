// Stable cue manifest + shared Web Audio API playback for Unus Mundus · The Cube (v10)
// Using a single shared AudioContext keeps iOS Safari PlayAndRecord audio sessions rock-solid across turns.
export const cues={
 welcome:{legacy:0,text:'Welcome to Unus Mundus. Before we begin, take a moment to settle in.',screen:'Welcome. Take a moment to settle in.'},
 settle:{legacy:1,text:'Find a comfortable position. Allow your shoulders to soften. And when you’re ready, gently close your eyes.',screen:'Let your shoulders soften. If you like, gently close your eyes.'},
 prepare:{legacy:2,text:'There is nowhere else you need to be right now. For the next few moments, I invite you to leave the outside world behind. Let’s begin by taking five deep breaths together.',screen:'We’ll take five deep breaths together. Follow along at a pace that feels comfortable.'},
 in:{legacy:3,text:'Breathe in, slowly.'},
 out:{legacy:4,text:'And gently, breathe out.'},
 voice_intro:{legacy:14,text:'After each question, just speak when you’re ready. A few seconds of quiet will tell me you’re finished.'},
 take_time:{legacy:15,text:'Take your time.'},
 complete:{legacy:16,text:'Thank you. Your reflection is ready. You can open your eyes when you’re ready.'},
 desert:{legacy:17,text:'Now, I want you to imagine a desert. Take your time. What do you see?'},
 cube:{legacy:18,text:'Now imagine a cube in your desert. How would you describe it?'},
 ladder:{legacy:19,text:'Now picture a ladder in the same scene. What do you notice about it?'},
 horse:{legacy:20,text:'Imagine a horse in your desert. What is it doing?'},
 storm:{legacy:21,text:'Now imagine a storm. What’s happening in your desert?'},
 flowers:{legacy:22,text:'Finally, picture flowers in your desert. What do you see?'},
 desert_ground:{legacy:23,text:'What’s the ground like?'},
 desert_air:{legacy:24,text:'What do you notice about the air around you?'},
 desert_time:{legacy:25,text:'What’s the light like at this moment?'},
 desert_around:{legacy:26,text:'What else, if anything, is around you?'},
 desert_view:{legacy:27,text:'Where are you in this landscape?'},
 desert_extent:{legacy:28,text:'How far does the desert seem to go?'},
 desert_motion:{legacy:29,text:'What, if anything, is moving?'},
 desert_feel:{legacy:30,text:'How does it feel to be there?'},
 cube_base:{legacy:31,text:'Where is the cube in relation to the ground?'},
 cube_touch:{legacy:32,text:'What part of it, if any, touches the surface beneath it?'},
 cube_size:{legacy:33,text:'How big would it be if you stood beside it?'},
 cube_distance:{legacy:34,text:'How far is it from you?'},
 cube_material:{legacy:35,text:'What does it seem to be made of?'},
 ladder_pos:{legacy:36,text:'Where is it in relation to your cube?'},
 ladder_build:{legacy:37,text:'How would you describe the ladder itself?'},
 horse_pos:{legacy:38,text:'Where is the horse in the scene?'},
 horse_nature:{legacy:39,text:'What do you sense about the horse?'},
 storm_pos:{legacy:40,text:'Where is the storm in relation to you?'},
 storm_mood:{legacy:41,text:'How do you feel about the storm?'},
 flowers_pos:{legacy:42,text:'Where are the flowers growing?'},
 flowers_effect:{legacy:43,text:'What happens to them in the weather you described?'},
 desert_close:{legacy:44,text:'Is there anything else that you think is important to tell me about your desert?'},
 cube_close:{legacy:45,text:'Is there anything else that you think is important to tell me about your cube?'},
 ladder_close:{legacy:46,text:'Is there anything else that you think is important to tell me about your ladder?'},
 horse_close:{legacy:47,text:'Is there anything else that you think is important to tell me about your horse?'},
 storm_close:{legacy:48,text:'Is there anything else that you think is important to tell me about your storm?'},
 flowers_close:{legacy:49,text:'Is there anything else that you think is important to tell me about your flowers?'},
 repeat_ack:{legacy:50,text:'Of course.'},
 meaning_later:{legacy:51,text:'We can explore the meaning after the scene is complete. For now, go with your own impression.'},
 allow_any:{legacy:52,text:'You can describe it exactly as it appears to you, even if it seems impossible. It’s fine if nothing comes to mind.'},
 help_open:{legacy:53,text:'Use your own words. A small detail is enough, and you can say “skip” if you’re unsure.'},
 help_close:{legacy:54,text:'This is a chance to add anything we missed. If you’re finished, just say no.'},
 voice_paused:{legacy:null,text:'I’ve paused listening. Open your eyes whenever you’re ready to resume or type.'},
 mic_error:{legacy:null,text:'I lost access to your microphone. Your words are saved. Open your eyes when you’re ready to continue.'},
 cube_opacity:{legacy:null,text:'Can you see through the cube, or is it translucent or opaque?'},
 ladder_material:{legacy:null,text:'What is the ladder made of?'},
 ladder_rungs:{legacy:null,text:'About how many rungs does the ladder have?'},
 horse_look:{legacy:null,text:'What kind of horse is it, and what color?'},
 horse_trappings:{legacy:null,text:'Does the horse have any trappings or gear on it, or is it bare?'},
 horse_where:{legacy:null,text:'Where is the horse in relation to the cube, and to you?'},
 storm_affect:{legacy:null,text:'Is the storm affecting anything else in your desert?'},
 flowers_kind:{legacy:null,text:'What kind of flowers are they, and what color?'},
 flowers_count:{legacy:null,text:'About how many flowers do you see?'},
 // Phase 3 optional exploration cues (commission via scripts/generate-keeper-audio.mjs when ready)
 explore_invite:{legacy:null,optional:true,text:'If you’d like, we can take two or three quiet turns to explore a single detail together. Or you can pause here with your reflection.'},
 explore_free_assoc:{legacy:null,optional:true,text:'Stay with that one image for a moment. Without filtering, what comes to mind?'},
 explore_kinesthetic:{legacy:null,optional:true,text:'Imagine for a moment that you are your cube. How does it feel from the inside?'},
 explore_pun:{legacy:null,optional:true,text:'Sometimes a single word carries a quiet double echo. Does that word remind you of anything in your life, or is it simply what you saw?'},
 explore_let_go:{legacy:null,optional:true,text:'I’ll let that idea go. Your own meaning comes first.'},
 explore_closing:{legacy:null,optional:true,text:'Thank you for exploring your scene. Your closing reflection is ready.'}
}

export const lines=[
 cues.welcome.screen,cues.settle.screen,cues.prepare.screen,
 'Breathe in, slowly.','And gently, breathe out.','Breathe in.','Let it go.','Another breath in.','Slowly out.','Breathe in, gently.','And breathe out.','One last breath in.','And let it go.',
 'Let your breathing return to its natural rhythm.',
 cues.voice_intro.text,cues.take_time.text,cues.complete.text,
 cues.desert.text,cues.cube.text,cues.ladder.text,cues.horse.text,cues.storm.text,cues.flowers.text,
 cues.desert_ground.text,cues.desert_air.text,cues.desert_time.text,cues.desert_around.text,cues.desert_view.text,cues.desert_extent.text,cues.desert_motion.text,cues.desert_feel.text,
 cues.cube_base.text,cues.cube_touch.text,cues.cube_size.text,cues.cube_distance.text,cues.cube_material.text,
 cues.ladder_pos.text,cues.ladder_build.text,cues.horse_pos.text,cues.horse_nature.text,cues.storm_pos.text,cues.storm_mood.text,cues.flowers_pos.text,cues.flowers_effect.text,
 cues.desert_close.text,cues.cube_close.text,cues.ladder_close.text,cues.horse_close.text,cues.storm_close.text,cues.flowers_close.text,
 cues.repeat_ack.text,cues.meaning_later.text,cues.allow_any.text,cues.help_open.text,cues.help_close.text
]

const normKey=s=>String(s||'').toLowerCase().replaceAll('’',"'").replaceAll('“','"').replaceAll('”','"').replace(/\s+/g,' ').trim()
const textToCue=new Map()
for(const [id,entry] of Object.entries(cues)){
 textToCue.set(normKey(entry.text),id)
 if(entry.screen)textToCue.set(normKey(entry.screen),id)
}
export function resolveCue(part){
 if(!part)return null
 if(cues[part])return part
 return textToCue.get(normKey(part))||null
}

let audioCtx=null,outGain=null,activeSource=null,epoch=0,delay=null
const bufferCache=new Map()
const fallbackVoice=typeof Audio!=='undefined'?new Audio():null
if(fallbackVoice){fallbackVoice.preload='auto';fallbackVoice.volume=.87}

export function getAudioContext(){
 if(!audioCtx&&typeof window!=='undefined'){
  const AC=window.AudioContext||window.webkitAudioContext
  if(AC){
   audioCtx=new AC()
   outGain=audioCtx.createGain()
   outGain.gain.value=0.92
   outGain.connect(audioCtx.destination)
  }
 }
 return audioCtx
}

// Call synchronously inside a user tap to unlock Web Audio playback for the entire session on iOS Safari.
export function primeAudio(){
 try{
  const ctx=getAudioContext()
  if(ctx){
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   const b=ctx.createBuffer(1,1,22050)
   const s=ctx.createBufferSource()
   s.buffer=b;s.connect(ctx.destination);s.start(0)
  }
 }catch{}
}

export function preloadCue(part){
 const id=resolveCue(part)
 if(!id||bufferCache.has(id))return
 loadBuffer(id).catch(()=>{})
}

async function loadBuffer(id){
 if(bufferCache.has(id))return bufferCache.get(id)
 const ctx=getAudioContext()
 if(!ctx)throw new Error('No AudioContext')
 const url='keeper/'+id+'.mp3'
 const res=await fetch(url)
 if(!res.ok)throw new Error('HTTP '+res.status)
 const arr=await res.arrayBuffer()
 // Compatibility with older Safari callback form of decodeAudioData
 const decoded=await new Promise((resolve,reject)=>{
  const p=ctx.decodeAudioData(arr.slice(0),resolve,reject)
  if(p&&typeof p.then==='function')p.then(resolve,reject)
 })
 bufferCache.set(id,decoded)
 return decoded
}

export function silence(){
 epoch++
 clearTimeout(delay)
 if(activeSource){
  try{activeSource.onended=null;activeSource.stop(0);activeSource.disconnect()}catch{}
  activeSource=null
 }
 if(fallbackVoice){
  fallbackVoice.onended=fallbackVoice.onerror=null
  try{fallbackVoice.pause()}catch{}
 }
}

export function narrate(parts,done=()=>{},fail=()=>{}){
 silence()
 const key=epoch
 const list=(Array.isArray(parts)?parts:[parts]).filter(Boolean)
 const ctx=getAudioContext()

 async function play(i){
  if(key!==epoch)return
  if(i>=list.length){done();return}
  const id=resolveCue(list[i])
  if(!id){fail();return}

  if(ctx){
   try{
    if(ctx.state==='suspended')await ctx.resume()
    const buf=await loadBuffer(id)
    if(key!==epoch)return
    const src=ctx.createBufferSource()
    src.buffer=buf
    src.connect(outGain)
    activeSource=src
    src.onended=()=>{
     if(activeSource===src)activeSource=null
     if(key!==epoch)return
     delay=setTimeout(()=>play(i+1),i===list.length-1?220:850)
    }
    src.start(0)
    return
   }catch{
    if(cues[id]?.optional){delay=setTimeout(()=>play(i+1),120);return}
   }
  }

  // Fallback to HTMLAudioElement if Web Audio unavailable
  if(!fallbackVoice){if(cues[id]?.optional){play(i+1);return}fail();return}
  const onFail=()=>{
   if(key!==epoch)return
   if(cues[id]?.optional){delay=setTimeout(()=>play(i+1),120);return}
   silence();fail()
  }
  fallbackVoice.onended=()=>{
   if(key!==epoch)return
   delay=setTimeout(()=>play(i+1),i===list.length-1?220:850)
  }
  fallbackVoice.onerror=onFail
  fallbackVoice.src='keeper/'+id+'.mp3'
  fallbackVoice.play().catch(onFail)
 }
 play(0)
}

export function settle(spoken,begin){
 const get=id=>document.getElementById(id)
 const screen=get('settle'),orb=get('breathOrb'),cue=get('cue'),count=get('count')
 let step=0,clock,finished=false,paused=false
 screen.hidden=false
 window.scrollTo(0,0)
 cue.focus({preventScroll:true})
 const stepCues=['welcome','settle','prepare','in','out','in','out','in','out','in','out','in','out',null]
 if(spoken){preloadCue('settle');preloadCue('prepare');preloadCue('in');preloadCue('out')}
 function cancel(){clearTimeout(clock);silence()}
 function finish(){
  if(finished)return
  finished=true;cancel();screen.hidden=true;begin()
 }
 function show(){
  if(finished||paused)return
  if(step===14)return finish()
  const cycle=step>=3&&step<=12
  const inhale=step%2===1
  const duration=cycle?(inhale?4000:6000):[3100,4500,6100][step]||3400
  count.textContent=cycle?'Breath '+(Math.floor((step-3)/2)+1)+' of 5':step===13?'Five breaths complete':'Before we begin'
  cue.textContent=cycle?(inhale?'Breathe in':'Breathe out'):(spoken&&step<3?cues[stepCues[step]].text:lines[step])
  orb.style.transitionDuration=duration+'ms'
  orb.classList.toggle('full',cycle&&inhale)
  if(step===12){preloadCue('voice_intro');preloadCue('desert')}
  let elapsed=false,ended=!spoken
  function advance(){if(elapsed&&ended&&!finished&&!paused){step++;show()}}
  if(cycle||!spoken||step===13)clock=setTimeout(()=>{elapsed=true;advance()},duration)
  if(step===13)ended=true
  if(spoken&&step!==13){
   narrate([stepCues[step]],()=>{
    if(cycle){ended=true;advance()}
    else clock=setTimeout(()=>{ended=true;elapsed=true;advance()},800)
   },()=>{
    if(!cycle)elapsed=true;spoken=false
    get('settleNote').textContent='Audio unavailable. Follow the circle at your own pace.'
    ended=true;advance()
   })
  }
 }
 get('breathPause').onclick=()=>{
  paused=!paused
  get('breathPause').textContent=paused?'Resume':'Pause'
  if(paused){cancel();cue.textContent='Rest here. Breathe naturally.';orb.style.transitionDuration='0s';orb.classList.remove('full')}
  else show()
 }
 get('skipBreaths').onclick=finish
 show()
}
