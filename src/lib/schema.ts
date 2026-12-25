import { z } from 'zod'

export const pieceSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('standard'),
    color: z.enum(['blue', 'red', 'orange', 'black']),
    number: z.number().min(1).max(13),
  }),
  z.object({ type: z.literal('joker') }),
])

export const rackSchema = z.array(pieceSchema)
export const boardSchema = z.object({
  sets: z.array(z.array(pieceSchema)),
})
