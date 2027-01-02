// Deterministic tag-based catalog retriever for Phase 2 server synthesis.
// Pulls from server-only api/_catalog/pack.mjs (which already excludes policy:"never" entries).
// Always includes core methodology rules, ranks cross-element interactions first,
// then cube archetype/subtypes, then notable details, and caps total entries.
import { CATALOG_PACK } from '../_catalog/pack.mjs'

const ALWAYS_INCLUDE_IDS = [
  'method.participant-authority',
  'method.context-principle',
  'method.temporal-snapshot',
  'whole.magnetic-field',
  'whole.uniqueness'
]

function entryTierScore(id) {
  if (id.startsWith('interaction.')) return 40
  if (id.startsWith('cube.pos.') || id.startsWith('cube.subtype.')) return 32
  if (id.startsWith('storm.location.inside-cube') || id.startsWith('flowers.place.eaten-by-horse')) return 34
  if (id.startsWith('storm.effect.') || id.startsWith('ladder.pos.bridge')) return 28
  if (id.startsWith('desert.') || id.startsWith('cube.') || id.startsWith('ladder.') || id.startsWith('horse.') || id.startsWith('storm.') || id.startsWith('flowers.')) return 18
  return 10
}

export function deriveTagsFromExtraction(extracted = {}) {
  const tags = new Set()
  for (const t of extracted.tags || []) {
    if (typeof t === 'string' && t.trim()) tags.add(t.trim())
  }

  const cube = extracted.cube || {}
  const sup = String(cube.support || '').toLowerCase()
  if (sup === 'ground' || sup === 'grounded' || sup === 'sand' || sup === 'earth') tags.add('cube.base.ground')
  if (sup === 'floating' || sup === 'float' || sup === 'hovering' || sup === 'suspended' || sup === 'air') tags.add('cube.base.floating')
  if (sup === 'hill' || sup === 'elevated' || sup === 'dune' || sup === 'rise') tags.add('cube.base.hill')
  if (sup === 'pedestal' || sup === 'column' || sup === 'pillar') tags.add('cube.base.pedestal')
  if (sup === 'hollow' || sup === 'cavity' || sup === 'sunken' || sup === 'pool') tags.add('cube.base.hollow')
  if (sup === 'pyramid' || sup === 'buried') tags.add('cube.base.pyramid')

  const con = String(cube.contact || '').toLowerCase()
  if (con === 'flat' || con === 'face' || con === 'bottom') tags.add('cube.touch.flat')
  if (con === 'edge') tags.add('cube.touch.edge')
  if (con === 'point' || con === 'corner') tags.add('cube.touch.point')
  if (cube.horizonBisected) tags.add('cube.horizon-bisected')
  if (cube.interiorEmphasized) tags.add('cube.interior.emphasized')
  if (cube.size) tags.add(`cube.size.${String(cube.size).toLowerCase()}`)
  if (cube.distance) tags.add(`cube.distance.${String(cube.distance).toLowerCase()}`)
  if (cube.materialFamily) {
    const mat = String(cube.materialFamily).toLowerCase()
      .replace(/^wooden$/, 'wood').replace(/^metallic$/, 'metal')
    tags.add(`cube.material.${mat}`)
  }
  if (cube.mobility) tags.add(`cube.mobility.${String(cube.mobility).toLowerCase()}`)
  for (const sub of cube.subtypes || []) {
    if (typeof sub === 'string' && sub.trim()) tags.add(`cube.subtype.${sub.trim().toLowerCase()}`)
  }

  const desert = extracted.desert || {}
  if (desert.terrain) tags.add(`desert.${String(desert.terrain).toLowerCase()}`)
  if (desert.bare) tags.add('desert.bare')
  if (desert.cacti) tags.add('desert.cacti')
  if (desert.palms) tags.add('desert.palms')
  if (desert.water) tags.add('desert.water')
  if (desert.time) tags.add('desert.time')

  const ladder = extracted.ladder || {}
  if (ladder.absent) tags.add('ladder.absent')
  if (ladder.position) tags.add(`ladder.pos.${String(ladder.position).toLowerCase()}`)
  if (ladder.isBridge) tags.add('ladder.pos.bridge')
  if (ladder.materialFamily) {
    const lmat = String(ladder.materialFamily).toLowerCase()
      .replace(/^wooden$/, 'wood').replace(/^metallic$/, 'metal')
    tags.add(`ladder.material.${lmat}`)
  }
  if (ladder.materialVsCube) tags.add(`ladder.material.${String(ladder.materialVsCube).toLowerCase()}`)
  if (ladder.relativeHeight) tags.add(`ladder.height.${String(ladder.relativeHeight).toLowerCase()}`)

  const horse = extracted.horse || {}
  if (horse.absent) tags.add('horse.absent')
  if (horse.tack) tags.add(`horse.tack.${horse.tack}`)
  for (const act of horse.behaviors || []) tags.add(`horse.${act}`)

  const storm = extracted.storm || {}
  if (storm.absent) tags.add('storm.loc.absent')
  if (storm.location) tags.add(`storm.loc.${storm.location}`)
  if (storm.type) tags.add(`storm.type.${storm.type}`)
  for (const eff of storm.effects || []) tags.add(`storm.effect.${eff}`)

  const flowers = extracted.flowers || {}
  if (flowers.absent) tags.add('flowers.absent')
  if (flowers.placement) tags.add(`flowers.${flowers.placement}`)
  if (flowers.eatenByHorse) tags.add('horse.eats.flowers')

  return [...tags]
}

function deriveSafetyNetTags(sceneText = []) {
  const tags = []
  const [d = '', c = '', l = '', h = '', w = '', f = ''] = sceneText.map(s => String(s || '').toLowerCase())
  if (/\b(?:float|hover|suspend|mid-?air|in the air)\b/.test(c)) tags.push('cube.base.floating')
  else if (/\b(?:hollow|cavity|sunk|pool)\b/.test(c)) tags.push('cube.base.hollow')
  else if (/\bpyramid\b/.test(c)) tags.push('cube.base.pyramid')
  else if (/\b(?:pedestal|column|pillar)\b/.test(c)) tags.push('cube.base.pedestal')
  else if (/\b(?:hill|ridge|cliff)\b/.test(c)) tags.push('cube.base.hill')
  else if (/\b(?:sand|ground|flat|bank|earth|sitting|resting)\b/.test(c)) tags.push('cube.base.ground')

  if (/\b(?:flat|bottom|face)\b/.test(c)) tags.push('cube.touch.flat')
  if (/\b(?:corner|point)\b/.test(c)) tags.push('cube.touch.point')
  if (/\bedge\b/.test(c)) tags.push('cube.touch.edge')
  if (/\bglass\b/.test(c)) tags.push('cube.material.glass')
  if (/\b(?:stone|granite|marble|rock)\b/.test(c)) tags.push('cube.material.stone')
  if (/\b(?:metal|steel|iron|gold|silver|copper|titanium|aluminum)\b/.test(c)) tags.push('cube.material.metal')
  if (/\bwood(?:en)?\b/.test(c)) tags.push('cube.material.wood')

  if (/\bno ladder\b|\bwithout a ladder\b/.test(l)) tags.push('ladder.absent')
  else if (/\blean|against|reaches|connect/.test(l)) tags.push('ladder.pos.leaning')
  else if (/\bflat|lying|laid\b/.test(l)) tags.push('ladder.pos.lying-down')

  if (/\bno horse\b/.test(h)) tags.push('horse.absent')
  if (/\bgraz/.test(h)) tags.push('horse.grazing')
  if (/\bshelter/.test(h)) tags.push('horse.near-cube')

  if (/\bno storm\b/.test(w)) tags.push('storm.loc.absent')
  if (/\boverhead|above\b/.test(w)) tags.push('storm.loc.overhead')
  if (/\brain\b/.test(w)) tags.push('storm.type.rain')

  if (/\bno flowers?\b/.test(f)) tags.push('flowers.absent')
  if (/\bbloom|open|thriv/.test(f)) tags.push('storm.effect.bloom')
  if (/\bhorse\b[^.!?]{0,40}\beat/.test(f)) tags.push('horse.eats.flowers')
  if (/\bdunes?\b/.test(d)) tags.push('desert.dunes')
  if (/\bflat\b/.test(d)) tags.push('desert.flat')
  return tags
}

export function retrieveCatalogEntries(extracted = {}, { sceneText = [], maxEntries = 14, rejectedThemes = [] } = {}) {
  const activeTags = new Set([
    ...deriveTagsFromExtraction(extracted),
    ...deriveSafetyNetTags(sceneText)
  ])
  const rejectedSet = new Set((rejectedThemes || []).map(s => String(s).toLowerCase()))

  const core = ALWAYS_INCLUDE_IDS
    .map(id => CATALOG_PACK[id])
    .filter(Boolean)

  const scored = []
  for (const entry of Object.values(CATALOG_PACK)) {
    if (ALWAYS_INCLUDE_IDS.includes(entry.id)) continue
    if (entry.policy === 'never') continue
    if (rejectedSet.has(entry.id.toLowerCase())) continue

    const entryTags = entry.tags || []
    let hits = 0
    for (const tag of entryTags) {
      if (activeTags.has(tag)) hits++
    }
    if (hits === 0) continue

    const coverage = hits / entryTags.length
    // Require full tag match for multi-tag interaction rules when all tags are specific
    const score = entryTierScore(entry.id) + hits * 12 + Math.round(coverage * 15)
    scored.push({ entry, score, hits })
  }

  scored.sort((a, b) => b.score - a.score || b.hits - a.hits || a.entry.id.localeCompare(b.entry.id))

  const selected = scored.slice(0, maxEntries).map(x => x.entry)
  return {
    core,
    entries: selected,
    matchedTags: [...activeTags]
  }
}
