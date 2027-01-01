// Provenance-tracked session model for Unus Mundus · The Cube (Phases 1–3).
// Keeps five distinct records:
//   1. utterances   — immutable participant turns + non-destructive topic revisions
//   2. facts        — independently addressable observations with current/superseded status
//   3. associations — participant-supplied meanings (outrank book associations)
//   4. claims       — offered reflections with claim-level acceptance/rejection
//   5. exploration  — optional 2–3 turn ta'wil dialogue + Whole-Picture closing reflection
import {topics,interpret} from './conversation.mjs'
import {checkSessionCrisis} from './safety.mjs'

function freshExploration(){
 return {
  active:false,
  skipped:false,
  completed:false,
  maxTurns:3,
  turns:[], // { id, turnNumber, technique, cueId, focusTopic, focusConcept, focusQuote, prompt, reply, acknowledgedRejection, retiredTerms, mode }
  closing:null // { title, copy, question, mirrorNote, cueId, mode }
 }
}

export function createSession(initialLog=[]){
 const state={
  utterances:[],
  revisions:{}, // topicIndex -> { id, text, at } (supersedes topic text without erasing original utterances)
  associations:[], // { id, claimId, topics, text }
  rejectedClaims:new Set(),
  rejectedThemes:new Set(),
  rejectedTerms:new Set(), // retired concepts/words from rejected reflections or exploration turns
  exploration:freshExploration(),
  revision:0
 }
 for(const entry of initialLog){
  appendTurn(state,entry)
 }
 return state
}

export function appendTurn(state,entry){
 const id='u'+(state.utterances.length+1)
 state.utterances.push({id,n:entry.n,k:entry.k,cueId:entry.cueId||null,q:entry.q||'',a:entry.a||''})
 state.revision++
 return id
}

export function rewindTo(state,index){
 state.utterances=state.utterances.slice(0,Math.max(0,index))
 state.revisions={}
 state.rejectedClaims.clear()
 state.rejectedThemes.clear()
 state.rejectedTerms.clear()
 state.associations=[]
 state.exploration=freshExploration()
 state.revision++
}

// Granular topic correction: preserves original utterances verbatim,
// supersedes only the edited topic's active text, and leaves unrelated topics & active rejections intact.
export function editTopic(state,topicIndex,newText){
 const cleaned=String(newText||'').trim()
 state.revisions[topicIndex]={
  id:'rev-'+(state.revision+1),
  topic:topics[topicIndex],
  text:cleaned,
  supersedesUtteranceIds:state.utterances.filter(u=>u.n===topicIndex).map(u=>u.id)
 }
 state.exploration=freshExploration()
 state.revision++
}

// Claim-level rejection: retires ONLY this specific claim and its theme,
// never banning an entire scene element (e.g. rejecting one ladder idea leaves other ladder readings intact).
export function rejectClaim(state,claim,participantNote=''){
 if(!claim)return
 state.rejectedClaims.add(claim.id)
 if(claim.theme)state.rejectedThemes.add(claim.theme)
 if(Array.isArray(claim.retiredTerms)){
  for(const term of claim.retiredTerms){
   if(term)state.rejectedTerms.add(String(term).toLowerCase().trim())
  }
 }
 const note=String(participantNote||'').trim()
 if(note){
  state.associations.push({
   id:'a'+(state.associations.length+1),
   claimId:claim.id,
   topics:claim.topics||[],
   text:note
  })
 }
 state.revision++
}

export function retireTerms(state,terms=[]){
 for(const term of terms||[]){
  const clean=String(term||'').toLowerCase().trim()
  if(clean)state.rejectedTerms.add(clean)
 }
 state.revision++
}

export function addAssociation(state,topic,text,claimId=null){
 const cleaned=String(text||'').trim()
 if(!cleaned)return null
 const assoc={
  id:'a'+(state.associations.length+1),
  claimId,
  topics:topic?[topic]:[],
  text:cleaned
 }
 state.associations.push(assoc)
 state.revision++
 return assoc
}

export function restoreRejections(state){
 state.rejectedClaims.clear()
 state.rejectedThemes.clear()
 state.rejectedTerms.clear()
 state.revision++
}

export function startExploration(state){
 state.exploration.active=true
 state.exploration.skipped=false
 state.revision++
}

export function skipExploration(state){
 state.exploration.active=false
 state.exploration.skipped=true
 state.revision++
}

export function resetExploration(state){
 state.exploration=freshExploration()
 state.revision++
}

export function pushExplorationPrompt(state,promptTurn){
 const turn={
  id:'e'+(state.exploration.turns.length+1),
  turnNumber:state.exploration.turns.length+1,
  technique:promptTurn.technique||'free-associate',
  cueId:promptTurn.cueId||'explore_free_assoc',
  focusTopic:promptTurn.focusTopic||'scene',
  focusConcept:promptTurn.focusConcept||'',
  focusQuote:promptTurn.focusQuote||'',
  prompt:String(promptTurn.prompt||'').trim(),
  reply:'',
  acknowledgedRejection:Boolean(promptTurn.acknowledgedRejection),
  retiredTerms:Array.isArray(promptTurn.retiredTerms)?[...promptTurn.retiredTerms]:[],
  mode:promptTurn.mode||'local'
 }
 if(turn.retiredTerms.length)retireTerms(state,turn.retiredTerms)
 state.exploration.turns.push(turn)
 state.exploration.active=true
 state.exploration.skipped=false
 state.revision++
 return turn
}

export function recordExplorationReply(state,replyText,meta={}){
 const turns=state.exploration.turns
 if(!turns.length)return null
 const current=turns[turns.length-1]
 current.reply=String(replyText||'').trim()
 if(Array.isArray(meta.retiredTerms)&&meta.retiredTerms.length){
  retireTerms(state,meta.retiredTerms)
  current.retiredTerms=[...new Set([...current.retiredTerms,...meta.retiredTerms])]
 }
 if(meta.retiredTheme){
  state.rejectedThemes.add(String(meta.retiredTheme).trim())
 }
 if(current.reply){
  addAssociation(state,current.focusTopic,current.reply,current.id)
 }
 state.revision++
 return current
}

export function setExplorationClosing(state,closing){
 state.exploration.closing=closing||null
 state.exploration.completed=Boolean(closing)
 state.exploration.active=false
 state.revision++
}

// Build effective log passed to interpret(), applying non-destructive topic revisions cleanly.
export function effectiveLog(state){
 const out=[]
 const replacedTopics=new Set(Object.keys(state.revisions).map(Number))
 for(const u of state.utterances){
  if(!replacedTopics.has(u.n))out.push(u)
 }
 for(const topicIndex of [...replacedTopics].sort((a,b)=>a-b)){
  const rev=state.revisions[topicIndex]
  out.push({n:topicIndex,k:'open',q:'',a:rev.text||'skip'})
  out.push({n:topicIndex,k:'close',q:'Is there anything else that you think is important to tell me about your '+topics[topicIndex]+'?',a:'No.'})
 }
 return out
}

export function evaluateSession(state){
 const log=effectiveLog(state)
 const crisis=checkSessionCrisis(log)
 const result=interpret(log,[],{
  rejectedClaims:[...state.rejectedClaims],
  rejectedThemes:[...state.rejectedThemes]
 })

 // Build provenance-tracked facts array (current + superseded)
 const facts=[]
 topics.forEach((topic,idx)=>{
  const origUtterances=state.utterances.filter(u=>u.n===idx)
  const rev=state.revisions[idx]
  if(rev){
   for(const u of origUtterances){
    facts.push({id:`f-sup-${u.id}`,topic,utteranceId:u.id,quote:u.a,status:'superseded'})
   }
   facts.push({id:`f-${rev.id}`,topic,utteranceId:rev.id,quote:rev.text,status:rev.text?'current':'absent'})
  }else if(result.sceneText[idx]){
   facts.push({
    id:`f-${topic}`,
    topic,
    utteranceId:origUtterances[0]?.id||null,
    quote:result.sceneText[idx],
    status:'current'
   })
  }
 })

 return {
  ...result,
  crisis,
  facts,
  utterances:state.utterances,
  associations:[...state.associations],
  rejectedClaims:[...state.rejectedClaims],
  rejectedThemes:[...state.rejectedThemes],
  rejectedTerms:[...state.rejectedTerms],
  exploration:{
   ...state.exploration,
   turns:state.exploration.turns.map(t=>({...t}))
  },
  hasRejections:state.rejectedClaims.size>0||state.rejectedTerms.size>0
 }
}
