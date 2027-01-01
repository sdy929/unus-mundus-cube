import {read} from './engine.mjs'
export const topics=['desert','cube','ladder','horse','storm','flowers']
const start=[
'Now, I want you to imagine a desert. Take your time. What do you see?',
'Now imagine a cube in your desert. How would you describe it?',
'Now picture a ladder in the same scene. What do you notice about it?',
'Imagine a horse in your desert. What is it doing?',
'Now imagine a storm. What’s happening in your desert?',
'Finally, picture flowers in your desert. What do you see?'
]
export const closing=topic=>'Is there anything else that you think is important to tell me about your '+topic+'?'
// Desert stays light (max 2 probes); Cube/Ladder/Horse/Storm/Flowers ask every missing diagnostic detail needed for book analysis.
const maxFollowUps=[2,6,3,3,3,4]
const probes=[
[
['ground',/sand|dune|rock|stone|ground|clay|dust|gravel|flat|mountain|hill|crack|canyon|salt|boulder|pebble|wash|bank|earth|dirt|soil/,'What’s the ground like?'],
['feel',/i feel|makes me|peace|relax|calm|safe|scared|afraid|lonel|anxi|unsett|wonder|content|serene|uneasy|comfort|happy|excited|free\b|curious|overwhelm|quiet|still|eerie|heavy|warmth/,'How does it feel to be there?'],
['view',/i am|i’m|i'm|standing|looking down|walking|sitting|above|below|overhead|from |surround|in the middle|around me|floating|aerial|bank|edge/,'Where are you in this landscape?'],
['time',/dawn|sunrise|sunset|dusk|night|day|noon|morning|evening|sun |sunny|sunlight|moon|twilight|golden hour|dark|light|stars/,'What’s the light like at this moment?'],
['air',/air|heat|hot|warm|cold|cool|dry|wind|breeze|sky|humid|chilly|quiet|silence|silent|still|freez|burn|scorch/,'What do you notice about the air around you?'],
['around',/nothing|empty|bare|barren|alone|plants?|cact|palm|tree|oasis|animal|bird|bush|building|road|tent|water|people|camel|grass|only|just /,'What else, if anything, is around you?'],
['extent',/endless|infinite|forever|horizon|limit|edge|bound|stretch|goes on|all i can see|as far|vast|enclos|surround|distance|miles|expanse/,'How far does the desert seem to go?'],
['motion',/still|nothing moves|mov|blow|wind|breeze|drift|swirl|walk|running|flow|shift|fly|motion|rippl|sway/,'What, if anything, is moving?']
],
[
['base',/float|hover|suspend|on (the |a |an )?(ground|sand|dune|hill|pedestal|column|point|corner|edge|bank|opposite bank|surface|floor|earth|rock)|buried|hollow|pyramid|hole|resting|sitting|sits|in the air|touching|level with/,'Where is the cube in relation to the ground?'],
['touch',/corner|single point|on a point|edge|flat|face down|bottom face|base|float|hover|suspend|pyramid|hole|hollow|in the air|buried/,'What part of it, if any, touches the surface beneath it?'],
['size',/size|large|huge|big|tiny|small|tall|feet|foot|meter|metre|inch|hand|high|gigantic|massive|palm|shed|house|building|car|room|box|mountain|enormous|little/,'How big would it be if you stood beside it?'],
['material',/glass|wood|metal|steel|stone|rock|crystal|water|ice|light|made of|plastic|marble|concrete|sandstone|gold|silver|iron|mirror|brick|clay|obsidian|bronze|copper/,'What does it seem to be made of?'],
['opacity',/transparent|translucent|opaque|solid|clear|see.?through|see into|see inside|frosted|cloudy|milky|mirrored|reflective|can't see through|cannot see through|not see through/,'Can you see through the cube, or is it translucent or opaque?'],
['distance',/far|near|close|distance|away|reach|beside|next to me|in front of me|horizon|across|opposite|here|right here|steps|paces|yards/,'How far is it from you?']
],
[
['ladder',/cube|box|near|beside|far|away|against|lying|laid|inside|next to|leans|leaning|ground|flat|standing|propped|resting|tree/,'Where is it in relation to your cube?'],
['material',/wood|wooden|metal|rope|steel|alumin|iron|bamboo|plastic|brass|copper|gold|stone|glass|made of/,'What is the ladder made of?'],
['rungs',/\brungs?\b|\bsteps?\b|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|dozen|fifteen|twenty|thirty|fifty|hundred|\d+)\s+(?:rungs?|steps?)\b|a few rungs|many rungs|lots of rungs|endless rungs/,'About how many rungs does the ladder have?']
],
[
['look',/\b(?:white|black|brown|chestnut|bay|grey|gray|palomino|dappled|spotted|pinto|roan|golden|red|tan|cream|dark|light)\b|\b(?:stallion|mare|mustang|arabian|thoroughbred|clydesdale|pony|foal|colt|workhorse|draft|wild horse|racehorse|quarter horse|appaloosa|friesian|paint)\b/,'What kind of horse is it, and what color?'],
['trappings',/saddle|bridle|reins|halter|harness|blanket|stirrup|bit\b|rope|tied|tether|lead|gear|trappings|bareback|naked|nothing on|no saddle|without a saddle|unsaddled|unbridled|wild and free/,'Does the horse have any trappings or gear on it, or is it bare?'],
['where',/(?:cube|box|ladder|near me|beside me|next to me|at my shoulder|close to me|in front of me|behind me|far from me|far away|distance|horizon|beside it|next to it|under it|around it)/,'Where is the horse in relation to the cube, and to you?']
],
[
['storm',/near|far|approach|coming|closer|horizon|overhead|above|distance|away|passing|here|moving|inside|around|upstream|distant|rolling/,'Where is the storm in relation to you?'],
['mood',/feel|welcome|scared|fright|afraid|anxi|threat|excited|calm|happy|love|indifferent|unbothered|refresh|relief|relieved|peace|uneasy|dread|ominous|worried/,'How do you feel about the storm?'],
['affect',/affect|cube|box|ladder|horse|sand|dune|ground|blow|knock|move|shift|wet|soak|wash|shelter|nothing|unaffected|unchanged|leaves? (?:it|them) alone|doesn't touch/,'Is the storm affecting anything else in your desert?']
],
[
['kind',/\b(?:rose|roses|sunflower|daisy|daisies|lily|lilies|tulip|wildflower|cactus|poppy|poppies|orchid|lavender|violet|marigold|lotus|dandelion|iris|peony|hibiscus|bluebonnet|buttercup|jasmine)\b|\b(?:red|yellow|blue|purple|pink|white|orange|violet|gold|golden|crimson|magenta|colorful|multicolor)\b/,'What kind of flowers are they, and what color?'],
['count',/\b(?:one|single|a single|two|three|four|five|six|seven|eight|nine|ten|dozen|few|couple|handful|cluster|patch|bunch|field|garden|hundreds|thousands|millions|many|lots|everywhere|carpet|endless|\d+)\b/,'About how many flowers do you see?'],
['flowers',/cube|box|horse|ladder|garden|field|everywhere|scattered|around|beside|near|far|dune|sand|ground|inside|under|bank|wash|crack|edge|patch|cluster/,'Where are the flowers growing?'],
['effect',/bloom|bend|sway|damage|unaffected|unchanged|wilt|thriv|destroy|wash|storm|weather|rain|water|wind|open up|sprout|survive|flatten/,'What happens to them in the weather you described?']
]
]
const norm=t=>String(t||'').toLowerCase().replaceAll('’',"'").replaceAll('“','"').replaceAll('”','"').trim()
const empty=t=>/^(no[, ]+(?:that's (?:it|all)|nothing(?: else)?|thanks?|thank you)|no|nope|none|nah|no thanks?|no thank you|skip section|nothing(?: else| more)?|not really|not at all|not right now|not that i can think of|i don't think so|don't think so|i don't believe so|(?:i )?can't think of anything(?: else)?|that's (?:all|it)|that is (?:all|it)|all (?:good|set|done)|i'm (?:good|done|finished)|skip|pass|move on)[.!?, ]*$/i.test(norm(t))
const uncertain=t=>/^(?:(?:i )?(?:don't|do not) know|(?:i'm |i am )?not sure|no idea|can't say|(?:i )?can't tell|(?:i )?can't picture (?:it|one|any|them)|nothing comes to mind|hard to say|(?:i )?(?:don't|do not) see anything)[.!?, ]*$/i.test(norm(t))
const topicForms=['deserts?','cubes?','ladders?','horses?','storms?','flowers?']
function absent(t,n){
 const v=norm(t), f=topicForms[n]
 return new RegExp("(?:\\b(?:no|without|zero|never a|(?:don't|do not|can't|cannot) see (?:a |any )?|isn't (?:a |any )?|is not (?:a |any )?|aren't (?:any )?|are not (?:any )?|there(?:'s| is| are) no)\\s+"+f+"\\b|\\b"+f+"\\s+(?:is|are)\\s+(?:gone|absent|missing|nowhere)\\b|\\bno\\s+"+f+"\\s+(?:at all|here|in sight|appears?)\\b)").test(v)
}
const NEG=/\b(?:not|never|no|isn't|is not|aren't|are not|doesn't|does not|don't|do not|can't|cannot|won't|without|hardly|barely)\b/
function clauses(t){
 return norm(t).split(/[.!?;,\n]+|\b(?:but|though|although|however|yet)\b/).map(s=>s.trim()).filter(Boolean)
}
function hasPositive(t,re){
 return clauses(t).some(c=>{
  const m=c.match(re)
  if(!m)return false
  return !NEG.test(c.slice(0,m.index))
 })
}
function matchPositive(t,list){
 const hits=list.flatMap((r,i)=>r&&hasPositive(t,r)?[i]:[])
 return hits.length===1?hits[0]:undefined
}
const DISTRESS=/\b(?:dying|dead|corpses?|rot(?:ting|ten)?|bleed(?:ing)?|blood|wound(?:ed)?|injur(?:ed|y)|in pain|suffer(?:ing)?|starv(?:ing|ed)|trapped|suffocat(?:e|ing)?|drown(?:ing)?|kill(?:ed|ing)?|decay(?:ing|ed)?|wilted and dead|lifeless)\b/
export function answers(log,n){
 return log.filter(r=>r.n===n&&!empty(r.a)&&!uncertain(r.a)).map(r=>r.a.trim()).filter(Boolean).join(' ')
}
export function turn(log){
 const n=log.filter(r=>r.k==='close').length
 if(n>=topics.length)return null
 const prior=log.filter(r=>r.n===n)
 if(!prior.length)return {n,k:'open',q:start[n]}
 const openReply=prior.find(r=>r.k==='open')?.a||''
 const t=norm(answers(log,n))
 const followUpsAsked=prior.filter(r=>r.k!=='open'&&r.k!=='close').length
 const skipped=prior.some(r=>/^skip section[.!]?$/i.test(norm(r.a)))
 const floatingOrShaped=n===1&&(hasPositive(t,/float|hover|suspend|in the air|pyramid|hollow|hole in|pit in/))
 if(!skipped&&!absent(t,n)&&!empty(openReply)&&!uncertain(openReply)&&followUpsAsked<maxFollowUps[n]){
  for(const [k,re,q] of probes[n]){
   if(prior.some(r=>r.k===k)||re.test(t))continue
   if(k==='touch'&&floatingOrShaped)continue
   if(k==='effect'&&(absent(answers(log,4),4)||!answers(log,4)))continue
   return {n,k,q}
  }
 }
 return {n,k:'close',q:closing(topics[n])}
}
export function clarify(a,current){
 const v=norm(a)
 if(/^(?:wait|hold on|hang on|hang on a sec(?:ond)?|hold on a sec(?:ond)?|one sec(?:ond)?|just a sec(?:ond)?|give me a (?:sec(?:ond)?|moment)|one moment|hold up|let me think)[.!?, ]*$/.test(v))return 'Take your time.'
 if(/^(?:repeat|say (?:it|that) again|repeat the question|can you repeat(?: that)?|what was the question)[.?! ]*$/.test(v))return 'Of course.'
 if(/^(?:what does .*mean|what does .*represent|what .*symboli[zs]|what(?:'s| is) the meaning)/.test(v))return 'We can explore the meaning after the scene is complete. For now, go with your own impression.'
 if(/^(?:what if|can i|could i|is it ok(?:ay)?|does it (?:have to|matter)|can (?:it|there|the)|should i|do i (?:have|need)|is there a right|am i supposed to|would it matter)/.test(v)&&(/\?$/.test(v)||v.split(/\s+/).length<18))return 'You can describe it exactly as it appears to you, even if it seems impossible. It’s fine if nothing comes to mind.'
 if(/^(?:help|clarify|i don't understand|what do you mean|how do i answer|please clarify)/.test(v))return current&&current.k==='close'?'This is a chance to add anything we missed. If you’re finished, just say no.':'Use your own words. A small detail is enough, and you can say “skip” if you’re unsure.'
 return ''
}
export function interpret(log,excluded=[]){
 const rawText=topics.map((_,n)=>answers(log,n))
 const text=rawText.map(norm)
 const [desert,b,l,h,w,f]=text
 const s={}
 const detail=(n,k)=>{
  const raw=log.find(r=>r.n===n&&r.k===k)?.a||''
  return empty(raw)||uncertain(raw)?'':norm(raw)
 }
 // Cube base (floating takes precedence over orientation like "corner pointing down")
 if(hasPositive(b,/float|hover|suspended|in the air|midair|mid-air/))s.base=3
 else if(hasPositive(b,/hollow in|hole in|pit in|cavity/))s.base=4
 else if(hasPositive(b,/\bpyramid\b/))s.base=5
 else if(hasPositive(b,/pedestal|column|pillar/))s.base=2
 else if(hasPositive(b,/on (?:top of )?(?:a |the )?(?:hill|dune|cliff|rise|ridge)/))s.base=1
 else if(hasPositive(b,/sand|ground|flat on|sitting (?:in|on)|resting on|sits on|on the (?:opposite )?bank|on (?:its |one |a )?(?:corner|point|edge)|level with|earth|floor/))s.base=0

 // Cube contact point (only meaningful when supported on a surface: base 0, 1, 2)
 if([0,1,2].includes(s.base)){
  s.touch=matchPositive(detail(1,'touch')||b,[/flat|whole face|base down|face down|bottom face|squarely/,/\bedge\b/,/corner|on (?:a |one |its )?point|single point|balanced on a point/])
 }

 // Cube size (aligned with discovery vocabulary)
 s.size=matchPositive(detail(1,'size')||b,[
  /palm|hand.?sized|hold it|tiny|fits in my hand|\bsmall\b|\blittle\b|shoebox/,
  /my height|my size|as tall as (?:me|i am)|same height|human.?sized|person.?sized|medium|waist.?high|shoulder.?high/,
  /towers|huge|massive|gigantic|giant|enormous|large|\bbig\b|taller than me|building.?sized|\bshed\b|\bhouse\b|\bmountain\b/
 ])

 // Cube distance (aligned with discovery vocabulary)
 s.distance=matchPositive(detail(1,'distance')||b,[
  /within reach|next to me|beside me|touch it|arm.?s length|near me|nearby|close to me|right here|right in front of me|in front of me|\bclose\b/,
  /short walk|few steps|few paces|yards away|feet away|across the|opposite bank/,
  /far away|far off|in the distance|horizon|\bdistant\b|miles away/
 ])

 // Cube material (separate clear glass from frosted/opaque glass, honoring explicit opacity answer too)
 const matSrc=[detail(1,'material'),detail(1,'opacity'),b].filter(Boolean).join(' ')
 const opaqueGlass=/frosted|opaque|translucent|milky|cloudy|tinted|smoked|foggy|mirrored|stained|blurry|murky|\bsolid\b/.test(matSrc)||/(?:can't|cannot|not|hardly|barely|impossible to)\s+(?:see through|transparent|clear)/.test(matSrc)
 if(hasPositive(matSrc,/\bglass\b/)){
  s.material=opaqueGlass?7:0
 }else{
  s.material=matchPositive(detail(1,'material')||b,[null,/stone|marble|granite|sandstone|concrete|rock|obsidian/,/\bice\b/,/metal|steel|iron|silver|alumin|gold|bronze|copper/,/\bwood\b|wooden/,/\bwater\b/,/made of (?:light|air)/])
 }

 // Ladder (require explicit connection to cube/box; do not connect when leaning against another object or far away)
 if(absent(l,2))s.ladder=5
 else{
  const otherAnchor=/(?:lean(?:s|ing)?|propped|resting|placed)\s+(?:up\s+)?against\s+(?:a |the |some )?(?!cube\b|box\b)[a-z]+/.test(l)
  const farFromCube=/\b(?:far away|away from (?:the |my )?(?:cube|box)|far from (?:the |my )?(?:cube|box)|in the distance)\b/.test(l)
  const connectsCube=!otherAnchor&&!farFromCube&&hasPositive(l,/(?:lean(?:s|ing)?|rest(?:s|ing)?|propped|up against|against|reaches?|reaching|connect(?:s|ing)?|leads?|leading|touch(?:es|ing)?|from (?:the )?ground to)\s+(?:(?:the|my|this|on|onto|to|up to)\s+){0,3}(?:cube|box)\b|\b(?:cube|box)\s+to\s+(?:the\s+)?ground\b/)
  const liesFlat=hasPositive(l,/lying|lies flat|laid flat|flat on|on its side/)
  if(connectsCube&&!liesFlat)s.ladder=0
  else if(liesFlat)s.ladder=2
  else if(farFromCube)s.ladder=3
  else s.ladder=matchPositive(l,[null,/stands? (?:alone|near|nearby)|freestanding|on its own/,null,null,/inside (?:the |my )?(?:cube|box)/])
 }

 // Horse
 if(absent(h,3))s.horse=6
 else if(hasPositive(h,/shelter[^.!?;,]{0,24}(?:cube|box)|cover[^.!?;,]{0,24}(?:cube|box)|shelter(?:s|ing)? beside it/))s.horse=2
 else if(hasPositive(h,/tied[^.!?;,]{0,24}(?:cube|box)|tethered[^.!?;,]{0,24}(?:cube|box)/))s.horse=1
 else s.horse=matchPositive(h,[/(?:near|next to|beside|by)\s+(?:the |my )?(?:cube|box)/,null,null,/(?:near|next to|beside|by)\s+(?:the |my )?ladder/,/graz/,/(?:moving|running|walking|galloping) away/])

 // Storm & mood
 s.storm=absent(w,4)?5:matchPositive(w,[/passing|moving away|receding/,/approach|closer|coming toward|coming in|rolling in/,/overhead|directly above|right above/,/horizon|distant|in the distance|upstream/,/inside (?:the |my )?(?:cube|box)/])??(w?6:undefined)
 s.mood=matchPositive(detail(4,'mood')||w,[
  /welcome|relief|relieved|refresh|cleans|love it|happy|peace|calm|glad/,
  /threat|afraid|scared|terrified|anxious|fright|worried|uneasy|dread|ominous|nervous/,
  /exciting|excited|exhilarat|thrill|energ/,
  /indifferent|unbothered|don't mind|doesn't bother|unremarkable/
 ])

 // Flowers & weather effect
 s.flowers=absent(f,5)?6:matchPositive(f,[/(?:base of|around|beside|near|under|by)\s+(?:the |my )?(?:cube|box)/,/inside (?:the |my )?(?:cube|box)/,/(?:by|near|beside|around|along)\s+(?:the |my )?ladder/,/(?:by|near|beside|around)\s+(?:the |my )?horse/,/\bgarden\b/,/scattered|everywhere|across|along the (?:bank|wash|sand)/])??(f?7:undefined)
 s.effect=matchPositive(detail(5,'effect')||f,[
  /bloom|flourish|thriv|open up|opened|opening|sprout|come alive|brighten|grow/,
  /bend|sway|lean with|hold on|stay rooted/,
  /damage|wilt|destroy|crush|wash(?:ed|es)? away|flatten|tear|rip|kill/,
  /unaffected|unchanged|nothing (?:changes|happens)|stay(?:s|ed)? the same|stays? put/
 ])
 if(!w||s.storm===5||s.flowers===6||(!detail(5,'effect')&&!/rain|storm|weather|wind|water/.test(f)))delete s.effect
 if(s.storm===undefined||s.flowers===undefined)delete s.effect

 const distress={
  cube:DISTRESS.test(b),
  ladder:DISTRESS.test(l),
  horse:DISTRESS.test(h),
  storm:DISTRESS.test(w),
  flowers:DISTRESS.test(f)
 }
 const quotes={
  desert:rawText[0],cube:rawText[1],ladder:rawText[2],horse:rawText[3],storm:rawText[4],flowers:rawText[5]
 }
 const r=read(s,excluded,{distress,quotes})

 // Guarantee a grounded closing reflection if no cards matched or all cards were set aside.
 if(!r.selected.length){
  const named=topics.map((topic,i)=>[topic,rawText[i]]).filter(([,v])=>v)
  const focus=named.filter(([t])=>t!=='desert').slice(0,2)
  const usedQuotes=focus.length?focus:named.slice(0,1)
  const copy=usedQuotes.length>=2
   ?`Your scene brought together ${usedQuotes[0][0]} and ${usedQuotes[1][0]} in a way that resists simple labels. Sometimes the clearest meaning comes straight from your own associations.`
   :usedQuotes.length===1
    ?`You kept the scene spare and unforced. Even a few quiet details can hold a real impression.`
    :`You left much of the desert open and unhurried. There is no requirement to fill a scene for it to say something to you.`
  r.selected.push({
   id:'grounded_fallback',
   pages:'Your own scene',
   title:'What stayed with you',
   copy,
   question:'Looking across the whole scene you pictured, which single detail stayed with you the most — and what does it remind you of?',
   portrait:'',
   evidence:[],
   quotes:usedQuotes,
   fallback:true
  })
 }

 return {...r,desert:rawText[0],sceneText:rawText}
}
