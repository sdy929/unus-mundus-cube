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
  if (cube.support === 'ground') tags.add('cube.base.ground')
  if (cube.support === 'floating') tags.add('cube.base.floating')
  if (cube.support === 'hill') tags.add('cube.base.hill')
  if (cube.support === 'pedestal') tags.add('cube.base.pedestal')
  if (cube.support === 'hollow') tags.add('cube.base.hollow')
  if (cube.support === 'pyramid') tags.add('cube.base.pyramid')

  if (cube.contact === 'flat') tags.add('cube.touch.flat')
  if (cube.contact === 'edge') tags.add('cube.touch.edge')
  if (cube.contact === 'point') tags.add('cube.touch.point')
  if (cube.horizonBisected) tags.add('cube.horizon-bisected')
  if (cube.interiorEmphasized) tags.add('cube.interior.emphasized')
  if (cube.size) tags.add(`cube.size.${cube.size}`)
  if (cube.distance) tags.add(`cube.distance.${cube.distance}`)
  if (cube.materialFamily) tags.add(`cube.material.${cube.materialFamily}`)
  if (cube.mobility) tags.add(`cube.mobility.${cube.mobility}`)

  const desert = extracted.desert || {}
  if (desert.terrain) tags.add(`desert.${desert.terrain}`)
  if (desert.bare) tags.add('desert.bare')
  if (desert.cacti) tags.add('desert.cacti')
  if (desert.palms) tags.add('desert.palms')
  if (desert.water) tags.add('desert.water')
  if (desert.time) tags.add('desert.time')

  const ladder = extracted.ladder || {}
  if (ladder.position) tags.add(`ladder.pos.${ladder.position}`)
  if (ladder.materialFamily) tags.add(`ladder.material.${ladder.materialFamily}`)
  if (ladder.materialVsCube) tags.add(`ladder.material.${ladder.materialVsCube}`)
  if (ladder.relativeHeight) tags.add(`ladder.height.${ladder.relativeHeight}`)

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

export function retrieveCatalogEntries(extracted = {}, { maxEntries = 14, rejectedThemes = [] } = {}) {
  const activeTags = new Set(deriveTagsFromExtraction(extracted))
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
