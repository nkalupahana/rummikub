import { COLORS, getPieceId, JOKER_PIECE, NUMBERS } from './shared'
import type { Piece } from './shared'
import { count } from './utils'

export const getNormalizedSet = (pieces: Piece[]) => {
  const ids = pieces.map(getPieceId).sort((a, b) => a - b)
  const key = ids.join(',')

  return { counts: count(ids), key }
}

export const SETS: Record<string, Record<number, number>> = {}
const addSet = (pieces: Piece[]) => {
  const { counts, key } = getNormalizedSet(pieces)
  if (key in SETS) return

  SETS[key] = counts
}

for (const color of COLORS) {
  // three consecutive
  for (let i = 0; i < NUMBERS.length - 2; ++i) {
    const pieces = [
      { type: 'standard' as const, color, number: NUMBERS[i] },
      { type: 'standard' as const, color, number: NUMBERS[i + 1] },
      { type: 'standard' as const, color, number: NUMBERS[i + 2] },
    ]

    // no jokers
    addSet(pieces)

    // one joker
    addSet([JOKER_PIECE, pieces[1], pieces[2]])
    addSet([pieces[0], JOKER_PIECE, pieces[2]])
    addSet([pieces[0], pieces[1], JOKER_PIECE])

    // two jokers
    addSet([pieces[0], JOKER_PIECE, JOKER_PIECE])
    addSet([JOKER_PIECE, JOKER_PIECE, pieces[2]])
  }

  // four consecutive
  for (let i = 0; i < NUMBERS.length - 3; ++i) {
    const pieces = [
      { type: 'standard' as const, color, number: NUMBERS[i] },
      { type: 'standard' as const, color, number: NUMBERS[i + 1] },
      { type: 'standard' as const, color, number: NUMBERS[i + 2] },
      { type: 'standard' as const, color, number: NUMBERS[i + 3] },
    ]

    // no jokers
    addSet(pieces)

    // one joker
    addSet([JOKER_PIECE, pieces[1], pieces[2], pieces[3]])
    addSet([pieces[0], JOKER_PIECE, pieces[2], pieces[3]])
    addSet([pieces[0], pieces[1], JOKER_PIECE, pieces[3]])
    addSet([pieces[0], pieces[1], pieces[2], JOKER_PIECE])

    // two jokers
    addSet([pieces[0], pieces[1], JOKER_PIECE, JOKER_PIECE])
    addSet([pieces[0], JOKER_PIECE, pieces[2], JOKER_PIECE])
    addSet([JOKER_PIECE, pieces[1], JOKER_PIECE, pieces[3]])
    addSet([pieces[0], JOKER_PIECE, JOKER_PIECE, pieces[3]])
    addSet([JOKER_PIECE, JOKER_PIECE, pieces[2], pieces[3]])
  }

  // five consecutive
  for (let i = 0; i < NUMBERS.length - 4; ++i) {
    const pieces = [
      { type: 'standard' as const, color, number: NUMBERS[i] },
      { type: 'standard' as const, color, number: NUMBERS[i + 1] },
      { type: 'standard' as const, color, number: NUMBERS[i + 2] },
      { type: 'standard' as const, color, number: NUMBERS[i + 3] },
      { type: 'standard' as const, color, number: NUMBERS[i + 4] },
    ]

    // no jokers
    addSet(pieces)

    // one joker
    addSet([JOKER_PIECE, pieces[1], pieces[2], pieces[3], pieces[4]])
    addSet([pieces[0], JOKER_PIECE, pieces[2], pieces[3], pieces[4]])
    addSet([pieces[0], pieces[1], JOKER_PIECE, pieces[3], pieces[4]])
    addSet([pieces[0], pieces[1], pieces[2], JOKER_PIECE, pieces[4]])
    addSet([pieces[0], pieces[1], pieces[2], pieces[3], JOKER_PIECE])

    // two jokers
    addSet([JOKER_PIECE, JOKER_PIECE, pieces[2], pieces[3], pieces[4]])
    addSet([JOKER_PIECE, pieces[1], JOKER_PIECE, pieces[3], pieces[4]])
    addSet([JOKER_PIECE, pieces[1], pieces[2], JOKER_PIECE, pieces[4]])
    addSet([JOKER_PIECE, pieces[1], pieces[2], pieces[3], JOKER_PIECE])
    addSet([pieces[0], JOKER_PIECE, JOKER_PIECE, pieces[3], pieces[4]])
    addSet([pieces[0], JOKER_PIECE, pieces[2], JOKER_PIECE, pieces[4]])
    addSet([pieces[0], JOKER_PIECE, pieces[2], pieces[3], JOKER_PIECE])
    addSet([pieces[0], pieces[1], JOKER_PIECE, JOKER_PIECE, pieces[4]])
    addSet([pieces[0], pieces[1], JOKER_PIECE, pieces[3], JOKER_PIECE])
    addSet([pieces[0], pieces[1], pieces[2], JOKER_PIECE, JOKER_PIECE])
  }
}

for (const number of NUMBERS) {
  const pieces = [
    { type: 'standard' as const, color: COLORS[0], number },
    { type: 'standard' as const, color: COLORS[1], number },
    { type: 'standard' as const, color: COLORS[2], number },
    { type: 'standard' as const, color: COLORS[3], number },
  ]

  /* same number, three colors */
  // no jokers
  addSet([pieces[0], pieces[1], pieces[2]])
  addSet([pieces[0], pieces[1], pieces[3]])
  addSet([pieces[0], pieces[2], pieces[3]])
  addSet([pieces[1], pieces[2], pieces[3]])

  // one joker
  addSet([JOKER_PIECE, pieces[0], pieces[1]])
  addSet([JOKER_PIECE, pieces[0], pieces[2]])
  addSet([JOKER_PIECE, pieces[0], pieces[3]])
  addSet([JOKER_PIECE, pieces[1], pieces[2]])
  addSet([JOKER_PIECE, pieces[1], pieces[3]])
  addSet([JOKER_PIECE, pieces[2], pieces[3]])

  // two jokers is handled by three consecutive
  // numbers with two jokers

  /* same number, four colors */
  // no jokers
  addSet([pieces[0], pieces[1], pieces[2], pieces[3]])

  // one joker
  addSet([JOKER_PIECE, pieces[0], pieces[1], pieces[2]])
  addSet([JOKER_PIECE, pieces[0], pieces[1], pieces[3]])
  addSet([JOKER_PIECE, pieces[0], pieces[2], pieces[3]])
  addSet([JOKER_PIECE, pieces[1], pieces[2], pieces[3]])

  // two jokers
  addSet([JOKER_PIECE, JOKER_PIECE, pieces[0], pieces[1]])
  addSet([JOKER_PIECE, JOKER_PIECE, pieces[0], pieces[2]])
  addSet([JOKER_PIECE, JOKER_PIECE, pieces[0], pieces[3]])
  addSet([JOKER_PIECE, JOKER_PIECE, pieces[1], pieces[2]])
  addSet([JOKER_PIECE, JOKER_PIECE, pieces[1], pieces[3]])
  addSet([JOKER_PIECE, JOKER_PIECE, pieces[2], pieces[3]])
}

// set id is a set's index in SET_KEYS
export const SET_KEYS = Object.keys(SETS)
