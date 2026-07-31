import crypto from 'node:crypto'

// Canonical checksum used for question dedup (unique on Question.sourceChecksum).
// Hashes option TEXT only (not option ids), matching the shape the original
// prisma/seed.ts checksum used — so existing seeded rows keep the same hash
// and this function is safe to adopt everywhere without a data migration.
export function questionChecksum(text: string, optionTexts: string[], correctIndex: number): string {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify({ text, options: optionTexts, correctIndex }))
    .digest('hex')
}
