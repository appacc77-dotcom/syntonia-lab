import { FREE } from './freePractices.js'

// Подарок после теста: какая бесплатная практика подходит к какому коду. Меняется только здесь.
const GIFT = {
  warm: 'strength',
  pain: 'strength',
  fear: 'anxiety',
  lost: 'anxiety',
  anger: 'release',
  pride: 'release',
  indig: 'evening',
}
export const giftFor = (code) => FREE[GIFT[code]]
