// Local deterministic ta'wil exploration engine for Unus Mundus · The Cube (Phase 3).
// Works 100% locally offline and acts as the seamless fallback when /api/explore is unconfigured or unavailable.
// Implements the 4 ta'wil techniques from 00-prompts-and-methodology.md:
//   1. free-associate (detail by detail)
//   2. kinesthetic ("become your cube")
//   3. puns (tentative verbal/visual wordplay, strictly ask_only)
//   4. trusted-mirrors (gentle closing invitation)
// Plus rejection detection & permanent retirement of rejected concepts across all later turns & closing.

const REJECTION_RE=/^(?:no\b|nope\b|nah\b|not really\b|not quite\b|that doesn['’]t fit\b|doesn['’]t fit\b|don['’]t think so\b|i don['’]t think\b|actually[, ]+(?:no|it wasn['’]t|that['’]s not|it['’]s not)\b)/i
const INLINE_REJECTION_RE=/\b(?:that doesn['’]t fit|doesn['’]t feel right|not really about|wasn['’]t about|isn['’]t about|no,? i (?:don['’]t|didn['’]t) feel|not relief|wasn['’]t relief)\b/i

const PUN_CANDIDATES=[
 ['blue','blue'],
 ['clear','clear'],
 ['transparent','transparent'],
 ['frosted','frosted'],
 ['steel','steel'],
 ['iron','iron'],
 ['glass','glass'],
 ['stone','stone'],
 ['gold','gold'],
 ['silver','silver'],
 ['light','light'],
 ['ice','ice'],
 ['hollow','hollow'],
 ['solid','solid'],
 ['bridge','bridge'],
 ['edge','edge'],
 ['point','point'],
 ['corner','corner'],
 ['wash','wash'],
 ['bend','bend'],
 ['wild','wild'],
 ['quiet','quiet'],
 ['still','still'],
 ['dry','dry'],
 ['heavy','heavy'],
 ['shadow','shadow'],
 ['mirror','mirror'],
 ['open','open'],
 ['bare','bare'],
 ['buried','buried'],
 ['floating','floating'],
 ['grounded','grounded'],
 ['tied','tied'],
 ['free','free']
]

const STOPWORDS=new Set([
 'the','and','for','that','this','with','from','have','been','were','they','them','their','what','when','where','which','while','about','would','could','should','there','here','just','only','very','really','into','onto','over','under','because','spent','time','all','some','more','most','like','just','your','mine','myself','still','even','then','than','also','much','many','does','didn','wasn','isn','aren','don','can','won','she','her','him','his','its','our','you','are','was','but','not','yes','nope','nah','actually','maybe','think','feel','felt','know','said','says','wanted','want','wants'
])

function norm(s){
 return String(s||'').toLowerCase().replaceAll('’',"'").replaceAll('“','"').replaceAll('”','"').trim()
}

function escapeRe(s){
 return String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
}

export function stemTerm(term){
 const t=norm(term).replace(/[^a-z0-9\s'-]/g,'').trim()
 if(!t)return ''
 if(t==='relief'||t==='relieved'||t==='relieving')return 'relie'
 if(t.length>5&&t.endsWith('ing'))return t.slice(0,-3)
 if(t.length>4&&t.endsWith('ed'))return t.slice(0,-2)
 if(t.length>4&&t.endsWith('es'))return t.slice(0,-2)
 if(t.length>4&&t.endsWith('s'))return t.slice(0,-1)
 return t
}

export function buildRejectedTermRegex(rejectedTerms=[]){
 const stems=[...new Set((rejectedTerms||[]).map(stemTerm).filter(s=>s.length>=3))]
 if(!stems.length)return null
 return new RegExp('\\b(?:'+stems.map(escapeRe).join('|')+')[a-z]*\\b','i')
}

export function containsRejectedTerm(text,rejectedTerms=[]){
 const re=buildRejectedTermRegex(rejectedTerms)
 if(!re)return false
 return re.test(norm(text))
}

export function isRejectionReply(reply){
 const v=norm(reply)
 if(!v)return false
 return REJECTION_RE.test(v)||INLINE_REJECTION_RE.test(v)
}

// Extract the participant's own vivid phrase from a reply (e.g. "guarding a bridge", "way for me to get down").
export function extractParticipantPhrase(reply){
 const raw=String(reply||'').trim()
 if(!raw)return ''
 // 1. Explicitly quoted phrase
 const quoted=raw.match(/["“']([^"”']{3,48})["”']/)
 if(quoted&&quoted[1])return quoted[1].trim()
 // 2. Verb-ing + object phrase (e.g. "guarding a bridge", "holding it down", "keeping everything together")
 const gerund=raw.match(/\b([a-z]+ing\s+(?:a|an|the|my|our|this|that)?\s*[a-z]+(?:\s+[a-z]+)?)\b/i)
 if(gerund&&gerund[1]){
  const candidate=gerund[1].replace(/\s+/g,' ').trim()
  if(candidate.split(' ').length>=2&&candidate.length<=40)return candidate
 }
 // 3. "a way (for me) to ..." / "trying to ..."
 const way=raw.match(/\b((?:a way(?:\s+for\s+me)?|trying|meant)\s+to\s+[a-z]+(?:\s+[a-z]+){0,3})\b/i)
 if(way&&way[1])return way[1].replace(/\s+/g,' ').trim()
 // 4. Clause after "because" / "actually"
 const because=raw.match(/\b(?:because|actually)[, ]+(?:it(?:'s| was)|i(?:'d| was| had)?)?\s*([^.!?]{4,48})/i)
 if(because&&because[1]){
  const trimmed=because[1].trim().replace(/[,;:\s]+$/,'')
  if(trimmed.length>=4)return trimmed
 }
 // 5. Fallback: short meaningful snippet
 const words=raw.replace(/^(?:no|nope|nah|yes|yeah)[,.!\s]+/i,'').trim().split(/\s+/).slice(0,6).join(' ').replace(/[.!?,;:]+$/,'')
 return words.length>=3?words:''
}

// Extract key nouns/concept words from a previous prompt that the participant just rejected.
export function extractConceptTermsFromPrompt(prompt,focusConcept=''){
 const out=[]
 if(focusConcept){
  out.push(focusConcept)
  for(const w of norm(focusConcept).split(/\s+/)){
   if(w.length>=4&&!STOPWORDS.has(w))out.push(w)
  }
 }
 const p=norm(prompt)
 const commonThemes=['relief','relieved','control','safety','protection','shelter','freedom','trapped','burden','responsibility','perfection','independence','loneliness','solitude','distance','openness','vulnerability','steadiness','support','friendship','companionship','renewal','threat','fear','pressure','balance','escape']
 for(const term of commonThemes){
  if(new RegExp('\\b'+escapeRe(term)+'\\b','i').test(p))out.push(term)
 }
 return [...new Set(out)]
}

function findPunCandidate(sceneText=[],rejectedTerms=[]){
 const topics=['desert','cube','ladder','horse','storm','flowers']
 for(let i=0;i<topics.length;i++){
  const txt=norm(sceneText[i]||'')
  if(!txt)continue
  for(const [word,label] of PUN_CANDIDATES){
   if(new RegExp('\\b'+escapeRe(word)+'\\b','i').test(txt)&&!containsRejectedTerm(label,rejectedTerms)){
    return {topic:topics[i],word:label}
   }
  }
 }
 return null
}

function pickKinestheticPrompt(evaluation,rejectedTerms=[]){
 const s=evaluation.scene||{}
 const sig=evaluation.signals||{}
 const cubeText=evaluation.sceneText?.[1]||''
 if(s.base===3){
  return {
   technique:'kinesthetic',
   cueId:'explore_kinesthetic',
   focusTopic:'cube',
   focusConcept:'floating',
   prompt:'Try a brief thought experiment: imagine you are your cube, suspended there in open air. From inside it, does that suspension feel light and free, or slightly unanchored?'
  }
 }
 if(s.base===0&&s.touch===2){
  return {
   technique:'kinesthetic',
   cueId:'explore_kinesthetic',
   focusTopic:'cube',
   focusConcept:'poise',
   prompt:'Imagine stepping inside your cube, resting on that single point. From the inside, does that balance feel exquisitely poised or tiring to hold?'
  }
 }
 if(s.base===0&&sig.cube?.dugIn){
  return {
   technique:'kinesthetic',
   cueId:'explore_kinesthetic',
   focusTopic:'cube',
   focusConcept:'rootedness',
   prompt:'Imagine you are your cube, dug firmly into the desert floor. From inside it, does being rooted there feel steady and reassuring, or hard to shift?'
  }
 }
 if(s.material===0||sig.cube?.transparent){
  return {
   technique:'kinesthetic',
   cueId:'explore_kinesthetic',
   focusTopic:'cube',
   focusConcept:'visibility',
   prompt:'Imagine being inside your glass cube for a moment. With light passing right through the walls, does it feel airy and open, or exposed?'
  }
 }
 if(s.material===3||s.material===1){
  const mat=s.material===3?'metal':'stone'
  return {
   technique:'kinesthetic',
   cueId:'explore_kinesthetic',
   focusTopic:'cube',
   focusConcept:mat,
   prompt:`Imagine stepping inside your ${mat} cube. From the inside, is it cool, quiet, and protective — or is the real action out there in the desert rather than in here?`
  }
 }
 if(cubeText){
  return {
   technique:'kinesthetic',
   cueId:'explore_kinesthetic',
   focusTopic:'cube',
   focusConcept:'inside the cube',
   prompt:'Imagine for a moment that you are your cube in this desert. From inside it, how does your body feel — dense or airy, warm or cool, at ease or on guard?'
  }
 }
 return {
  technique:'kinesthetic',
  cueId:'explore_kinesthetic',
  focusTopic:'desert',
  focusConcept:'standing in the desert',
  prompt:'Imagine standing back in your desert for a moment. In your body, does that landscape feel spacious and calm, or watchful?'
 }
}

function pickOpeningExplorationTurn(evaluation,activeCards=[],rejectedTerms=[]){
 const sig=evaluation.signals||{}
 const sceneText=evaluation.sceneText||[]

 // Special high-signal opening when feared-vs-held appears (matches Cube-session.md arc!)
 if(sig.storm?.fearedVsHeld&&!containsRejectedTerm('relief',rejectedTerms)){
  return {
   technique:'free-associate',
   cueId:'explore_free_assoc',
   focusTopic:'ladder',
   focusConcept:'relief',
   focusQuote:sceneText[4]||sceneText[2]||'',
   prompt:'You braced for the ladder to give way, and then it held on its own. I wonder if seeing it hold brought some relief. Does that fit?'
  }
 }

 // Pick top active non-fallback reflection card's detail/relationship
 const leadCard=(activeCards||[]).find(c=>c&&!c.fallback)
 if(leadCard&&!containsRejectedTerm(leadCard.title,rejectedTerms)){
  const focusTopic=(leadCard.topics&&leadCard.topics[0])||'cube'
  const idx=['desert','cube','ladder','horse','storm','flowers'].indexOf(focusTopic)
  const focusQuote=idx>=0?(sceneText[idx]||''):''
  const snippet=focusQuote?focusQuote.split(/[.!?]/)[0].trim().slice(0,90):''
  return {
   technique:'free-associate',
   cueId:'explore_free_assoc',
   focusTopic,
   focusConcept:leadCard.theme||leadCard.title,
   focusQuote:snippet,
   prompt:snippet
    ?`Stay with this single image from your ${focusTopic}: “${snippet}.” Without filtering, what comes into your head — even if it seems unrelated?`
    :`Stay with ${leadCard.title.toLowerCase()} for a moment. Without filtering, what comes to mind when you picture that detail?`
  }
 }

 // Fallback to kinesthetic opening
 return pickKinestheticPrompt(evaluation,rejectedTerms)
}

export function generateLocalExplorationTurn({
 evaluation,
 activeCards=[],
 history=[],
 userReply='',
 rejectedTerms=[]
}){
 const turnNumber=history.length+1
 const allRejected=[...(rejectedTerms||[])]

 // Turn 1: Opening exploration prompt
 if(history.length===0){
  const opening=pickOpeningExplorationTurn(evaluation,activeCards,allRejected)
  return {
   ...opening,
   turnNumber:1,
   acknowledgedRejection:false,
   retiredTerms:[],
   association:null,
   mode:'local'
  }
 }

 const lastTurn=history[history.length-1]
 const rejected=isRejectionReply(userReply)
 let retiredTerms=[]
 let association=null

 if(rejected){
  retiredTerms=extractConceptTermsFromPrompt(lastTurn.prompt,lastTurn.focusConcept)
  allRejected.push(...retiredTerms)
 }

 const chosenPhrase=extractParticipantPhrase(userReply)
 if(userReply&&userReply.trim()){
  association={
   topic:lastTurn.focusTopic||'scene',
   text:userReply.trim(),
   phrase:chosenPhrase
  }
 }

 // If the participant rejected the previous interpretation, explicitly let it go and follow THEIR phrase!
 if(rejected){
  const followPrompt=chosenPhrase
   ?`I’ll let that idea go. What does “${chosenPhrase}” bring to mind in your life right now?`
   :`I’ll let that idea go — your own impression comes first. What stood out to you instead in that moment?`
  return {
   turnNumber,
   technique:'free-associate',
   cueId:'explore_let_go',
   focusTopic:lastTurn.focusTopic||'scene',
   focusConcept:chosenPhrase||'participant-meaning',
   focusQuote:chosenPhrase,
   prompt:followPrompt,
   acknowledgedRejection:true,
   retiredTerms,
   association,
   mode:'local'
  }
 }

 // If the participant just gave a vivid personal connection (e.g. a person, place, or habit), deepen gently or switch technique
 const usedTechniques=new Set(history.map(t=>t.technique))

 if(!usedTechniques.has('kinesthetic')&&turnNumber===2){
  const kin=pickKinestheticPrompt(evaluation,allRejected)
  const lead=chosenPhrase?`Holding “${chosenPhrase}” in mind — `:''
  return {
   ...kin,
   turnNumber,
   prompt:lead+kin.prompt,
   acknowledgedRejection:false,
   retiredTerms:[],
   association,
   mode:'local'
  }
 }

 if(!usedTechniques.has('puns')&&turnNumber<=3){
  const pun=findPunCandidate(evaluation.sceneText,allRejected)
  if(pun){
   return {
    turnNumber,
    technique:'puns',
    cueId:'explore_pun',
    focusTopic:pun.topic,
    focusConcept:pun.word,
    focusQuote:pun.word,
    prompt:`Sometimes a single word in a scene carries a quiet double echo. In your ${pun.topic}, you used the word “${pun.word}.” Does that word happen to echo a feeling, a phrase, or even a name in your life — or is it simply what you saw?`,
    acknowledgedRejection:false,
    retiredTerms:[],
    association,
    mode:'local'
   }
  }
 }

 // Otherwise, follow their own words into a concrete life connection
 const followPrompt=chosenPhrase
  ?`Stay with “${chosenPhrase}” for one more beat. Where in your everyday life do you notice that same feeling or pattern showing up?`
  :`Looking back at what you just noticed, what real-life situation or person does that quietly remind you of?`
 return {
  turnNumber,
  technique:'free-associate',
  cueId:'explore_free_assoc',
  focusTopic:lastTurn.focusTopic||'scene',
  focusConcept:chosenPhrase||'real-life-echo',
  focusQuote:chosenPhrase,
  prompt:followPrompt,
  acknowledgedRejection:false,
  retiredTerms:[],
  association,
  mode:'local'
 }
}

function sanitizeOutRejected(text,rejectedTerms=[]){
 if(!text)return ''
 if(!containsRejectedTerm(text,rejectedTerms))return text
 // Split into sentences and drop any sentence containing a retired term
 const kept=String(text)
  .split(/(?<=[.!?])\s+/)
  .filter(s=>s.trim()&&!containsRejectedTerm(s,rejectedTerms))
 return kept.join(' ').trim()
}

export function generateLocalExplorationClosing({
 evaluation,
 archetype=null,
 history=[],
 associations=[],
 rejectedTerms=[]
}){
 const sceneText=evaluation.sceneText||[]
 const arch=archetype||evaluation.archetype||null
 const userReplies=history.map(t=>String(t.reply||'').trim()).filter(Boolean)
 const phrases=history.map(t=>extractParticipantPhrase(t.reply||'')).filter(Boolean)
 const lastReply=userReplies[userReplies.length-1]||''
 const firstPhrase=phrases[0]||''

 // Detect concrete person/life anchor mentioned in exploration (e.g. "my sister", "my partner", "work", "kitchen")
 const lifeMatch=lastReply.match(/\b(my\s+(?:sister|brother|mother|mom|father|dad|partner|wife|husband|friend|family|kids?|children|work|job|team|project)|[a-z]+\s+visits?|kitchen|studio|home)\b/i)
 const lifeAnchor=lifeMatch?lifeMatch[1]:''

 const parts=[]
 if(arch&&arch.name){
  parts.push(`Across your desert, your cube took shape as ${arch.name}${arch.subtype?` (${arch.subtype})`:''}.`)
 }

 // Anchor in concrete observed scene details (safe against rejected terms)
 const sceneBits=[]
 if(sceneText[2]&&!containsRejectedTerm(sceneText[2],rejectedTerms)){
  const snip=sceneText[2].split(/[.!?]/)[0].trim()
  if(snip)sceneBits.push(`your ladder (${snip.toLowerCase()})`)
 }
 if(sceneText[4]&&!containsRejectedTerm(sceneText[4],rejectedTerms)){
  const snip=sceneText[4].split(/[.!?]/)[0].trim()
  if(snip)sceneBits.push(`the storm (${snip.toLowerCase()})`)
 }
 if(sceneText[3]&&!containsRejectedTerm(sceneText[3],rejectedTerms)&&sceneBits.length<2){
  const snip=sceneText[3].split(/[.!?]/)[0].trim()
  if(snip)sceneBits.push(`the horse (${snip.toLowerCase()})`)
 }
 if(sceneBits.length){
  parts.push(`In the scene you built, ${sceneBits.join(' and ')} belonged to one picture rather than separate pieces.`)
 }

 if(firstPhrase&&!containsRejectedTerm(firstPhrase,rejectedTerms)){
  parts.push(`In your own words, you named it “${firstPhrase}.”`)
 }
 if(lastReply&&lastReply!==firstPhrase&&!containsRejectedTerm(lastReply,rejectedTerms)){
  const cleanLast=lastReply.length>140?lastReply.slice(0,137).trim()+'…':lastReply
  parts.push(`And when you looked closer, it brought you here: “${cleanLast}”`)
 }

 let copy=sanitizeOutRejected(parts.join(' '),rejectedTerms)
 if(!copy){
  copy='Through the details you pictured and the words you chose for them, the whole scene belongs to one picture — and its meaning remains yours.'
 }

 let question=''
 if(lifeAnchor&&firstPhrase&&!containsRejectedTerm(lifeAnchor+' '+firstPhrase,rejectedTerms)){
  question=`When you think about ${lifeAnchor} right now, what part of “${firstPhrase}” would you most like to loosen or leave unplanned?`
 }else if(lifeAnchor&&!containsRejectedTerm(lifeAnchor,rejectedTerms)){
  question=`Holding your scene alongside ${lifeAnchor}, what one small thing would you like to try differently this week?`
 }else if(firstPhrase&&!containsRejectedTerm(firstPhrase,rejectedTerms)){
  question=`Carrying “${firstPhrase}” back from your desert, what would change if you trusted the scene to hold without forcing it?`
 }else{
  question='Carrying this whole picture back with you, what single image or question from your desert do you want to keep close over the next few days?'
 }
 question=sanitizeOutRejected(question,rejectedTerms)||'What single image from your desert do you want to keep close over the next few days?'

 return {
  title:'What belongs to one picture',
  copy,
  question,
  mirrorNote:'Trusted mirrors: If you ever share your scene with someone who knows you well, notice which detail catches their eye first.',
  cueId:'explore_closing',
  mode:'local'
 }
}
