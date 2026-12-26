import { getNormalizedSet, SET_KEYS, SETS } from './sets.client'
import { getPieceFromId, getPieceId, NUM_PIECES } from './shared'
import type { Board, Rack } from './shared'
import { cloneDeep, mergeWith } from 'lodash-es'
import highsLoader from 'highs'

export type SolveResult = Awaited<ReturnType<typeof solve>>
export async function solve(rack: Rack, board: Board) {
  const model = await highsLoader()
  const counts = getCounts(rack, board)
  const result = model.solve(buildRummikubLp(counts))

  if (result.Status !== 'Optimal') throw new Error(result.Status)

  const playedPieceIds = Object.keys(result.Columns)
    .filter((key) => key.startsWith('y_'))
    .flatMap((key) => {
      const count = result.Columns[key].Primal
      return Array.from({ length: count }, () => key)
    })

  const playedPieces = playedPieceIds.map((key) =>
    getPieceFromId(Number.parseInt(key.slice(2))),
  )

  const playedSetIds = Object.keys(result.Columns)
    .filter((key) => key.startsWith('x_'))
    .flatMap((key) => {
      const count = result.Columns[key].Primal
      return Array.from({ length: count }, () => key)
    })
    .map((key) => Number.parseInt(key.slice(2)))

  const playedSets = playedSetIds.map((setId) =>
    SET_KEYS[setId].split(',').map((id) => getPieceFromId(Number.parseInt(id))),
  )

  return { playedPieces, playedSets }
}

// We primarily maximize the number of tiles played, but we
// also want to keep sets on the board as stable as possible.
// Thus, we secondarily maximize the number of unchanged sets.
// But we divide it by M, 40, which is greater than the maximum
// number of sets on the board (35), to ensure that if a solution
// exists where you can play more tiles, that one wins.
const M = 40
const M_WEIGHT = (1 / M).toFixed(6)

/**
 * i: a tile ID (from 0 to 52) from getPieceId
 * j: candidate set index (index within SETS)
 *
 * w_j: how many times is set j on the board, before your turn
 * x_j: how many times is set j on the board, after your turn
 * y_i: how many times is tile i moved from rack to board
 * z_j: unchanged copies of set j (min(w_j, x_j)) - for stability
 */
function buildRummikubLp({
  rackTileCounts,
  boardSetCounts, // w_j
  boardTileCounts,
}: {
  rackTileCounts: Record<number, number>
  boardSetCounts: Record<number, number>
  boardTileCounts: Record<number, number>
}) {
  const objTerms = []
  const constraints = []
  const bounds = []
  const generals = []

  // Objective: maximize tiles played (y_i),
  for (const i of Object.keys(rackTileCounts)) {
    objTerms.push(`y_${i}`)
  }

  // and secondarily maximize the number of unchanged sets.
  for (const setId of Object.keys(boardSetCounts)) {
    objTerms.push(`${M_WEIGHT} z_${setId}`)
  }

  // Constraint: For each tile, the number of times it is on the board after turn
  // minus the number of times it was played should equal the number of times
  // it was on the board before turn.
  for (let i = 0; i < NUM_PIECES; ++i) {
    // number of times tile i is on the board after turn
    // is based on x_j, ie whether set j is on the board
    // and contains the tile i
    const terms = []
    for (let j = 0; j < SET_KEYS.length; ++j) {
      const counts = SETS[SET_KEYS[j]]
      if (counts[i] > 0) {
        terms.push(counts[i] === 1 ? `x_${j}` : `${counts[i]} x_${j}`)
      }
    }

    if (rackTileCounts[i] > 0) {
      terms.push(`- y_${i}`)
    }

    if (terms.length > 0) {
      constraints.push(
        `tile_${i}: ${terms.join(' + ').replaceAll('+ -', '-')} = ${boardTileCounts[i] ?? 0}`,
      )
    }
  }

  // Constraint: the number of unchanged sets (z_j) must be leq to
  // the number of times the set is on the board after turn (x_j)
  for (const setId of Object.keys(boardSetCounts)) {
    constraints.push(`keep_x_${setId}: z_${setId} - x_${setId} <= 0`)
  }

  // Bound: z_j (sets kept unchanged) must be between 0 and
  // the number of times the set was on the board before turn
  for (const [setId, count] of Object.entries(boardSetCounts)) {
    bounds.push(`0 <= z_${setId} <= ${count}`)
    generals.push(`z_${setId}`)
  }

  // Bound: Can only have 0, 1, or 2 of each set on board after turn
  for (let j = 0; j < SET_KEYS.length; j++) {
    bounds.push(`0 <= x_${j} <= 2`)
    generals.push(`x_${j}`)
  }

  // Bound: Each tile can only be played as many times as it is on the rack
  for (let i = 0; i < NUM_PIECES; i++) {
    const cap = rackTileCounts[i] || 0
    bounds.push(`0 <= y_${i} <= ${cap}`)
    if (cap > 0) generals.push(`y_${i}`)
  }

  return [
    'Maximize',
    ` obj: ${objTerms.length ? objTerms.join(' + ') : '0'}`,
    'Subject To',
    ...constraints.map((c) => ` ${c}`),
    'Bounds',
    ...bounds.map((b) => ` ${b}`),
    'General',
    ` ${generals.join(' ')}`,
    'End',
  ].join('\n')
}

const getCounts = (rack: Rack, board: Board) => {
  const rackTileCounts = rack.reduce(
    (counts, piece) => {
      const id = getPieceId(piece)
      counts[id] = (counts[id] || 0) + 1
      return counts
    },
    {} as Record<number, number>,
  )

  const boardSetCounts: Record<number, number> = {}
  let boardTileCounts: Record<number, number> = {}
  for (const _set of board.sets) {
    // split sets into sets of max length 5,
    // since that's what we build in SETS
    const set = cloneDeep(_set)
    while (set.length > 0) {
      let pieces
      if (set.length > 5) {
        pieces = set.splice(0, 3)
      } else {
        pieces = set.splice(0, set.length)
      }

      const { counts, key } = getNormalizedSet(pieces)
      // board tile counts - merge in the tile counts for the set
      boardTileCounts = mergeWith(
        boardTileCounts,
        counts,
        (a, b) => (a ?? 0) + (b ?? 0),
      )

      // board set counts
      const setId = SET_KEYS.indexOf(key)
      if (setId === -1) {
        throw new Error(`Set with key ${key} not found in SET_KEYS`)
      }

      if (!(setId in boardSetCounts)) {
        boardSetCounts[setId] = 0
      }
      boardSetCounts[setId]++
    }
  }

  return { rackTileCounts, boardSetCounts, boardTileCounts }
}
