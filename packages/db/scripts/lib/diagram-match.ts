import type { DiagramId } from '@sailors-trivia/types'

// Keyword-based matcher against the 10 existing hand-authored diagrams
// (Design/diagrams/*.svg). DiagramId is a closed set — this is about
// maximizing reuse of what exists, not generating new diagram types.
// Order matters: first match wins, so more specific keywords are listed first.
const DIAGRAM_KEYWORDS: Array<{ id: DiagramId; keywords: string[] }> = [
  { id: 'distress', keywords: ['mayday', 'distress signal', 'distress call', 'pan pan', 'securite', 'sos', 'epirb'] },
  { id: 'mob', keywords: ['man overboard', 'crew member falls overboard', 'williamson turn', 'quick stop', 'mob button', 'falls overboard'] },
  { id: 'beaufort', keywords: ['beaufort scale', 'beaufort force'] },
  { id: 'wind-shift', keywords: ['backing', 'veering', 'warm front', 'cold front', 'occlu', 'buys ballot', 'secondary depression', 'wind shift'] },
  { id: 'buoyage', keywords: ['buoy', 'iala', 'cardinal mark', 'lateral mark', 'topmark', 'port hand', 'starboard hand mark', 'safe water mark', 'isolated danger'] },
  { id: 'lights', keywords: ['navigation light', 'sidelight', 'sternlight', 'masthead light', 'all-round light', 'anchor light', 'tricolour', 'tricolor'] },
  { id: 'points', keywords: ['point of sail', 'close hauled', 'beam reach', 'broad reach', 'running downwind', 'no-go zone', 'no go zone'] },
  { id: 'tacking', keywords: ['tacking', 'gybing', 'jibing', 'coming about'] },
  { id: 'starboard', keywords: ['starboard tack', 'port tack', 'windward vessel', 'leeward vessel', 'stand-on vessel', 'give-way vessel'] },
  { id: 'bowline', keywords: ['bowline knot', 'tying a bowline', 'clove hitch', 'figure eight knot', 'reef knot'] },
]

export function matchDiagram(text: string): DiagramId | null {
  const lower = text.toLowerCase()
  for (const { id, keywords } of DIAGRAM_KEYWORDS) {
    if (keywords.some((k) => lower.includes(k))) return id
  }
  return null
}
