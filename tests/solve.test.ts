import { getPieceId } from '#/lib/shared.ts'
import type { Board, Rack } from '#/lib/shared.ts'
import { solve } from '#/lib/solve.client.ts'
import { describe, expect, it } from 'vitest'

describe('buildRummikubLp', () => {
  it('should solve a basic example', async () => {
    const board: Board = {
      sets: [
        [
          { type: 'standard', color: 'black', number: 1 },
          { type: 'standard', color: 'black', number: 2 },
          { type: 'standard', color: 'black', number: 3 },
        ],
      ],
    }
    const rack: Rack = [{ type: 'standard', color: 'black', number: 4 }]
    const playedPieceId = getPieceId(rack[0])

    const result = await solve(rack, board)
    expect(result.Status).toBe('Optimal')
    // @ts-expect-error - types are cooked
    expect(result.Columns[`y_${playedPieceId}`].Primal).toBe(1)
  })
})
