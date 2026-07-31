// Sub-topic checklists per category, used to steer question generation away
// from repeatedly landing on the same handful of "obvious" facts. Each
// subtopic has keywords used to estimate how well it's already covered by
// existing questions (see pickSubtopics) — no persistent state needed, since
// coverage is derived fresh from the DB every run.

export type Subtopic = { name: string; keywords: string[] }

export const SUBTOPICS: Record<string, Subtopic[]> = {
  rules_of_road: [
    { name: 'crossing situations', keywords: ['crossing situation', 'crosses your'] },
    { name: 'overtaking', keywords: ['overtak'] },
    { name: 'head-on situations', keywords: ['head-on', 'head on situation'] },
    { name: 'sound signals', keywords: ['sound signal', 'blast'] },
    { name: 'restricted visibility', keywords: ['restricted visibility', 'fog'] },
    { name: 'narrow channels', keywords: ['narrow channel'] },
    { name: 'traffic separation schemes', keywords: ['traffic separation', 'tss'] },
    { name: 'lights and shapes', keywords: ['light', 'shape', 'ball', 'cone', 'diamond'] },
    { name: 'anchoring rules', keywords: ['anchor'] },
    { name: 'vessel priority hierarchy', keywords: ['not under command', 'restricted in ability', 'constrained by draft'] },
  ],
  basic_navigation: [
    { name: 'chart symbols', keywords: ['chart symbol', 'sounding', 'drying height'] },
    { name: 'compass variation/deviation', keywords: ['variation', 'deviation', 'magnetic'] },
    { name: 'buoyage systems', keywords: ['buoy', 'iala', 'cardinal', 'lateral mark'] },
    { name: 'distance/speed/time', keywords: ['speed', 'distance', 'knot'] },
    { name: 'GPS and waypoints', keywords: ['gps', 'waypoint', 'chartplotter'] },
    { name: 'points of sail', keywords: ['point of sail', 'close hauled', 'beam reach', 'broad reach'] },
  ],
  safety_basics: [
    { name: 'distress signals', keywords: ['mayday', 'distress signal', 'pan pan', 'securite'] },
    { name: 'life jackets and PFDs', keywords: ['life jacket', 'pfd', 'buoyancy aid'] },
    { name: 'flares and EPIRBs', keywords: ['flare', 'epirb'] },
    { name: 'life rafts', keywords: ['liferaft', 'life raft'] },
    { name: 'VHF radio procedure', keywords: ['vhf', 'channel 16', 'radio'] },
    { name: 'fire safety', keywords: ['fire', 'extinguisher'] },
  ],
  weather_basics: [
    { name: 'Beaufort scale', keywords: ['beaufort'] },
    { name: 'sea and land breeze', keywords: ['sea breeze', 'land breeze'] },
    { name: 'fronts and cloud sequences', keywords: ['front', 'cirrus', 'cumulonimbus', 'cloud'] },
    { name: 'barometric pressure trends', keywords: ['pressure', 'barometer', 'hpa'] },
    { name: 'reading forecasts', keywords: ['forecast', 'shipping forecast'] },
  ],
  coastal_navigation: [
    { name: 'tides (springs/neaps)', keywords: ['spring tide', 'neap tide', 'tidal range'] },
    { name: 'rule of twelfths', keywords: ['twelfth'] },
    { name: 'pilotage and transits', keywords: ['pilotage', 'transit', 'leading line'] },
    { name: 'running fixes and bearings', keywords: ['running fix', 'bearing', 'line of position'] },
    { name: 'dead reckoning', keywords: ['dead reckoning', 'leeway'] },
    { name: 'tidal streams', keywords: ['tidal stream', 'tidal current'] },
  ],
  engine_maintenance: [
    { name: 'cooling systems', keywords: ['cooling', 'impeller', 'seacock', 'overheat'] },
    { name: 'fuel systems', keywords: ['fuel', 'bleed', 'diesel bug'] },
    { name: 'electrical systems', keywords: ['alternator', 'battery', 'voltage'] },
    { name: 'zincs and corrosion', keywords: ['zinc', 'anode', 'corrosion'] },
    { name: 'starting failures', keywords: ["won't start", 'no-start', 'cranks'] },
  ],
  advanced_weather: [
    { name: 'tropical cyclones', keywords: ['tropical', 'cyclone', 'hurricane', 'dangerous quadrant', 'dangerous semicircle'] },
    { name: 'frontal systems and occlusion', keywords: ['occlu', 'secondary depression'] },
    { name: 'weather routing and grib files', keywords: ['grib', 'weather routing'] },
    { name: 'synoptic charts', keywords: ['synoptic'] },
    { name: 'instability indices', keywords: ['k-index', 'instability', 'convective'] },
    { name: 'explosive cyclogenesis', keywords: ['cyclogenesis', 'bomb'] },
  ],
  passage_planning: [
    { name: 'SOLAS voyage planning', keywords: ['solas'] },
    { name: 'watch systems', keywords: ['watch system', 'watch schedule'] },
    { name: 'fuel/provisioning margins', keywords: ['fuel margin', 'provisioning'] },
    { name: 'customs and immigration', keywords: ['customs', 'immigration'] },
    { name: 'traffic separation crossing', keywords: ['traffic separation', 'tss'] },
    { name: 'tidal gates', keywords: ['tidal gate'] },
  ],
  emergency_procedures: [
    { name: 'man overboard recovery', keywords: ['man overboard', 'mob', 'williamson', 'quick stop'] },
    { name: 'abandon ship sequence', keywords: ['abandon ship'] },
    { name: 'flooding and dewatering', keywords: ['flooding', 'dewater', 'bilge'] },
    { name: 'fire fighting at sea', keywords: ['fire fighting', 'extinguisher'] },
    { name: 'mayday relay', keywords: ['mayday relay'] },
    { name: 'medical emergencies', keywords: ['medical', 'first aid'] },
  ],
  celestial_navigation: [
    { name: 'sun sights and noon sight', keywords: ['noon sight', 'sun sight', 'meridian passage'] },
    { name: 'the intercept method', keywords: ['intercept method', 'marcq'] },
    { name: 'sextant corrections (dip, refraction)', keywords: ['dip', 'refraction', 'semi-diameter', 'parallax'] },
    { name: 'star sights', keywords: ['star sight'] },
    { name: 'the nautical almanac', keywords: ['almanac', 'gha', 'declination'] },
    { name: 'sight reduction and fix plotting', keywords: ['sight reduction', 'fix plot'] },
  ],
  heavy_weather_tactics: [
    { name: 'heaving to', keywords: ['heaving to', 'heave to', 'hove to'] },
    { name: 'lying ahull', keywords: ['lying ahull'] },
    { name: 'running before / broaching', keywords: ['running before', 'broach', 'pitchpol'] },
    { name: 'drogues and warps', keywords: ['drogue', 'warps', 'jordan series'] },
    { name: 'sea anchors', keywords: ['sea anchor'] },
    { name: 'storm sails', keywords: ['storm trysail', 'storm jib'] },
  ],
  ocean_racing: [
    { name: 'IRC/ORC rating systems', keywords: ['irc', 'orc', 'rating', 'handicap'] },
    { name: 'VMG and sail trim', keywords: ['vmg', 'sail trim'] },
    { name: 'weather routing strategy', keywords: ['weather routing', 'grib'] },
    { name: 'watch systems in racing', keywords: ['watch system'] },
    { name: 'offshore safety requirements', keywords: ['safety regulation', 'jackline', 'ais beacon'] },
  ],
}

// Which reference file(s) (in ./reference, without extension) ground each category.
export const REFERENCE_FILES: Record<string, string[]> = {
  rules_of_road: ['colregs'],
  basic_navigation: ['navigation'],
  safety_basics: ['safety-emergency'],
  weather_basics: ['weather'],
  coastal_navigation: ['navigation'],
  engine_maintenance: ['engine'],
  advanced_weather: ['weather'],
  passage_planning: ['passage-planning', 'colregs'],
  emergency_procedures: ['safety-emergency'],
  celestial_navigation: ['celestial'],
  heavy_weather_tactics: ['heavy-weather'],
  ocean_racing: ['racing'],
}

/** Pick the `n` least-covered subtopics for a category, based on existing question texts. */
export function pickSubtopics(category: string, existingTexts: string[], n = 2): string[] {
  const subtopics = SUBTOPICS[category] ?? []
  if (subtopics.length === 0) return []
  const lowerTexts = existingTexts.map((t) => t.toLowerCase())
  const counts = subtopics.map((st) => ({
    name: st.name,
    count: lowerTexts.filter((t) => st.keywords.some((k) => t.includes(k))).length,
  }))
  counts.sort((a, b) => a.count - b.count)
  return counts.slice(0, n).map((c) => c.name)
}
