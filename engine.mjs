// Unus Mundus v10. The last option of each field is deliberately unresolved.
export const fields=[
['base','The cube','Picture a desert. Somewhere in it, there’s a cube. What’s beneath it?','Level sand|A hill or dune|A narrow pedestal|Open air|It’s a hollow in the ground|I see a pyramid|Something else'],
['touch','The cube','Which part touches the surface?','A flat face|One edge, along a line|One corner, at a point|I can’t tell'],
['size','The cube','Standing beside it, how big would it be?','I could hold it|About my height|It towers over me|I can’t tell'],
['distance','The cube','From your original viewpoint, how far away is it?','Within reach|A short walk|Far away|I can’t tell'],
['material','The cube','Imagine touching it. What is it made of?','Clear glass|Stone|Ice|Metal|Wood|Water|Light or air|Frosted or opaque glass|Something else'],
['ladder','The ladder','Picture a ladder. Where is it?','Reaches from the ground to the cube|Stands nearby on its own|Lies flat|Far away|Inside the cube|There’s no ladder|Somewhere else'],
['horse','The horse','Imagine a horse in this landscape. What do you see?','Standing beside the cube|Tied to the cube|Sheltering by the cube|Beside the ladder|Grazing freely|Moving away|There’s no horse|Something else'],
['storm','The storm','A storm comes to mind. Where is it?','Passing into the distance|Moving closer|Directly overhead|On the horizon|Inside the cube|No storm appears|I can’t tell'],
['mood','The storm','What does the weather feel like to you?','Welcome|Threatening|Exciting|Unremarkable|Something else'],
['flowers','The flowers','Where, if anywhere, do flowers appear?','At the cube’s base|Inside the cube|By the ladder|Beside the horse|In a garden|Scattered across the sand|There are no flowers|Somewhere else'],
['effect','The whole picture','What happens to the flowers in the weather?','They bloom|They bend but hold|They’re damaged|Nothing changes|I can’t tell']
]
const fieldTopic={base:'cube',touch:'cube',size:'cube',distance:'cube',material:'cube',ladder:'ladder',horse:'horse',storm:'storm',mood:'storm',flowers:'flowers',effect:'flowers'}
export function prompts(s){
 return fields.filter(([k])=> k==='touch'?[0,1,2].includes(s.base):k==='material'?![4,5].includes(s.base):k==='mood'?s.storm>=0&&s.storm<=6&&s.storm!==5:k==='effect'?s.storm>=0&&s.storm<=6&&s.storm!==5&&s.flowers>=0&&s.flowers<=7&&s.flowers!==6:true)
}
export function clean(input){
 const s={}
 for(const [k,,,opts] of prompts(input)){
 const v=input[k]
 if(Number.isInteger(v)&&v>=0&&v<opts.split('|').length)s[k]=v
 }
 if(s.ladder===5&&s.horse===3)delete s.horse
 if((s.ladder===5&&s.flowers===2)||(s.horse===6&&s.flowers===3))delete s.flowers
 if(s.flowers===undefined)delete s.effect
 return s
}
export function next(input){
 const s=clean(input)
 return prompts(s).find(([k])=>s[k]===undefined)??null
}
export function read(input,excluded=[],meta={}){
 const s=clean(input), {base:b,touch:t,size:z,distance:d,material:m,ladder:l,horse:h,storm:w,mood:a,flowers:f,effect:e}=s
 const distress=meta.distress||{}
 const quotes=meta.quotes||{}
 const cards=[]
 function quoteFor(keys){
  const seen=new Set(),parts=[]
  for(const k of keys){
   const topic=fieldTopic[k]
   if(!topic||seen.has(topic))continue
   seen.add(topic)
   const q=quotes[topic]
   if(q)parts.push([topic,q])
  }
  return parts
 }
 function add(id,pages,keys,title,copy,question,portrait=''){
  const keyList=keys.split(' ').filter(Boolean)
  if(excluded.includes(id)||keyList.some(k=>excluded.includes('@'+k)))return
  cards.push({
   id,pages,title,copy,question,portrait,
   evidence:keyList.filter(k=>k in s).map(k=>[k,fields.find(x=>x[0]===k)[3].split('|')[s[k]]]),
   quotes:quoteFor(keyList)
  })
 }
 // Relational readings precede individual details. Confirmed outcomes outrank conventional symbolism.
 if(e===0&&!distress.flowers)add('bloom','257–262, 290','storm flowers effect mood','What the storm makes possible',(a===1?'Even with the threat you sense, the flowers open. ':'The flowers open in the storm. ')+'Something that changes the whole landscape also gives life to a small part of it.','What in your life has grown through a change you remember vividly?')
 if(e===1&&!distress.flowers)add('bend','268–271, 290','storm flowers effect','Room to bend','The flowers move with the weather and remain rooted. There may be something you care for that can change shape without losing what matters.','What would you want to keep intact through a change?')
 if(e===2)add('damage','268–271, 290','storm flowers effect','What needs tending','The weather leaves a mark on the flowers. Your attention may go first to what needs care after a disruption.','Where would you start if you could step into the scene?')
 if(e===3&&!distress.flowers)add('steady','268–271, 290','storm flowers effect','A pocket of stillness','The weather changes while the flowers stay the same. Some parts of a life can carry on quietly through upheaval elsewhere.','What stays familiar when circumstances change?')
 if(b===3&&l===0)add('bridge','90, 95, 224–225','base ladder','A way back to earth','Your cube floats, yet the ladder gives it a direct connection to the ground. If the cube holds an idea, the ladder could be the person or practice that makes it possible to build.','Who helps you turn an idea into something you can touch?')
 if(m===0&&h===2&&!distress.horse)add('shelter','190–191, 246–250','material horse','Shelter in plain sight','The horse finds shelter beside something you can see right through. In this picture, protection and visibility go together.','When have you felt safe enough to let yourself be seen?')
 if(h===3&&l<5&&!distress.horse)add('friend','203–210, 250','horse ladder','Where paths meet','The horse chooses a place near the ladder. In the book’s symbolism, affection and friendship occupy the same patch of ground here.','What part of friendship matters most to you in a close relationship?')
 if(f===2&&l<5&&!distress.flowers)add('shared','203–210, 288','flowers ladder','Something grown together','Flowers appear by the ladder. This could bring the people you rely on into the story of something you are nurturing.','What have you helped grow alongside someone else?')
 if(f===3&&h<6&&!distress.horse&&!distress.flowers)add('care','288–290','flowers horse','Care and companionship','The horse and flowers share a space. One way to read that closeness is to think about the care you share with someone.','What do you enjoy looking after together?')
 if(d===2&&z===2)add('scale','169–175','size distance','A matter of perspective','The cube is far away, yet standing beside it you would be dwarfed by it. Distance can make the scale of something hard to appreciate.','What seems different when you get close to it?')
 // Acknowledge heavy/distressing imagery calmly without forcing cheerful symbolism.
 if(distress.horse||distress.flowers){
  const dKeys=[distress.horse?'horse':'',distress.flowers?'flowers':''].filter(Boolean).join(' ')
  add('weight','Unus Mundus · original prompt',dKeys,'Something heavy in the scene','Part of what appeared in your desert carries weight, loss, or vulnerability. The imagination does not only offer easy images.','What did you notice in yourself as you stayed with that part of the scene?')
 }
 const pairCount=cards.length
 if(b===2&&t===2)add('combined','117','base touch','Two kinds of high standards','A single point balances on a narrow pedestal. You might recognize two demands here, doing something well and doing it in a way you believe in.','When those demands compete, which one gets the final say?','The Principled Perfectionist')
 if(b===2&&t===0)add('pedestal','115–116','base touch','Room at the top','The pedestal gives the cube a place of its own, with little space beside it. Standing by a conviction can sometimes feel solitary.','Which convictions would you gladly stand alone for?','The Lone Crusader')
 if(b===1&&t===0)add('hill','105–108','base touch','A higher vantage point','The cube rises above the landscape while staying in contact with it. This could reflect a wish to put ideals into everyday practice.','Where do your values show up in a small daily decision?','The Principled')
 if(b===0&&t===2)add('point','119–131','base touch','The work behind balance','The cube reaches upward on one small point. You might recognize the pleasure of refining a skill until something difficult looks effortless.','How do you decide when your work is finished?','The Perfectionist')
 if(b===0&&t===1)add('edge','133–143','base touch','Between two sides','Two faces of the cube meet along the line that holds it up. This could evoke the experience of understanding two different ways of seeing the world.','When have you helped two people understand each other?','The Expatriate')
 if(b===3)add('air','89–95','base','Space for possibility','There’s open air beneath your cube. That space might feel like freedom to imagine something before working out the practical details.','What idea would you like to give more room?','The Visionary')
 if(b===4)add('space','157–167','base','The shape of an opening','Your cube takes shape in the space the desert leaves open. It might speak to the way you make room for experiences or people.','What do you most enjoy making space for?','The Receptive')
 if(b===5)add('pyramid','145–155','base','What comes into view','You saw a pyramid. The book imagines that its visible tip might be part of something larger, much like work that happens behind the scenes.','What contribution would you like someone to notice?','The Unsung Hero')
 if(b===0&&t===0)add('ground','Unus Mundus · original prompt','base touch','A broad foundation','A whole face of your cube meets the sand. Imagine the weight spreading evenly across that surface.','What gives you that kind of steadiness?')
 const details=[
 ['material',m,'183–199',['Transparency can invite a question about openness.','The weight of stone can bring reliability to mind.','Ice can hold a form that changes with warmth.','Metal can evoke endurance or a protective surface.','Wood carries the marks of its growth.','Water takes the shape of what holds it.','A cube of light or air leaves its boundaries open to the imagination.','Glass that softens or holds back the view can speak to choosing what you let through.'],'What memory does this material bring back?'],
 ['ladder',l,'219–228',['The ladder connects the cube to the ground. Support can travel in either direction.','Your ladder stands close by on its own. Closeness and independence seem to coexist here.','A resting ladder can look like a welcome pause or a tool waiting to be used.','The distance leaves space between the cube and a possible source of support.','A ladder inside the cube might evoke a very private circle of trust.'],'How would you use the ladder if you were there?'],
 ['horse',distress.horse?undefined:h,'235–255',['The horse stays alongside the cube. Quiet company can be a form of closeness.','The tie might feel reassuring or restrictive. The horse’s comfort matters here.','The horse seeks cover beside the cube, bringing protection into the picture.','The horse draws close to the ladder.','The horse is free to graze. A bond can leave space for independent rhythms.','The horse is moving away. The meaning depends on where you imagine it going.'],'What tells you how the horse feels?'],
 ['mood',a,'257–271',['You welcome the weather. It may bring something this landscape needs.','You sense a threat in the weather. Your response matters more than the kind of storm.','You find the weather exciting. Change might bring energy into this scene.','The weather barely calls for your attention.'],'What do you most want to happen next?'],
 ['flowers',distress.flowers?undefined:f,'273–292',['Flowers gather at the cube’s base, close enough to tend.','The flowers have a private place to grow inside the cube.','The flowers grow by the ladder.','The flowers grow near the horse.','A garden offers boundaries and space to grow.','Scattered flowers suggest growth that follows its own course.'],'What do the flowers bring to mind for you?'],
 ['size',z,'169–178',['The cube fits in your hand. Something small can still be precious.','You and the cube meet at a similar scale.','The cube towers over you, giving it a strong presence.'],'What feels most important about its size?'],
 ['distance',d,'179–181',['The cube is close enough to touch.','You could reach the cube with a short walk.','You see the cube from a distance, with the landscape around it in view.'],'Would you move closer or stay where you are?']]
 for(const [k,v,p,lines,q] of details)if(v!==undefined&&lines[v])add(k+v,p,k,fields.find(x=>x[0]===k)[1],lines[v],q)
 const used=new Set(),selected=[]
 for(const card of cards){
  const keys=card.evidence.map(x=>x[0])
  if(keys.length&&keys.some(k=>used.has(k)))continue
  selected.push(card);keys.forEach(k=>used.add(k))
  if(selected.length===3)break
 }
 return {scene:s,selected,interactions:cards.slice(0,pairCount),portrait:cards.find(c=>c.portrait)?.portrait||null}
}
