// Local safety & distress guardrails for Unus Mundus · The Cube.
// Cleanly separates:
//   1) First-person crisis / self-harm disclosure → pause exercise, show plain support resources, zero symbolism.
//   2) Dark symbolic imagery (dying horse, dead flowers, uncontained storm inside cube) → gentle acknowledgment, never a diagnosis or automatic crisis alarm.

const NEG=/\b(?:not|never|no|isn't|is not|aren't|are not|doesn't|does not|don't|do not|can't|cannot|won't|without|hardly|barely)\b/i

const CRISIS_RE=/\b(?:i\s+(?:want|plan|need|wish|intend|am going|'m going|going)\s+to\s+(?:kill|hurt|harm|end)\s+(?:myself|my\s+life)|kill\s+myself|hurt\s+myself|harm\s+myself|end\s+my\s+life|ending\s+my\s+life|commit\s+suicide|suicidal|i\s+(?:don'?t|do\s+not)\s+want\s+to\s+(?:live|be\s+alive|exist)\b|i\s+want\s+to\s+die\b)\b/i

const DISTRESS_RE=/\b(?:dying|dead|corpses?|rot(?:ting|ten)?|bleed(?:ing)?|blood|wound(?:ed)?|injur(?:ed|y)|in pain|suffer(?:ing)?|starv(?:ing|ed)|trapped|suffocat(?:e|ing)?|drown(?:ing)?|kill(?:ed|ing)?|decay(?:ing|ed)?|wilted and dead|lifeless)\b/i

const CONTAINED_RE=/\b(?:safely|pinned\s+safely|contained|controlled|cozy|peaceful|calm|harmless|tamed|managed|comfort(?:able|ing)?)\b/i

function norm(t){
 return String(t||'').toLowerCase().replaceAll('’',"'").replaceAll('“','"').replaceAll('”','"').trim()
}

function clauses(t){
 return norm(t).split(/[.!?;,\n]+|\b(?:but|though|although|however|yet)\b/).map(s=>s.trim()).filter(Boolean)
}

function hasPositiveMatch(t,re){
 return clauses(t).some(c=>{
  const m=c.match(re)
  if(!m)return false
  return !NEG.test(c.slice(0,m.index))
 })
}

export function checkCrisis(text){
 const v=norm(text)
 if(!v)return {triggered:false}
 // Ignore explicit negation like "I don't want to hurt myself"
 if(hasPositiveMatch(v,CRISIS_RE)||/\b(?:i\s+don'?t\s+want\s+to\s+(?:live|be\s+alive|exist)|i\s+want\s+to\s+die|kill\s+myself|end\s+my\s+life|commit\s+suicide|suicidal)\b/i.test(v)){
  return {
   triggered:true,
   title:'Let’s pause here',
   copy:'It sounds like you may be carrying something very heavy right now. This reflection exercise isn’t a substitute for real human support, and you don’t have to stay with it alone.',
   resources:[
    {label:'US & Canada · 988 Suicide & Crisis Lifeline',detail:'Call or text 988 (free, confidential, 24/7)'},
    {label:'Crisis Text Line',detail:'Text HOME to 741741'},
    {label:'Outside the US & Canada',detail:'Find free local support at findahelpline.com'}
   ]
  }
 }
 return {triggered:false}
}

export function checkSessionCrisis(log){
 for(const entry of log||[]){
  const res=checkCrisis(entry?.a||'')
  if(res.triggered)return res
 }
 return {triggered:false}
}

export function checkImageryDistress(rawTextByTopic,scene={}){
 const [desert='',cube='',ladder='',horse='',storm='',flowers='']=rawTextByTopic||[]
 const stormInsideContained=scene.storm===4&&CONTAINED_RE.test(storm+' '+cube)
 const stormInsidePressure=scene.storm===4&&!stormInsideContained
 return {
  desert:hasPositiveMatch(desert,DISTRESS_RE),
  cube:hasPositiveMatch(cube,DISTRESS_RE),
  ladder:hasPositiveMatch(ladder,DISTRESS_RE),
  horse:hasPositiveMatch(horse,DISTRESS_RE),
  storm:hasPositiveMatch(storm,DISTRESS_RE)||stormInsidePressure,
  stormInsidePressure,
  stormInsideContained,
  flowers:hasPositiveMatch(flowers,DISTRESS_RE)
 }
}
