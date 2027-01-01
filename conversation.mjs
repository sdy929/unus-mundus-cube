import {read} from './engine.mjs'
import {checkImageryDistress} from './safety.mjs'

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
['ground','desert_ground',/sand|dune|rock|stone|ground|clay|dust|gravel|flat|mountain|hill|crack|canyon|salt|boulder|pebble|wash|bank|earth|dirt|soil/,'What’s the ground like?'],
['feel','desert_feel',/i feel|makes me|peace|relax|calm|safe|scared|afraid|lonel|anxi|unsett|wonder|content|serene|uneasy|comfort|happy|excited|free\b|curious|overwhelm|quiet|still|eerie|heavy|warmth/,'How does it feel to be there?'],
['view','desert_view',/i am|i’m|i'm|standing|looking down|walking|sitting|above|below|overhead|from |surround|in the middle|around me|floating|aerial|bank|edge/,'Where are you in this landscape?'],
['time','desert_time',/dawn|sunrise|sunset|dusk|night|day|noon|morning|evening|sun |sunny|sunlight|moon|twilight|golden hour|dark|light|stars/,'What’s the light like at this moment?'],
['air','desert_air',/air|heat|hot|warm|cold|cool|dry|wind|breeze|sky|humid|chilly|quiet|silence|silent|still|freez|burn|scorch/,'What do you notice about the air around you?'],
['around','desert_around',/nothing|empty|bare|barren|alone|plants?|cact|palm|tree|oasis|animal|bird|bush|building|road|tent|water|people|camel|grass|only|just /,'What else, if anything, is around you?'],
['extent','desert_extent',/endless|infinite|forever|horizon|limit|edge|bound|stretch|goes on|all i can see|as far|vast|enclos|surround|distance|miles|expanse/,'How far does the desert seem to go?'],
['motion','desert_motion',/still|nothing moves|mov|blow|wind|breeze|drift|swirl|walk|running|flow|shift|fly|motion|rippl|sway/,'What, if anything, is moving?']
],
[
['base','cube_base',/float|hover|suspend|on (the |a |an )?(ground|sand|dune|hill|pedestal|column|point|corner|edge|bank|opposite bank|surface|floor|earth|rock)|buried|hollow|pyramid|hole|pool|sunk|resting|sitting|sits|in the air|touching|level with/,'Where is the cube in relation to the ground?'],
['touch','cube_touch',/corner|single point|on a point|edge|flat|face down|bottom face|base|float|hover|suspend|pyramid|hole|hollow|pool|sunk|in the air|buried/,'What part of it, if any, touches the surface beneath it?'],
['size','cube_size',/size|large|huge|big|tiny|small|tall|feet|foot|meter|metre|inch|hand|high|gigantic|massive|palm|shed|house|building|car|room|box|mountain|enormous|little|miles?/,'How big would it be if you stood beside it?'],
['material','cube_material',/glass|wood|metal|steel|stone|rock|crystal|diamond|water|ice|light|made of|plastic|marble|concrete|sandstone|granite|gold|silver|iron|mirror|brick|clay|obsidian|bronze|copper|titanium|aluminum/,'What does it seem to be made of?'],
['opacity','cube_opacity',/transparent|translucent|opaque|clear|see.?through|see into|see inside|frosted|cloudy|milky|mirrored|reflective|can't see through|cannot see through|not see through/,'Can you see through the cube, or is it translucent or opaque?'],
['distance','cube_distance',/far|near|close|distance|away|reach|beside|next to me|in front of me|horizon|across|opposite|here|right here|steps|paces|yards/,'How far is it from you?']
],
[
['ladder','ladder_pos',/cube|box|near|beside|far|away|against|lying|laid|inside|next to|leans|leaning|ground|flat|standing|propped|resting|tree/,'Where is it in relation to your cube?'],
['material','ladder_material',/wood|wooden|pine|oak|metal|rope|steel|alumin|iron|bamboo|plastic|brass|copper|gold|stone|glass|jewel|made of/,'What is the ladder made of?'],
['rungs','ladder_rungs',/\brungs?\b|\bsteps?\b|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|dozen|fifteen|twenty|thirty|fifty|hundred|\d+)\s+(?:rungs?|steps?)\b|a few rungs|many rungs|lots of rungs|endless/,'About how many rungs does the ladder have?']
],
[
['look','horse_look',/\b(?:white|black|brown|chestnut|bay|grey|gray|palomino|dappled|spotted|pinto|roan|golden|red|tan|cream|dark|light)\b|\b(?:stallion|mare|mustang|arabian|thoroughbred|clydesdale|lipizzaner|pony|foal|colt|workhorse|draft|wild horse|racehorse|quarter horse|appaloosa|friesian|paint|camel|mule|donkey|unicorn|pegasus)\b/,'What kind of horse is it, and what color?'],
['trappings','horse_trappings',/saddle|bridle|reins|halter|harness|blanket|stirrup|bit\b|rope|tied|tether|lead|gear|trappings|bareback|naked|nothing on|no saddle|without a saddle|unsaddled|unbridled|wild and free/,'Does the horse have any trappings or gear on it, or is it bare?'],
['where','horse_where',/(?:cube|box|ladder|near me|beside me|next to me|at my shoulder|close to me|in front of me|behind me|far from me|far away|distance|horizon|beside it|next to it|under it|around it)/,'Where is the horse in relation to the cube, and to you?']
],
[
['storm','storm_pos',/near|far|approach|coming|closer|horizon|overhead|above|distance|away|passing|here|moving|inside|around|upstream|distant|rolling/,'Where is the storm in relation to you?'],
['mood','storm_mood',/feel|welcome|scared|fright|afraid|anxi|threat|excited|calm|happy|love|indifferent|unbothered|refresh|relief|relieved|peace|uneasy|dread|ominous|worried/,'How do you feel about the storm?'],
['affect','storm_affect',/affect|cube|box|ladder|horse|blow|knock|move|shift|wet|soak|wash|shelter|hit|strike|bury|buried|tumble|erode|flood|rush(?:es|ing)?|nothing|unaffected|unchanged|leaves? (?:it|them) alone|doesn't touch|stay(?:s|ed)? put|spins?/,'Is the storm affecting anything else in your desert?']
],
[
['kind','flowers_kind',/\b(?:rose|roses|sunflower|daisy|daisies|lily|lilies|tulip|wildflower|cactus|poppy|poppies|orchid|lavender|violet|marigold|lotus|dandelion|iris|peony|hibiscus|bluebonnet|buttercup|jasmine|sagebrush)\b|\b(?:red|yellow|blue|purple|pink|white|orange|violet|gold|golden|crimson|magenta|colorful|multicolor)\b/,'What kind of flowers are they, and what color?'],
['count','flowers_count',/\b(?:one|single|a single|two|three|four|five|six|seven|eight|nine|ten|dozen|few|couple|handful|cluster|patch|bunch|field|garden|hundreds|thousands|millions|trillions|many|lots|everywhere|carpet|endless|\d+)\b/,'About how many flowers do you see?'],
['flowers','flowers_pos',/cube|box|horse|ladder|garden|field|everywhere|scattered|around|beside|near|far|dune|sand|ground|inside|under|bank|wash|crack|seam|edge|patch|cluster|foreground/,'Where are the flowers growing?'],
['effect','flowers_effect',/bloom|bend|sway|damage|unaffected|unchanged|wilt|thriv|destroy|wash|storm|weather|rain|water|wind|spray|open up|sprout|survive|flatten/,'What happens to them in the weather you described?']
]
]

const norm=t=>String(t||'').toLowerCase().replaceAll('’',"'").replaceAll('“','"').replaceAll('”','"').trim()
const empty=t=>/^(no[, ]+(?:that's (?:it|all)|nothing(?: else)?|thanks?|thank you)|no|nope|none|nah|no thanks?|no thank you|skip section|nothing(?: else| more)?|not really|not at all|not right now|not that i can think of|i don't think so|don't think so|i don't believe so|(?:i )?can't think of anything(?: else)?|that's (?:all|it)|that is (?:all|it)|all (?:good|set|done)|i'm (?:good|done|finished)|skip|pass|move on)[.!?, ]*$/i.test(norm(t))
const uncertain=t=>/^(?:(?:i )?(?:don't|do not) know|(?:i'm |i am )?not sure|no idea|can't say|(?:i )?can't tell|(?:i )?can't picture (?:it|one|any|them)|nothing comes to mind|hard to say|(?:i )?(?:don't|do not) see anything)[.!?, ]*$/i.test(norm(t))
const topicForms=['deserts?','cubes?','ladders?','horses?','storms?','flowers?']

// Fixed: optional article (a/an/any) no longer requires a double space before the noun.
export function absent(t,n){
 const v=norm(t), f=topicForms[n]
 return new RegExp(
  "(?:\\b(?:no|without|zero|never\\s+a|(?:don't|do\\s+not|can't|cannot)\\s+see|isn't|is\\s+not|aren't|are\\s+not|there(?:'s|\\s+is|\\s+are)\\s+no)\\s+(?:(?:a|an|any)\\s+)?"+f+"\\b"
  +"|\\b"+f+"\\s+(?:is|are)\\s+(?:gone|absent|missing|nowhere)\\b"
  +"|\\bno\\s+"+f+"\\s+(?:at\\s+all|here|in\\s+sight|appears?)\\b)"
 ).test(v)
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

export function answers(log,n){
 return log.filter(r=>r.n===n&&!empty(r.a)&&!uncertain(r.a)).map(r=>r.a.trim()).filter(Boolean).join(' ')
}

export function turn(log){
 const n=log.filter(r=>r.k==='close').length
 if(n>=topics.length)return null
 const prior=log.filter(r=>r.n===n)
 if(!prior.length)return {n,k:'open',cueId:topics[n],q:start[n]}
 const openReply=prior.find(r=>r.k==='open')?.a||''
 const t=norm(answers(log,n))
 const followUpsAsked=prior.filter(r=>r.k!=='open'&&r.k!=='close').length
 const skipped=prior.some(r=>/^skip section[.!]?$/i.test(norm(r.a)))
 const floatingOrShaped=n===1&&(hasPositive(t,/float|hover|suspend|in the air|pyramid|hollow|hole in|pit in|cubic pool|sunk(?:en)? (?:in|into)/))
 if(!skipped&&!absent(t,n)&&!empty(openReply)&&!uncertain(openReply)&&followUpsAsked<maxFollowUps[n]){
  for(const [k,cueId,re,q] of probes[n]){
   if(prior.some(r=>r.k===k)||re.test(t))continue
   if(k==='touch'&&floatingOrShaped)continue
   if(k==='effect'&&(absent(answers(log,4),4)||!answers(log,4)))continue
   return {n,k,cueId,q}
  }
 }
 return {n,k:'close',cueId:topics[n]+'_close',q:closing(topics[n])}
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

function detectMaterialFamily(text){
 if(!text)return null
 if(hasPositive(text,/\b(?:glass|crystal|plexiglass|lucite)\b/))return 'glass'
 if(hasPositive(text,/\b(?:wood|wooden|pine|oak|cedar|mahogany|timber|branches?)\b/))return 'wood'
 if(hasPositive(text,/\b(?:metal|steel|iron|silver|alumin\w*|gold|bronze|copper|brass|titanium)\b/))return 'metal'
 if(hasPositive(text,/\b(?:stone|marble|granite|sandstone|concrete|rock|obsidian)\b/))return 'stone'
 if(hasPositive(text,/\b(?:rope|cord)\b/))return 'rope'
 if(hasPositive(text,/\b(?:ice)\b/))return 'ice'
 if(hasPositive(text,/\b(?:water)\b/))return 'water'
 if(hasPositive(text,/\b(?:plastic)\b/))return 'plastic'
 if(hasPositive(text,/\b(?:jewel|jeweled|diamond)\b/))return 'jewel'
 return null
}

export function extractSignals(text){
 const [desert,b,l,h,w,f]=text

 // Desert signals
 const desertTerrain=hasPositive(desert,/\b(?:mountains?|peaks?)\b/)?'mountains'
  :hasPositive(desert,/\b(?:cliffs?|gullies|canyon|rugged)\b/)?'cliffs'
  :hasPositive(desert,/\b(?:dunes?)\b/)?'dunes'
  :hasPositive(desert,/\b(?:rolling)\b/)?'rolling'
  :hasPositive(desert,/\b(?:flat|level|plain)\b/)?'flat'
  :hasPositive(desert,/\b(?:wash|bank)\b/)?'wash':null
 const desertSignals={
  terrain:desertTerrain,
  bare:hasPositive(desert,/\b(?:bare|barren|empty|nothing else|featureless)\b/),
  cacti:hasPositive(desert,/\bcact(?:us|i)\b/),
  palms:hasPositive(desert,/\b(?:palm|oasis|trees?)\b/),
  water:hasPositive(desert,/\b(?:water|oasis|spring|stream|pool|ocean|beach)\b/),
  hiddenBend:hasPositive(desert,/\bbend\b[^.!?;]{0,40}\b(?:can't|cannot|not)\s+see\b|\bhidden\s+bend\b/)
 }

 // Cube signals
 const cubeMaterialFamily=detectMaterialFamily(b)
 const cubeSignals={
  materialFamily:cubeMaterialFamily,
  hollow:hasPositive(b,/\bhollow\b|\bempty inside\b|\binterior\b|\binside (?:it|the cube)\b/),
  solid:hasPositive(b,/\bsolid\b/),
  transparent:hasPositive(b,/transparent|clear|see.?through|see (?:into|inside|right through)/),
  horizonBisected:hasPositive(b,/\bhorizon\b[^.!?;]{0,40}\b(?:behind|through|bisect|half|sky|earth)\b|\b(?:one-third|1\/3|partially)\s+(?:against\s+the\s+)?(?:sky|earth)\b/),
  dugIn:hasPositive(b,/\b(?:dug in|dug into|sunk firmly|embedded|rooted)\b/),
  tilted:hasPositive(b,/\b(?:slightly tilted|tilted|at an angle|askew)\b/),
  partiallyBuried:hasPositive(b,/\b(?:half|partially|mostly)\s+buried\b/),
  hoveringLow:hasPositive(b,/\b(?:inches|just above|few feet above|hovering low|slightly off the ground)\b/),
  floatingHigh:hasPositive(b,/\b(?:orbit|outer space|high in the sky|far above|miles up)\b/),
  mobility:hasPositive(b,/\bspinning\b/)?'spinning':hasPositive(b,/\bturning\b/)?'turning':hasPositive(b,/\btumbling\b/)?'tumbling':null
 }

 // Ladder signals
 const ladderMaterialFamily=detectMaterialFamily(l)
 const ladderSignals={
  materialFamily:ladderMaterialFamily,
  materialVsCube:cubeMaterialFamily&&ladderMaterialFamily?(cubeMaterialFamily===ladderMaterialFamily?'same':'different'):null,
  isBridge:hasPositive(l,/\bbridge\b|\b(?:one(?:'s| end)?[^.!?;]{0,30}(?:other|second)[^.!?;]{0,30}(?:cube|box))\b|\bspans?\b/)||hasPositive(w,/underneath the ladder|under the ladder/),
  tallerThanCube:hasPositive(l,/\b(?:taller|higher)\s+than\s+(?:the\s+|my\s+)?(?:cube|box)\b|\binto\s+the\s+(?:sky|clouds)\b|\bendless\b/),
  shorterThanCube:hasPositive(l,/\b(?:shorter|smaller)\s+than\s+(?:the\s+|my\s+)?(?:cube|box)\b|\bshort\b/)
 }

 // Multi-valued Horse signals
 const horseSignals={
  absent:absent(h,3),
  sheltering:hasPositive(h,/shelter[^.!?;,]{0,24}(?:cube|box)|cover[^.!?;,]{0,24}(?:cube|box)|shelter(?:s|ing)? beside it/),
  tied:hasPositive(h,/tied[^.!?;,]{0,24}(?:cube|box)|tethered[^.!?;,]{0,24}(?:cube|box)/),
  nearCube:hasPositive(h,/(?:near|next to|beside|by)\s+(?:the |my )?(?:cube|box)\b/),
  nearLadder:hasPositive(h,/(?:near|next to|beside|by)\s+(?:the |my )?ladder\b/),
  grazing:hasPositive(h,/\bgraz(?:e|es|ing)\b/),
  movingAway:hasPositive(h,/(?:moving|running|walking|galloping|striding)\s+(?:away|off)/),
  waiting:hasPositive(h,/\bwaiting\b/),
  tack:hasPositive(h,/\b(?:bareback|naked|no saddle|without a saddle|unsaddled|unbridled)\b/)?'naked'
   :hasPositive(h,/\b(?:fancy|jeweled|tassels|bells|tooled|ornate)\b/)?'fancy'
   :hasPositive(h,/\b(?:saddle|bridle|reins|harness|halter)\b/)?'plain':null
 }

 // Storm signals
 const stormSignals={
  absent:absent(w,4),
  type:hasPositive(w,/\btornado\b/)?'tornado'
   :hasPositive(w,/\bsandstorm\b/)?'sandstorm'
   :hasPositive(w,/\bsnowstorm|blizzard\b/)?'snowstorm'
   :hasPositive(w,/\blightning\b/)?'lightning'
   :hasPositive(w,/\bthunder\b/)?'thunder'
   :hasPositive(w,/\brain|downpour|drizzle\b/)?'rain'
   :hasPositive(w,/\bwind|gale\b/)?'wind'
   :hasPositive(w,/\bclouds?\b/)?'clouds':null,
  rainbow:hasPositive(w,/\brainbows?\b/),
  fearedVsHeld:/\b(?:thought|expected|feared|worried)\b[^.!?;]{0,60}\b(?:slide|blow|fall|wash|give way)\b/.test(w)&&/\b(?:stays?\s+put|stayed\s+put|holds?|held|didn't\s+move|did\s+not\s+move)\b/.test(w)
 }

 // Flowers signals
 const horseEatsFlowers=hasPositive(f,/\bhorse\b[^.!?;]{0,45}\b(?:eat|eats|eating|munch|munching|chew|chewing|devour)\b/)
  ||hasPositive(f,/\beaten\s+by\s+(?:the\s+)?horse\b/)
  ||hasPositive(h,/\b(?:eat|eats|eating|munch|munching)\b[^.!?;]{0,30}\bflowers?\b/)
 const flowerSignals={
  absent:absent(f,5),
  eatenByHorse:horseEatsFlowers,
  inSeams:hasPositive(f,/\b(?:seams?|cracks?)\s+(?:of|in)\s+(?:the\s+|my\s+)?(?:cube|box)\b/),
  sprayed:hasPositive(f,/\b(?:sprayed|misted|splashed)\b/),
  foreground:hasPositive(f,/\bforeground\b/)
 }

 return {
  desert:desertSignals,
  cube:cubeSignals,
  ladder:ladderSignals,
  horse:horseSignals,
  storm:stormSignals,
  flowers:flowerSignals
 }
}

export function interpret(log,excluded=[],meta={}){
 const rawText=topics.map((_,n)=>answers(log,n))
 const text=rawText.map(norm)
 const [desert,b,l,h,w,f]=text
 const s={}
 const detail=(n,k)=>{
  const raw=log.find(r=>r.n===n&&r.k===k)?.a||''
  return empty(raw)||uncertain(raw)?'':norm(raw)
 }

 // Cube base (floating, receptive pool/hollow, and pyramid/partial-burial corner precede generic ground)
 if(hasPositive(b,/float|hover|suspended|in the air|midair|mid-air/))s.base=3
 else if(hasPositive(b,/hollow in|hole in|pit in|cavity|cubic pool|pool of water[^.!?;,]{0,30}(?:sunk|sand|ground)|sunk(?:en)? (?:in|into) the (?:sand|ground)|cut into the (?:sand|ground)|shaft in/))s.base=4
 else if(hasPositive(b,/\bpyramid\b|(?:half|partially|mostly)\s+buried[^.!?;,]{0,40}(?:corner|point|tip|peak)\s+(?:sticking|poking|jutting|emerging)\s+out/))s.base=5
 else if(hasPositive(b,/pedestal|column|pillar/))s.base=2
 else if(hasPositive(b,/on (?:top of )?(?:a |the )?(?:hill|dune|cliff|rise|ridge)/))s.base=1
 else if(hasPositive(b,/sand|ground|flat on|sitting (?:in|on)|resting on|sits on|on the (?:opposite )?bank|on (?:its |one |a )?(?:corner|point|edge)|level with|earth|floor|dug in/))s.base=0

 // Cube contact point (only meaningful when supported on a surface: base 0, 1, 2)
 if([0,1,2].includes(s.base)){
  s.touch=matchPositive(detail(1,'touch')||b,[/flat|whole face|base down|face down|bottom face|squarely/,/\bedge\b/,/corner|on (?:a |one |its )?point|single point|balanced on a point/])
 }

 // Cube size
 s.size=matchPositive(detail(1,'size')||b,[
  /palm|hand.?sized|hold it|tiny|fits in my hand|\bsmall\b|\blittle\b|shoebox/,
  /my height|my size|as tall as (?:me|i am)|same height|human.?sized|person.?sized|medium|waist.?high|shoulder.?high/,
  /towers|huge|massive|gigantic|giant|enormous|large|\bbig\b|taller than me|building.?sized|\bshed\b|\bhouse\b|\bmountain\b|\bmiles?\b/
 ])

 // Cube distance
 s.distance=matchPositive(detail(1,'distance')||b,[
  /within reach|next to me|beside me|touch it|arm.?s length|near me|nearby|close to me|right here|right in front of me|in front of me|\bclose\b/,
  /short walk|few steps|few paces|yards away|feet away|across the|opposite bank/,
  /far away|far off|in the distance|horizon|\bdistant\b|miles away/
 ])

 // Cube material (explicit transparency wins over "solid"; frosted/opaque or negated transparency codes 7)
 const matSrc=[detail(1,'material'),detail(1,'opacity'),b].filter(Boolean).join(' ')
 const explicitClear=hasPositive(matSrc,/transparent|clear|see.?through|see (?:into|inside|right through)/)
 const explicitOpaque=/frosted|opaque|translucent|milky|cloudy|tinted|smoked|foggy|mirrored|stained|blurry|murky/.test(matSrc)
  ||/(?:can't|cannot|not|hardly|barely|impossible to)\s+(?:see through|transparent|clear)/.test(matSrc)
  ||(!explicitClear&&/\bsolid\b/.test(matSrc)&&/\bglass\b/.test(matSrc)&&/not see|opaque|frosted/.test(matSrc))
 if(hasPositive(matSrc,/\bglass\b/)){
  s.material=explicitOpaque?7:0
 }else{
  s.material=matchPositive(detail(1,'material')||b,[null,/stone|marble|granite|sandstone|concrete|rock|obsidian/,/\bice\b/,/metal|steel|iron|silver|alumin\w*|gold|bronze|copper|titanium|brass/,/\bwood\b|wooden/,/\bwater\b/,/made of (?:light|air)/])
 }

 // Ladder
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

 // Horse (multi-property friendly priority; preserves all traits in signals.horse)
 const signals=extractSignals(text)
 if(signals.horse.absent)s.horse=6
 else if(signals.horse.sheltering)s.horse=2
 else if(signals.horse.tied)s.horse=1
 else if(signals.horse.nearLadder)s.horse=3
 else if(signals.horse.nearCube)s.horse=0
 else if(signals.horse.grazing)s.horse=4
 else if(signals.horse.movingAway)s.horse=5

 // Storm & mood
 s.storm=absent(w,4)?5:matchPositive(w,[/passing|moving away|receding/,/approach|closer|coming toward|coming in|rolling in/,/overhead|directly above|right above/,/horizon|distant|in the distance|upstream/,/inside (?:the |my )?(?:cube|box)/])??(w?6:undefined)
 s.mood=matchPositive(detail(4,'mood')||w,[
  /welcome|relief|relieved|refresh|cleans|love it|happy|peace|calm|glad/,
  /threat|afraid|scared|terrified|anxious|fright|worried|uneasy|dread|ominous|nervous/,
  /exciting|excited|exhilarat|thrill|energ/,
  /indifferent|unbothered|don't mind|doesn't bother|unremarkable/
 ])

 // Flowers & weather effect (fixed: do not match "walks across" as "scattered across the sand")
 if(absent(f,5))s.flowers=6
 else if(hasPositive(f,/(?:base of|seams? of|around|beside|near|under|by|on)\s+(?:the |my )?(?:cube|box)\b/))s.flowers=0
 else if(hasPositive(f,/inside (?:the |my )?(?:cube|box)\b/))s.flowers=1
 else if(hasPositive(f,/(?:by|near|beside|around|along)\s+(?:the |my )?ladder\b/))s.flowers=2
 else if(hasPositive(f,/(?:by|near|beside|around|under|on)\s+(?:the |my )?horse\b/))s.flowers=3
 else if(hasPositive(f,/\bgarden\b/))s.flowers=4
 else if(hasPositive(f,/\b(?:scattered|everywhere)\b|across\s+the\s+(?:sand|desert|ground|landscape|wash|bank|dunes)|along\s+the\s+(?:bank|wash|sand)/))s.flowers=5
 else if(f)s.flowers=7

 s.effect=matchPositive(detail(5,'effect')||f,[
  /bloom|flourish|thriv|open up|opened|opening|sprout|come alive|brighten|grow/,
  /bend|sway|lean with|hold on|stay rooted/,
  /damage|wilt|destroy|crush|wash(?:ed|es)? away|flatten|tear|rip|kill/,
  /unaffected|unchanged|nothing (?:changes|happens)|stay(?:s|ed)? the same|stays? put/
 ])
 if(!w||s.storm===5||s.flowers===6||(!detail(5,'effect')&&!/rain|storm|weather|wind|water|spray/.test(f)))delete s.effect
 if(s.storm===undefined||s.flowers===undefined)delete s.effect

 const distress=checkImageryDistress(rawText,s)
 const quotes={
  desert:rawText[0],cube:rawText[1],ladder:rawText[2],horse:rawText[3],storm:rawText[4],flowers:rawText[5]
 }
 const r=read(s,excluded,{
  distress,
  quotes,
  signals,
  rejectedClaims:meta.rejectedClaims||[],
  rejectedThemes:meta.rejectedThemes||[]
 })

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
   theme:'grounded-fallback',
   origin:'original-prompt',
   sourceIds:[],
   pages:'Your own scene',
   title:'What stayed with you',
   copy,
   question:'Looking across the whole scene you pictured, which single detail stayed with you the most — and what does it remind you of?',
   portrait:'',
   evidence:[],
   topics:usedQuotes.map(([t])=>t),
   quotes:usedQuotes,
   fallback:true
  })
 }

 return {...r,signals,distress,desert:rawText[0],sceneText:rawText}
}
