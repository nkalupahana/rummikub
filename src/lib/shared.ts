import { z } from 'zod'

export const COLORS = ['blue', 'red', 'orange', 'black'] as const
export const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const
export const pieceSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('standard'),
    color: z.enum(COLORS),
    number: z.number().int().min(1).max(13),
  }),
  z.object({ type: z.literal('joker') }),
])
export type Piece = z.infer<typeof pieceSchema>

// not ANDing/spreading this because discriminated unions
// don't really play well with schema extension
const pieceWithIdSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('standard'),
    id: z.string(),
    color: z.enum(COLORS),
    number: z.number().int().min(1).max(13),
  }),
  z.object({ type: z.literal('joker'), id: z.string() }),
])
export type PieceWithId = z.infer<typeof pieceWithIdSchema>

export const NUM_PIECES = 53
export const JOKER_PIECE = { type: 'joker' as const }
export const JOKER_ID = 52

export const getPieceId = (piece: z.infer<typeof pieceSchema>) => {
  if (piece.type === 'joker') return JOKER_ID

  const colorIndex = COLORS.indexOf(piece.color)
  return colorIndex * 13 + piece.number - 1
}

export const getPieceFromId = (id: number) => {
  if (id === JOKER_ID) return JOKER_PIECE

  const colorIndex = Math.floor(id / 13)
  const number = (id % 13) + 1
  return { type: 'standard' as const, color: COLORS[colorIndex], number }
}

export const rackSchema = z.array(pieceSchema)
export type Rack = z.infer<typeof rackSchema>
export const boardSchema = z.object({
  sets: z.array(z.array(pieceSchema)),
})
export type Board = z.infer<typeof boardSchema>

export const solveStepsSchema = z.object({
  steps: z.array(
    z.object({
      sets: z.array(z.array(pieceWithIdSchema)),
    }),
  ),
})
export type SolveSteps = z.infer<typeof solveStepsSchema>
