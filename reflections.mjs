// Owner-original local reflections for Unus Mundus · The Cube (Phase 1).
// All book page citations are resolved via generated dist/catalog-meta.mjs (never raw book prose).
// Every reflection separates observed imagery, tentative possibility, and an open question.
import {pagesFor} from './catalog-meta.mjs'

function cite(sourceIds,fallbackLabel='Unus Mundus · original prompt'){
 const p=pagesFor(sourceIds)
 return p||fallbackLabel
}

export function resolveArchetype(s={},sig={}){
 const {base:b,touch:t}=s
 const cubeSig=sig.cube||{}
 if(b===3){
  const subtype=cubeSig.hoveringLow?'The Intuitive':cubeSig.floatingHigh?'The Eccentric':''
  const sourceIds=['cube.pos.visionary',...(subtype==='The Intuitive'?['cube.subtype.intuitive']:subtype==='The Eccentric'?['cube.subtype.eccentric']:[])]
  return {
   name:'The Visionary',
   subtype,
   reason:subtype==='The Intuitive'
    ?'Your cube hovers just above the desert floor, placing you in The Visionary category (The Intuitive) — close to practical reality while guided by imaginative leaps and hunches.'
    :subtype==='The Eccentric'
     ?'Your cube floats far above the desert in its own space, placing you in The Visionary category (The Eccentric) — fiercely independent and oriented toward your own inner horizon.'
     :'Your cube floats in open air above the desert, placing you in The Visionary category — oriented toward imagination, original ideas, and what could be.',
   sourceIds,
   pages:cite(sourceIds)
  }
 }
 if(b===2&&t===2){
  const sourceIds=['cube.subtype.principled-perfectionist']
  return {
   name:'The Principled Perfectionist',
   subtype:'Principled · Perfectionist',
   reason:'Your cube balances on a single corner atop a narrow pedestal, combining The Principled’s commitment to personal conviction with The Perfectionist’s drive for mastery.',
   sourceIds,
   pages:cite(sourceIds)
  }
 }
 if(b===2){
  const sourceIds=['cube.pos.principled','cube.subtype.lone-crusader']
  return {
   name:'The Principled',
   subtype:'The Lone Crusader',
   reason:'Your cube sits atop a narrow pedestal of its own, placing you in The Principled category (The Lone Crusader) — standing by your convictions even when there is little room beside you.',
   sourceIds,
   pages:cite(sourceIds)
  }
 }
 if(b===1){
  const sourceIds=['cube.pos.principled']
  return {
   name:'The Principled',
   subtype:'',
   reason:'Your cube rests on elevated ground above the surrounding desert, placing you in The Principled category — looking to put values, standards, and ideals into everyday practice.',
   sourceIds,
   pages:cite(sourceIds)
  }
 }
 if(b===0&&t===2){
  const sourceIds=['cube.pos.perfectionist']
  return {
   name:'The Perfectionist',
   subtype:'',
   reason:'Your cube balances upward on a single corner, placing you in The Perfectionist category — driven by focus, refinement, and aiming to bring high standards into tangible form.',
   sourceIds,
   pages:cite(sourceIds)
  }
 }
 if(b===0&&t===1){
  const sourceIds=['cube.pos.expatriate']
  return {
   name:'The Expatriate',
   subtype:'',
   reason:'Your cube balances along one edge where two faces meet, placing you in The Expatriate category — adaptable and attuned to holding two different perspectives at once.',
   sourceIds,
   pages:cite(sourceIds)
  }
 }
 if(b===5){
  const sourceIds=['cube.pos.unsung-hero']
  return {
   name:'The Unsung Hero',
   subtype:'',
   reason:'Your shape rises from the sand like a pyramid or partially buried corner, placing you in The Unsung Hero category — pointing to depth, quiet influence, and contributions that happen behind the scenes.',
   sourceIds,
   pages:cite(sourceIds)
  }
 }
 if(b===4){
  const sourceIds=['cube.pos.receptive']
  return {
   name:'The Receptive',
   subtype:'',
   reason:'Your cube takes shape as an opening or sunken space in the desert, placing you in The Receptive category — defined by interiority, attentive listening, and making room for experiences and people.',
   sourceIds,
   pages:cite(sourceIds)
  }
 }
 if(b===0){
  const subtype=cubeSig.dugIn?'Stand My Ground':cubeSig.tilted?'The Quiet Rebel':cubeSig.partiallyBuried?'Hiding Out':''
  const sourceIds=['cube.pos.realist',...(subtype==='Stand My Ground'?['cube.subtype.stand-my-ground']:subtype==='The Quiet Rebel'?['cube.subtype.quiet-rebel']:subtype==='Hiding Out'?['cube.subtype.hiding-out']:[])]
  return {
   name:'The Realist',
   subtype,
   reason:subtype==='Stand My Ground'
    ?'Your cube is firmly dug into the desert floor, placing you in The Realist category (Stand My Ground) — deeply rooted, loyal, and clear about where you stand.'
    :subtype==='The Quiet Rebel'
     ?'Your cube sits on the sand at a slight tilt, placing you in The Realist category (The Quiet Rebel) — grounded in everyday reality while quietly keeping an independent angle.'
     :'Your cube rests solidly on the desert floor, placing you in The Realist category — grounded in practical reality, competence, and direct engagement with the world.',
   sourceIds,
   pages:cite(sourceIds)
  }
 }
 return null
}

export function buildLocalCandidates({scene:s,signals:sig={},distress={},quotes={},add}){
 const {base:b,touch:t,size:z,distance:d,material:m,ladder:l,horse:h,storm:w,mood:a,flowers:f,effect:e}=s
 const desertSig=sig.desert||{}
 const cubeSig=sig.cube||{}
 const ladderSig=sig.ladder||{}
 const horseSig=sig.horse||{}
 const stormSig=sig.storm||{}
 const flowerSig=sig.flowers||{}

 // --- 1. HIGH-PRIORITY CROSS-ELEMENT & OBSERVED-OUTCOME REFLECTIONS ---
 if(stormSig.fearedVsHeld){
  add({
   id:'held_on_its_own',
   theme:'unexpected-stability',
   origin:'original-prompt',
   sourceIds:['storm.effect.no-effect'],
   pages:cite(['storm.effect.no-effect']),
   keys:['ladder','storm'],
   title:'What held on its own',
   copy:'You expected the ladder to give way when the water arrived, yet it stayed put without you holding it. Notice the difference between what you braced for and what actually happened.',
   question:'Where in your life might something hold steady even if you loosen your grip on it?'
  })
 }

 if(flowerSig.eatenByHorse){
  add({
   id:'horse_eats_flowers',
   theme:'horse-flowers-exchange',
   origin:'book-association',
   sourceIds:['flowers.place.eaten-by-horse','interaction.horse-flowers'],
   pages:cite(['flowers.place.eaten-by-horse','interaction.horse-flowers']),
   keys:['horse','flowers'],
   title:'An unexpected crossing',
   copy:'The horse goes straight for the flowers. Depending on how that felt in your scene, that moment can read as playful, ordinary, or a pull on something you were tending.',
   question:'What did you feel as you watched the horse take them?'
  })
 }

 if(e===0&&!distress.flowers){
  add({
   id:'bloom',
   theme:'storm-renewal',
   origin:'book-association',
   sourceIds:['storm.effect.desert-blooms','interaction.storm-flowers'],
   pages:'257–262, 290',
   keys:['storm','flowers','effect','mood'],
   title:'What the storm makes possible',
   copy:(a===1?'Even with the threat you sense, the flowers open. ':'The flowers open in the storm. ')+'Something that changes the whole landscape also gives life to a small part of it.',
   question:'What in your life has grown through a change you remember vividly?'
  })
 }
 if(e===1&&!distress.flowers){
  add({
   id:'bend',
   theme:'resilience-in-change',
   origin:'book-association',
   sourceIds:['interaction.storm-flowers'],
   pages:'268–271, 290',
   keys:['storm','flowers','effect'],
   title:'Room to bend',
   copy:'The flowers move with the weather and remain rooted. There may be something you care for that can change shape without losing what matters.',
   question:'What would you want to keep intact through a change?'
  })
 }
 if(e===2){
  add({
   id:'damage',
   theme:'tending-after-disruption',
   origin:'book-association',
   sourceIds:['interaction.storm-flowers'],
   pages:'268–271, 290',
   keys:['storm','flowers','effect'],
   title:'What needs tending',
   copy:'The weather leaves a mark on the flowers. Your attention may go first to what needs care after a disruption.',
   question:'Where would you start if you could step into the scene?'
  })
 }
 if(e===3&&!distress.flowers){
  add({
   id:'steady',
   theme:'stillness-in-upheaval',
   origin:'book-association',
   sourceIds:['storm.effect.no-effect','interaction.storm-flowers'],
   pages:'268–271, 290',
   keys:['storm','flowers','effect'],
   title:'A pocket of stillness',
   copy:'The weather changes while the flowers stay the same. Some parts of a life can carry on quietly through upheaval elsewhere.',
   question:'What stays familiar when circumstances change?'
  })
 }

 // Storm inside cube — context-sensitive (calmly contained vs. inner pressure)
 if(w===4){
  if(distress.stormInsideContained){
   add({
    id:'storm_contained',
    theme:'contained-intensity',
    origin:'book-association',
    sourceIds:['storm.location.inside-cube'],
    pages:cite(['storm.location.inside-cube']),
    keys:['storm','cube'],
    title:'A storm held in place',
    copy:'Even with a storm inside the boundary of your scene, you described it as held safely or kept in its place. Strong energy does not always have to take over the room.',
    question:'What helps you keep intense moments contained without shutting them out?'
   })
  }else{
   add({
    id:'storm_inside_cube',
    theme:'inner-weather',
    origin:'book-association',
    sourceIds:['storm.location.inside-cube'],
    pages:cite(['storm.location.inside-cube']),
    keys:['storm','cube'],
    title:'Weather kept inside',
    copy:'You placed the storm inside the cube itself rather than out in the open desert. It can be worth pausing over what is moving inside a closed space, at your own pace.',
    question:'How does it feel to have that weather inside the cube — and what, if anything, would give it room to breathe?'
   })
  }
 }

 if(b===3&&l===0){
  add({
   id:'bridge',
   theme:'grounding-vision',
   origin:'book-association',
   sourceIds:['ladder.pos.bridge-floating','interaction.floating-cube-grounded-ladder'],
   pages:'90, 95, 224–225',
   keys:['base','ladder'],
   title:'A way back to earth',
   copy:'Your cube floats, yet the ladder gives it a direct connection to the ground. If the cube holds an idea, the ladder could be the person or practice that makes it possible to build.',
   question:'Who helps you turn an idea into something you can touch?'
  })
 }
 if(ladderSig.isBridge&&l===2){
  add({
   id:'flat_bridge',
   theme:'ladder-as-bridge',
   origin:'original-prompt',
   sourceIds:['ladder.pos.lying-down'],
   pages:cite(['ladder.pos.lying-down']),
   keys:['ladder','base'],
   title:'A bridge across the gap',
   copy:'Although the ladder lies flat, it spans two sides rather than resting unused. Sometimes support is less about climbing higher and more about making a crossing possible.',
   question:'What crossing in your life are you currently keeping steady?'
  })
 }
 if(m===0&&h===2&&!distress.horse){
  add({
   id:'shelter',
   theme:'open-shelter',
   origin:'original-prompt',
   sourceIds:['cube.material.glass','storm.effect.horse-huddles'],
   pages:'190–191, 246–250',
   keys:['material','horse'],
   title:'Shelter in plain sight',
   copy:'The horse finds shelter beside something you can see right through. In this picture, protection and visibility go together.',
   question:'When have you felt safe enough to let yourself be seen?'
  })
 }
 if(cubeSig.horizonBisected&&(b===0||b===3)){
  add({
   id:'horizon_line',
   theme:'earth-and-sky-balance',
   origin:'book-association',
   sourceIds:[b===0?'interaction.horizon-grounded-cube':'interaction.horizon-floating-cube'],
   pages:cite([b===0?'interaction.horizon-grounded-cube':'interaction.horizon-floating-cube']),
   keys:['base','desert'],
   title:'Between earth and sky',
   copy:'Your cube meets the horizon line, sharing space with both the ground and the open sky. That framing can echo a balance between practical footing and imagination.',
   question:'Where do you feel that mix of practicality and possibility right now?'
  })
 }
 if(desertSig.bare&&l===0){
  add({
   id:'bare_desert_ladder',
   theme:'companionship-in-open-space',
   origin:'book-association',
   sourceIds:['interaction.bare-desert-leaning-ladder'],
   pages:cite(['interaction.bare-desert-leaning-ladder']),
   keys:['desert','ladder'],
   title:'Company in an open expanse',
   copy:'The desert itself is bare and self-reliant, yet the ladder still leans right into the cube. Independence and a trusted connection appear side by side.',
   question:'Who makes an otherwise solitary stretch feel shared?'
  })
 }
 if(ladderSig.materialVsCube==='same'&&l<5){
  add({
   id:'same_material',
   theme:'kindred-material',
   origin:'book-association',
   sourceIds:['interaction.cube-ladder-material'],
   pages:cite(['interaction.cube-ladder-material']),
   keys:['material','ladder'],
   title:'Made of the same stuff',
   copy:'Your cube and your ladder share the same material. In the book’s imagery, that kinship often raises the question of how much likeness you enjoy in the people around you.',
   question:'What shared quality makes you feel immediately at ease with someone?'
  })
 }
 if(ladderSig.materialVsCube==='different'&&l<5){
  add({
   id:'contrasting_material',
   theme:'complementary-material',
   origin:'book-association',
   sourceIds:['interaction.cube-ladder-material'],
   pages:cite(['interaction.cube-ladder-material']),
   keys:['material','ladder'],
   title:'A different kind of strength',
   copy:'Your cube and ladder are made of contrasting materials. Sometimes the companions who matter most bring a texture or steadiness quite different from our own.',
   question:'What quality in the people you lean on balances out your own way of moving through the world?'
  })
 }
 if(h===3&&l<5&&!distress.horse){
  add({
   id:'friend',
   theme:'affection-and-friendship',
   origin:'book-association',
   sourceIds:['horse.action.near-ladder','interaction.ladder-horse'],
   pages:'203–210, 250',
   keys:['horse','ladder'],
   title:'Where paths meet',
   copy:'The horse chooses a place near the ladder. In the book’s symbolism, affection and friendship occupy the same patch of ground here.',
   question:'What part of friendship matters most to you in a close relationship?'
  })
 }
 if(f===2&&l<5&&!distress.flowers){
  add({
   id:'shared',
   theme:'shared-growth',
   origin:'book-association',
   sourceIds:['flowers.place.near-ladder'],
   pages:'203–210, 288',
   keys:['flowers','ladder'],
   title:'Something grown together',
   copy:'Flowers appear by the ladder. This could bring the people you rely on into the story of something you are nurturing.',
   question:'What have you helped grow alongside someone else?'
  })
 }
 if(f===3&&h<6&&!distress.horse&&!distress.flowers){
  add({
   id:'care',
   theme:'shared-care',
   origin:'book-association',
   sourceIds:['flowers.place.under-horse'],
   pages:'288–290',
   keys:['flowers','horse'],
   title:'Care and companionship',
   copy:'The horse and flowers share a space. One way to read that closeness is to think about the care you share with someone.',
   question:'What do you enjoy looking after together?'
  })
 }
 if(d===2&&z===2){
  add({
   id:'scale',
   theme:'perspective-and-scale',
   origin:'book-association',
   sourceIds:['cube.size.large','cube.distance.axis'],
   pages:'169–175',
   keys:['size','distance'],
   title:'A matter of perspective',
   copy:'The cube is far away, yet standing beside it you would be dwarfed by it. Distance can make the scale of something hard to appreciate.',
   question:'What seems different when you get close to it?'
  })
 }

 // Acknowledge heavy/distressing imagery calmly without forcing cheerful symbolism or diagnosis.
 if(distress.horse||distress.flowers){
  const dKeys=[distress.horse?'horse':'',distress.flowers?'flowers':''].filter(Boolean)
  add({
   id:'weight',
   theme:'heavy-imagery',
   origin:'original-prompt',
   sourceIds:[],
   pages:'Unus Mundus · original prompt',
   keys:dKeys,
   title:'Something heavy in the scene',
   copy:'Part of what appeared in your desert carries weight, loss, or vulnerability. The imagination does not only offer easy images, and you are welcome to leave it untouched or pause with it as you prefer.',
   question:'What did you notice in yourself as you stayed with that part of the scene?'
  })
 }

 const pairCount=undefined // computed by caller from current list length

 // --- 2. CUBE CONFIGURATIONS & SUBTYPES ---
 if(b===2&&t===2)add({id:'combined',theme:'principled-perfectionist',origin:'book-association',sourceIds:['cube.subtype.principled-perfectionist'],pages:'117',keys:['base','touch'],title:'Two kinds of high standards',copy:'A single point balances on a narrow pedestal. You might recognize two demands here, doing something well and doing it in a way you believe in.',question:'When those demands compete, which one gets the final say?',portrait:'The Principled Perfectionist'})
 if(b===2&&t===0)add({id:'pedestal',theme:'lone-crusader',origin:'book-association',sourceIds:['cube.subtype.lone-crusader'],pages:'115–116',keys:['base','touch'],title:'Room at the top',copy:'The pedestal gives the cube a place of its own, with little space beside it. Standing by a conviction can sometimes feel solitary.',question:'Which convictions would you gladly stand alone for?',portrait:'The Lone Crusader'})
 if(b===1&&t===0)add({id:'hill',theme:'principled-vantage',origin:'book-association',sourceIds:['cube.pos.principled'],pages:'105–108',keys:['base','touch'],title:'A higher vantage point',copy:'The cube rises above the landscape while staying in contact with it. This could reflect a wish to put ideals into everyday practice.',question:'Where do your values show up in a small daily decision?',portrait:'The Principled'})
 if(b===0&&t===2)add({id:'point',theme:'poised-balance',origin:'book-association',sourceIds:['cube.pos.perfectionist'],pages:'119–131',keys:['base','touch'],title:'The work behind balance',copy:'The cube reaches upward on one small point. Whether that feels exquisitely poised or precarious depends on how it feels from inside the cube.',question:'When you imagine standing on that point, does it feel poised or tiring — and how do you decide when your work is finished?',portrait:'The Perfectionist'})
 if(b===0&&t===1)add({id:'edge',theme:'between-two-sides',origin:'book-association',sourceIds:['cube.pos.expatriate'],pages:'133–143',keys:['base','touch'],title:'Between two sides',copy:'Two faces of the cube meet along the line that holds it up. This could evoke the experience of understanding two different ways of seeing the world.',question:'When have you helped two people understand each other?',portrait:'The Expatriate'})
 if(b===3)add({id:'air',theme:'space-for-possibility',origin:'book-association',sourceIds:['cube.pos.visionary'],pages:'89–95',keys:['base'],title:'Space for possibility',copy:'There’s open air beneath your cube. That space might feel like freedom to imagine something before working out the practical details.',question:'What idea would you like to give more room?',portrait:'The Visionary'})
 if(b===4)add({id:'space',theme:'receptive-opening',origin:'book-association',sourceIds:['cube.pos.receptive'],pages:'157–167',keys:['base'],title:'The shape of an opening',copy:'Your cube takes shape in the space the desert leaves open. It might speak to the way you make room for experiences, feelings, or people.',question:'What do you most enjoy making space for?',portrait:'The Receptive'})
 if(b===5)add({id:'pyramid',theme:'unseen-contribution',origin:'book-association',sourceIds:['cube.pos.unsung-hero'],pages:'145–155',keys:['base'],title:'What comes into view',copy:'Only part of the shape rises above the sand, suggesting something larger beneath the surface — much like work that happens behind the scenes.',question:'What contribution would you like someone to notice?',portrait:'The Unsung Hero'})
 if(b===0&&cubeSig.dugIn)add({id:'dug_in',theme:'rooted-ground',origin:'book-association',sourceIds:['cube.subtype.stand-my-ground'],pages:cite(['cube.subtype.stand-my-ground']),keys:['base'],title:'Firmly rooted',copy:'Your cube is sunk or dug into the sand rather than merely resting on top of it. That rootedness can point to deep loyalty and knowing where you stand.',question:'What ground in your life are you least willing to give up?'})
 if(b===0&&cubeSig.tilted)add({id:'tilted',theme:'quiet-angle',origin:'book-association',sourceIds:['cube.subtype.quiet-rebel'],pages:cite(['cube.subtype.quiet-rebel']),keys:['base'],title:'A slight angle',copy:'Your cube rests on the sand at a slight tilt rather than lining up squarely. Even a small departure from the expected angle can signal quiet independence.',question:'Where do you enjoy doing things slightly differently from everyone else?'})
 if(b===0&&t===0&&!cubeSig.dugIn&&!cubeSig.tilted)add({id:'ground',theme:'broad-foundation',origin:'book-association',sourceIds:['cube.pos.realist'],pages:cite(['cube.pos.realist']),keys:['base','touch'],title:'A broad foundation',copy:'A whole face of your cube meets the sand. Imagine the weight spreading evenly across that surface.',question:'What gives you that kind of steadiness?',portrait:'The Realist'})

 // --- 3. DESERT ATMOSPHERE & TERRAIN ---
 if(desertSig.hiddenBend){
  add({
   id:'desert_bend',
   theme:'unseen-horizon',
   origin:'original-prompt',
   sourceIds:['desert.atmosphere.leitmotif'],
   pages:cite(['desert.atmosphere.leitmotif']),
   keys:['desert'],
   title:'Around the bend',
   copy:'Part of your landscape curves out of view, leaving room for what has not arrived yet.',
   question:'How does it feel to stand somewhere when you cannot yet see past the bend?'
  })
 }else if(desertSig.terrain==='flat'){
  add({
   id:'desert_flat',
   theme:'level-expanse',
   origin:'book-association',
   sourceIds:['desert.terrain.flat'],
   pages:cite(['desert.terrain.flat']),
   keys:['desert'],
   title:'An even horizon',
   copy:'Your desert stretches out flat and level. In the book, a level landscape can feel either deeply serene or quietly monotonous — only your own impression can tell which.',
   question:'Standing on that level ground, did the stillness feel peaceful or restless?'
  })
 }else if(desertSig.terrain==='mountains'){
  add({
   id:'desert_mountains',
   theme:'distant-peaks',
   origin:'book-association',
   sourceIds:['desert.terrain.mountains'],
   pages:cite(['desert.terrain.mountains']),
   keys:['desert'],
   title:'Something high on the horizon',
   copy:'Mountains frame the edge of your desert, giving the landscape a taller vertical horizon.',
   question:'What steady presence or wider perspective do you like keeping in view?'
  })
 }

 // --- 4. INDIVIDUAL ELEMENT DETAILS ---
 const details=[
  ['material',m,'183–199',['cube.material.glass','cube.material.stone','cube.material.ice','cube.material.metal','cube.material.wood-raw','cube.material.water','cube.material.air','cube.material.glass'],[
   'Transparency can invite a question about openness.',
   'The weight of stone can bring reliability to mind.',
   'Ice can hold a form that changes with warmth.',
   'Metal can evoke endurance or a protective surface.',
   'Wood carries the marks of its growth.',
   'Water takes the shape of what holds it.',
   'A cube of light or air leaves its boundaries open to the imagination.',
   'Glass that softens or holds back the view can speak to choosing what you let through.'
  ],'What memory does this material bring back?'],
  ['ladder',l,'219–228',['ladder.pos.leaning','ladder.pos.standing-near','ladder.pos.lying-down','ladder.pos.standing-far','ladder.pos.inside-cube'],[
   'The ladder connects the cube to the ground. Support can travel in either direction.',
   'Your ladder stands close by on its own. Closeness and independence seem to coexist here.',
   'A resting ladder can look like a welcome pause or a tool waiting to be used.',
   'The distance leaves space between the cube and a possible source of support.',
   'A ladder inside the cube might evoke a very private circle of trust.'
  ],'How would you use the ladder if you were there?'],
  ['horse',distress.horse?undefined:h,'235–255',['horse.action.standing-by-cube','horse.action.tied-to-cube','storm.effect.horse-huddles','horse.action.near-ladder','horse.action.grazing','horse.action.leaving'],[
   'The horse stays alongside the cube. Quiet company can be a form of closeness.',
   'The tie might feel reassuring or restrictive. The horse’s comfort matters here.',
   'The horse seeks cover beside the cube, bringing protection into the picture.',
   'The horse draws close to the ladder.',
   'The horse is free to graze. A bond can leave space for independent rhythms.',
   'The horse is moving away. The meaning depends on where you imagine it going.'
  ],'What tells you how the horse feels?'],
  ['mood',a,'257–271',['storm.location.overhead','storm.location.approaching','storm.location.overhead','storm.location.horizon'],[
   'You welcome the weather. It may bring something this landscape needs.',
   'You sense a threat in the weather. Your response matters more than the kind of storm.',
   'You find the weather exciting. Change might bring energy into this scene.',
   'The weather barely calls for your attention.'
  ],'What do you most want to happen next?'],
  ['flowers',distress.flowers?undefined:f,'273–292',['flowers.place.base-of-cube','flowers.place.inside-cube','flowers.place.near-ladder','flowers.place.under-horse','flowers.place.garden','flowers.place.scattered'],[
   'Flowers gather close to the cube, near enough to tend.',
   'The flowers have a private place to grow inside the cube.',
   'The flowers grow by the ladder.',
   'The flowers grow near the horse.',
   'A garden offers boundaries and space to grow.',
   'Scattered flowers suggest growth that follows its own course.'
  ],'What do the flowers bring to mind for you?'],
  ['size',z,'169–178',['cube.size.small','cube.size.medium','cube.size.large'],[
   'The cube fits in your hand. Something small can still be precious.',
   'You and the cube meet at a similar scale.',
   'The cube towers over you, giving it a strong presence.'
  ],'What feels most important about its size?'],
  ['distance',d,'179–181',['cube.distance.axis','cube.distance.axis','cube.distance.axis'],[
   'The cube is close enough to touch.',
   'You could reach the cube with a short walk.',
   'You see the cube from a distance, with the landscape around it in view.'
  ],'Would you move closer or stay where you are?']
 ]

 const titles={material:'The cube',ladder:'The ladder',horse:'The horse',mood:'The storm',flowers:'The flowers',size:'The cube',distance:'The cube'}
 for(const [k,v,p,srcIds,lines,q] of details){
  if(v!==undefined&&lines[v]){
   add({
    id:k+v,
    theme:`detail-${k}-${v}`,
    origin:'book-association',
    sourceIds:srcIds[v]?[srcIds[v]]:[],
    pages:p,
    keys:[k],
    title:titles[k],
    copy:lines[v],
    question:q
   })
  }
 }
}
