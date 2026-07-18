import { PrismaClient } from '@prisma/client'
import crypto from 'node:crypto'

const prisma = new PrismaClient()

function checksum(text: string, options: string[], correctIndex: number): string {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify({ text, options, correctIndex }))
    .digest('hex')
}

const questions = [
  // ── DECKHAND: Rules of Road ──────────────────────────────────────────────
  {
    text: 'Under COLREGS, which vessel is the "stand-on" vessel when a sailing vessel and a power-driven vessel meet in open water?',
    options: ['The power-driven vessel', 'The sailing vessel', 'The vessel on the starboard tack', 'The faster vessel'],
    correctIndex: 1,
    explanation: 'Rule 18 gives way vessels a hierarchy: power-driven vessels must give way to sailing vessels (unless the sailing vessel is overtaking). The sailing vessel stands on.',
    difficulty: 'deckhand',
    category: 'rules_of_road',
  },
  {
    text: 'A vessel at anchor in daylight should display which shape?',
    options: ['A cone, point downward', 'A black ball', 'A diamond', 'A cylinder'],
    correctIndex: 1,
    explanation: 'COLREGS Rule 30: a vessel at anchor exhibits one black ball in the forepart of the vessel during daylight hours.',
    difficulty: 'deckhand',
    category: 'rules_of_road',
  },
  {
    text: 'The "give-way" vessel must take early and substantial action. Which action is NOT an acceptable manoeuvre?',
    options: ['Alter course to starboard', 'Slow down significantly', 'Stop and wait', 'Alter course to port across the bow of the stand-on vessel'],
    correctIndex: 3,
    explanation: 'Crossing ahead of the stand-on vessel is dangerous and forbidden. The give-way vessel should alter to starboard, slow down, or stop — never cut across the bow.',
    difficulty: 'deckhand',
    category: 'rules_of_road',
  },
  // ── DECKHAND: Basic Navigation ───────────────────────────────────────────
  {
    text: 'On a nautical chart, what does a sounding figure in brackets, e.g. (5), indicate?',
    options: ['Depth at chart datum', 'Depth that covers and uncovers', 'A drying height above chart datum', 'An obstruction depth'],
    correctIndex: 2,
    explanation: 'Bracketed soundings denote drying heights — the height above chart datum to which the feature dries at low water. Underlined figures also indicate drying heights on older charts.',
    difficulty: 'deckhand',
    category: 'basic_navigation',
  },
  {
    text: 'True bearing 045° converted to magnetic bearing when variation is 3°W is:',
    options: ['042°M', '048°M', '045°M', '038°M'],
    correctIndex: 1,
    explanation: 'To convert True to Magnetic, apply variation: Mag = True + West variation (or − East). 045° + 3°W = 048°M. Memory aid: "Variation West, Magnetic Best (add)."',
    difficulty: 'deckhand',
    category: 'basic_navigation',
  },
  {
    text: 'What is the purpose of a waypoint in GPS navigation?',
    options: [
      'A point where the anchor should be dropped',
      'A pre-programmed geographic position used to define a route',
      'The point of maximum tidal flow',
      'A mandatory reporting position for VHF radio',
    ],
    correctIndex: 1,
    explanation: 'A waypoint is a specific latitude/longitude stored in the GPS. Connecting waypoints defines a route. They are not mandatory reporting positions, though some areas require radio check-ins at known waypoints.',
    difficulty: 'deckhand',
    category: 'basic_navigation',
  },
  // ── DECKHAND: Safety Basics ──────────────────────────────────────────────
  {
    text: 'What is the correct MAYDAY call structure on VHF Channel 16?',
    options: [
      'MAYDAY × 3, ship name × 3, position, nature of distress, persons on board, any other info',
      'PAN PAN × 3, ship name × 1, position, nature of distress',
      'MAYDAY × 1, ship name × 1, position, heading, speed',
      'SECURITE × 3, ship name × 3, position, hazard description',
    ],
    correctIndex: 0,
    explanation: 'GMDSS MAYDAY format: MAYDAY spoken three times; THIS IS + vessel name × 3; MAYDAY + name × 1; position; nature of distress; number of persons; any useful information; OVER.',
    difficulty: 'deckhand',
    category: 'safety_basics',
  },
  {
    text: 'A Type I life jacket is designed for:',
    options: [
      'Calm inland waters only',
      'Offshore and rough seas where rescue may be delayed',
      'Racing dinghies',
      'Children under 12',
    ],
    correctIndex: 1,
    explanation: 'Type I (offshore) life jackets provide the highest buoyancy (≥100N) and are designed to turn an unconscious person face-up in rough open water where rescue may be slow.',
    difficulty: 'deckhand',
    category: 'safety_basics',
  },
  // ── DAY SKIPPER: Weather Basics ──────────────────────────────────────────
  {
    text: 'An approaching warm front typically brings what sequence of cloud types?',
    options: [
      'Cumulus → Cumulonimbus → Clear skies',
      'Cirrus → Cirrostratus → Altostratus → Nimbostratus',
      'Stratus → Fog → Nimbostratus',
      'Altocumulus → Cirrus → Clear',
    ],
    correctIndex: 1,
    explanation: 'Warm front approach: high cirrus appears 24–36 h ahead, thickening to cirrostratus (halo), then altostratus (sun dimmed), then nimbostratus with steady rain. Barometric pressure falls steadily throughout.',
    difficulty: 'day_skipper',
    category: 'weather_basics',
  },
  {
    text: 'Buys Ballot\'s Law states that in the Northern Hemisphere, if you stand with the wind on your back:',
    options: [
      'Low pressure is on your left',
      'Low pressure is on your right',
      'High pressure is on your left',
      'Wind always backs with altitude',
    ],
    correctIndex: 0,
    explanation: 'Buys Ballot\'s Law: stand with the wind at your back in the Northern Hemisphere — low pressure is to your left (roughly 10° offset for surface friction). In the Southern Hemisphere it is to your right.',
    difficulty: 'day_skipper',
    category: 'weather_basics',
  },
  // ── DAY SKIPPER: Coastal Navigation ─────────────────────────────────────
  {
    text: 'A running fix is obtained by:',
    options: [
      'Two simultaneous cross-bearings on different objects',
      'A single bearing transferred along the course steered and crossed with a later bearing',
      'GPS and radar bearings combined',
      'Dead reckoning from last known position',
    ],
    correctIndex: 1,
    explanation: 'When only one landmark is visible, take a bearing, advance (transfer) that LOP along the course and distance made good, then take a second bearing on the same or different object. The intersection is the running fix.',
    difficulty: 'day_skipper',
    category: 'coastal_navigation',
  },
  {
    text: 'What is leeway, and how does it affect the course to steer?',
    options: [
      'Current drift; add it to the true course',
      'The leeward angle a vessel is pushed sideways by wind; applied to the water track to find the course through the water',
      'The compass deviation at the helm',
      'Tidal stream rate expressed in degrees',
    ],
    correctIndex: 1,
    explanation: 'Leeway is the angular difference between the heading (course steered) and the actual path through the water, caused by wind pressure on hull and rig. To compensate, head slightly upwind of the desired water track.',
    difficulty: 'day_skipper',
    category: 'coastal_navigation',
  },
  // ── DAY SKIPPER: Engine Maintenance ─────────────────────────────────────
  {
    text: 'Before starting a marine diesel engine, what is the most critical check to prevent overheating?',
    options: [
      'Check transmission fluid level',
      'Confirm the raw-water seacock is open and the impeller is serviceable',
      'Bleed the fuel system',
      'Check alternator belt tension',
    ],
    correctIndex: 1,
    explanation: 'Marine diesel engines are raw-water cooled. A closed seacock or failed impeller starves the heat exchanger instantly, causing catastrophic overheating within minutes. This check is non-negotiable before every start.',
    difficulty: 'day_skipper',
    category: 'engine_maintenance',
  },
  {
    text: 'A diesel engine repeatedly fails to start but turns over freely. The most likely cause is:',
    options: [
      'Flat battery',
      'Air in the fuel system',
      'Overheated glow plugs',
      'Hydraulic lock in a cylinder',
    ],
    correctIndex: 1,
    explanation: "Diesel engines are compression-ignition; air in the fuel lines prevents fuel delivery. Bleed the system per the manufacturer's procedure. A flat battery would cause slow or no cranking, not free rotation.",
    difficulty: 'day_skipper',
    category: 'engine_maintenance',
  },
  // ── COASTAL SKIPPER: Advanced Weather ───────────────────────────────────
  {
    text: 'A "secondary depression" typically develops:',
    options: [
      'Inside the warm sector of a mature depression',
      'On the cold front or at the tip of the occluded front of a primary low',
      'Over warm sea surface temperatures only',
      'Only in tropical latitudes',
    ],
    correctIndex: 1,
    explanation: 'Secondary lows form along the frontal wave, most commonly at the tip of an occlusion or on the cold front. They can deepen rapidly and are notoriously difficult to forecast — a key hazard for coastal skippers.',
    difficulty: 'coastal_skipper',
    category: 'advanced_weather',
  },
  {
    text: 'When does a "K-index" above 35 indicate significant risk in offshore passage planning?',
    options: [
      'High probability of fog formation',
      'High probability of thunderstorm and convective activity',
      'Gale-force gradient winds',
      'Rapid pressure falls below 980 hPa',
    ],
    correctIndex: 1,
    explanation: 'The K-index measures atmospheric moisture and instability. Values > 35 indicate a high potential for thunderstorms and convective activity — a serious concern for sailors due to lightning, waterspouts, and sudden squalls.',
    difficulty: 'coastal_skipper',
    category: 'advanced_weather',
  },
  // ── COASTAL SKIPPER: Passage Planning ───────────────────────────────────
  {
    text: 'Under SOLAS V, which vessels are required to carry out voyage planning?',
    options: [
      'Only vessels over 500 GT on international voyages',
      'All vessels, including recreational craft',
      'Commercial vessels over 24m LOA only',
      'Passenger vessels with more than 12 passengers',
    ],
    correctIndex: 1,
    explanation: 'SOLAS Chapter V Regulation 34 requires all vessels — including small recreational craft — to plan their voyages, taking account of weather, tides, hazards, and rescue services. The level of detail scales with passage complexity.',
    difficulty: 'coastal_skipper',
    category: 'passage_planning',
  },
  {
    text: 'When crossing a Traffic Separation Scheme (TSS), a vessel under COLREGS Rule 10 should:',
    options: [
      'Cross at a heading as close to 90° to the traffic flow as possible',
      'Follow the general direction of traffic flow',
      'Cross astern of all vessels in the lane',
      'Request permission from the VTS authority first',
    ],
    correctIndex: 0,
    explanation: 'Rule 10(c): a vessel crossing a TSS shall do so on a heading as nearly as practicable at right angles to the general direction of traffic flow. This minimises exposure time in the lane. Heading, not track, must be perpendicular.',
    difficulty: 'coastal_skipper',
    category: 'passage_planning',
  },
  // ── COASTAL SKIPPER: Emergency Procedures ────────────────────────────────
  {
    text: 'When a crew member falls overboard, which immediate action sequence is universally taught first?',
    options: [
      'Start engine, drop sails, call MAYDAY',
      'Shout "Man Overboard!", throw a life ring/dan buoy, designate a pointer, press MOB on GPS',
      'Tack immediately toward the victim',
      'Drop anchor to hold position',
    ],
    correctIndex: 1,
    explanation: 'Immediate priorities: alert crew, mark the position visually and on GPS (MOB button), keep eyes on the person at all times, deploy flotation. Returning to the person safely is the next phase — method depends on conditions.',
    difficulty: 'coastal_skipper',
    category: 'emergency_procedures',
  },
  {
    text: 'When abandoning ship, the correct sequence is:',
    options: [
      'Launch liferaft, inflate immediately below the vessel, board from the deck',
      'Don lifejackets and immersion suits, deploy liferaft, board at water level, take EPIRB and grab bag, activate EPIRB when clear',
      'Call MAYDAY, inflate liferaft inside the vessel, exit via companionway',
      'Secure all hatches, board liferaft, then call MAYDAY',
    ],
    correctIndex: 1,
    explanation: 'Never board a liferaft from height — capsize risk. Don survival gear first. Board at sea level. Take EPIRB, SART, water, and grab bag. Activate EPIRB when clear of the sinking vessel to avoid suction risk.',
    difficulty: 'coastal_skipper',
    category: 'emergency_procedures',
  },
  // ── OCEAN MASTER: Celestial Navigation ───────────────────────────────────
  {
    text: 'In celestial navigation, what is the "Intercept Method" (Marcq St-Hilaire method)?',
    options: [
      'A method of correcting compass errors using Polaris',
      'A method comparing the calculated altitude (Hc) with the observed altitude (Ho) to plot a Line of Position',
      'A technique for measuring lunar distances',
      'A method for finding local apparent noon exactly',
    ],
    correctIndex: 1,
    explanation: 'The intercept method: compute Hc (calculated altitude) for an Assumed Position; compare with Ho (sextant observed altitude). The difference (intercept) in nautical miles, plotted toward or away from the body\'s azimuth, gives the Line of Position.',
    difficulty: 'ocean_master',
    category: 'celestial_navigation',
  },
  {
    text: 'The dip correction applied to a sextant altitude is:',
    options: [
      'Added to the sextant altitude to get apparent altitude',
      'Subtracted from sextant altitude to correct for the observer\'s height of eye above sea level',
      'Applied only when observing the moon',
      'A correction for atmospheric refraction near the horizon',
    ],
    correctIndex: 1,
    explanation: 'Dip is always subtracted. It corrects for the depression of the visible horizon caused by the observer\'s height of eye. Dip (arcminutes) ≈ 1.76 × √height(metres). It is always a negative correction.',
    difficulty: 'ocean_master',
    category: 'celestial_navigation',
  },
  // ── OCEAN MASTER: Heavy Weather Tactics ──────────────────────────────────
  {
    text: 'Running before a severe storm under bare poles, a skipper notices the vessel is becoming difficult to steer and is broaching. The recommended tactic is:',
    options: [
      'Deploy a sea anchor from the bow to hold the heading',
      'Stream warps or a drogue from the stern to slow the vessel and improve directional stability',
      'Increase engine revs to maintain steerage',
      'Heave to immediately',
    ],
    correctIndex: 1,
    explanation: 'Streaming warps or a purpose-built drogue (e.g., Jordan Series Drogue) from the stern slows the vessel, keeps it aligned with seas, and dramatically reduces broaching risk. A bow sea anchor in running conditions risks pitchpoling.',
    difficulty: 'ocean_master',
    category: 'heavy_weather_tactics',
  },
  {
    text: 'The "dangerous quadrant" of a tropical revolving storm (TRS) in the Northern Hemisphere is:',
    options: [
      'The left/port side forward quadrant, because winds are strongest there',
      'The right/starboard forward quadrant, because wind and forward motion of the storm combine to produce the highest wind speeds and the storm curves toward that side',
      'Directly ahead of the storm centre',
      'The rear quadrant where the eye wall collapses',
    ],
    correctIndex: 1,
    explanation: 'In the Northern Hemisphere TRS, the right (starboard) forward quadrant is dangerous: storm-forward motion adds to rotational wind speed, seas are steeper, and the navigable semicircle curves away while the dangerous semicircle curves toward you.',
    difficulty: 'ocean_master',
    category: 'heavy_weather_tactics',
  },
  // ── OCEAN MASTER: Advanced Meteorology ───────────────────────────────────
  {
    text: 'A vessel observes a barometric pressure fall of more than 1 hPa per hour sustained over three hours. This indicates:',
    options: [
      'A stable high-pressure system building',
      'A vigorous deepening depression; issue a strong wind watch and prepare for deteriorating conditions',
      'Diurnal pressure variation — no action required',
      'Instrument error — recalibrate the barometer',
    ],
    correctIndex: 1,
    explanation: 'Rapid falls > 1 hPa/h (24 hPa/day) signal an intensifying depression. Meteorological agencies define "explosive cyclogenesis" (bomb) at ≥24 hPa/24h. Any fall > 3 hPa/3h warrants immediate heavy-weather preparation.',
    difficulty: 'ocean_master',
    category: 'advanced_weather',
  },
  {
    text: 'The "Beaufort Scale" force 8 corresponds to which wind speed range and sea state description?',
    options: [
      '28–33 knots, rough seas with wave heights 2.5–4m',
      '34–40 knots, very rough to high seas, moderately high waves',
      '41–47 knots, high to very high seas, very high waves',
      '22–27 knots, rough seas, scattered whitecaps',
    ],
    correctIndex: 1,
    explanation: 'Beaufort 8 (Gale): 34–40 knots. Sea state: moderately high waves of greater length, edges of crests begin to break into spindrift, foam in well-marked streaks. This is when most offshore sailors reef heavily.',
    difficulty: 'ocean_master',
    category: 'advanced_weather',
  },
]

async function main() {
  console.log('Seeding question bank...')

  for (const q of questions) {
    const sc = checksum(q.text, q.options, q.correctIndex)
    const options = q.options.map((text, id) => ({ id, text }))

    await prisma.question.upsert({
      where: { sourceChecksum: sc },
      update: {},
      create: {
        text: q.text,
        options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        difficulty: q.difficulty as any,
        category: q.category as any,
        isPremium: ['celestial_navigation', 'heavy_weather_tactics', 'ocean_racing', 'advanced_weather'].includes(q.category),
        validatedBy: 'seed_v1',
        sourceChecksum: sc,
      },
    })
  }

  console.log(`Seeded ${questions.length} questions.`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
