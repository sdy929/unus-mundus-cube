// Unus Mundus v10+ (Phase 2). The last option of each field is deliberately unresolved.
import {buildLocalCandidates,resolveArchetype} from './reflections.mjs'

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

const fieldTopic={desert:'desert',cube:'cube',base:'cube',touch:'cube',size:'cube',distance:'cube',material:'cube',ladder:'ladder',horse:'horse',storm:'storm',mood:'storm',flowers:'flowers',effect:'flowers'}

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
 const s=clean(input)
 const distress=meta.distress||{}
 const quotes=meta.quotes||{}
 const signals=meta.signals||{}
 const rejectedThemes=new Set(meta.rejectedThemes||[])
 const rejectedClaims=new Set(meta.rejectedClaims||[])
 const cards=[]
 let pairBoundary=0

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

 function add(spec){
  const keyList=Array.isArray(spec.keys)?spec.keys:String(spec.keys||'').split(' ').filter(Boolean)
  const theme=spec.theme||spec.id
  if(excluded.includes(spec.id)||excluded.includes('#'+theme)||rejectedClaims.has(spec.id)||rejectedThemes.has(theme))return
  if(keyList.some(k=>excluded.includes('@'+k)))return
  const evidence=keyList.filter(k=>k in s).map(k=>[k,fields.find(x=>x[0]===k)[3].split('|')[s[k]]])
  const card={
   id:spec.id,
   theme,
   origin:spec.origin||'book-association',
   sourceIds:spec.sourceIds||[],
   pages:spec.pages||'',
   title:spec.title,
   copy:spec.copy,
   question:spec.question,
   portrait:spec.portrait||'',
   evidence,
   topics:[...new Set(keyList.map(k=>fieldTopic[k]).filter(Boolean))],
   quotes:quoteFor(keyList)
  }
  cards.push(card)
  if(card.topics.length>=2||spec.id==='weight'||spec.id==='storm_inside_cube'||spec.id==='storm_contained')pairBoundary=cards.length
 }

 buildLocalCandidates({scene:s,signals,distress,quotes,add})

 const used=new Set(),selected=[]
 for(const card of cards){
  const keys=card.evidence.map(x=>x[0])
  if(keys.length&&keys.some(k=>used.has(k)))continue
  selected.push(card)
  keys.forEach(k=>used.add(k))
  if(selected.length===3)break
 }
 const archetype=resolveArchetype(s,signals)
 return {
  scene:s,
  archetype,
  selected,
  allCandidates:cards,
  interactions:cards.slice(0,pairBoundary),
  portrait:archetype?.name||cards.find(c=>c.portrait)?.portrait||null
 }
}
