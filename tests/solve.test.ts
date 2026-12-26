import type { Board, Rack } from '#/lib/shared.ts'
import { solve } from '#/lib/solve.client.ts'
import { describe, expect, it } from 'vitest'

describe('solve', () => {
  it('should solve a basic example', async () => {
    const board: Board = {
      sets: [
        [
          { type: 'standard', color: 'black', number: 1 },
          { type: 'standard', color: 'black', number: 2 },
          { type: 'standard', color: 'black', number: 3 },
          { type: 'standard', color: 'black', number: 4 },
          { type: 'standard', color: 'black', number: 5 },
        ],
      ],
    }
    const rack: Rack = [{ type: 'standard', color: 'black', number: 6 }]

    const result = await solve(rack, board)
    expect(result.success).toBe(true)
    expect(result.playedPieces).toEqual([
      { type: 'standard', color: 'black', number: 6 },
    ])
    expect(result.playedSets).toEqual([
      [
        { type: 'standard', color: 'black', number: 1 },
        { type: 'standard', color: 'black', number: 2 },
        { type: 'standard', color: 'black', number: 3 },
      ],
      [
        { type: 'standard', color: 'black', number: 4 },
        { type: 'standard', color: 'black', number: 5 },
        { type: 'standard', color: 'black', number: 6 },
      ],
    ])
  })
})
