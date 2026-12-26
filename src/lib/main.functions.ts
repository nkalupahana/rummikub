import { createServerFn } from '@tanstack/react-start'
import { zfd } from 'zod-form-data'
import {
  extractBoard as extractBoardServer,
  extractRack as extractRackServer,
  getSolveSteps as getSolveStepsServer,
} from './main.server'
import { boardSchema, pieceSchema } from './shared'
import { z } from 'zod'

const extractSchema = zfd.formData({
  image: zfd
    .file()
    .refine((file) => file.type === 'image/jpeg', 'Must be a JPEG image'),
})

const solveStepsSchema = z.object({
  board: boardSchema,
  playedPieces: pieceSchema.array(),
  playedSets: z.array(pieceSchema.array()),
})

export const extractBoard = createServerFn({ method: 'POST' })
  .validator(extractSchema)
  .handler(async ({ data }) => {
    return await extractBoardServer(data.image)
  })

export const extractRack = createServerFn({ method: 'POST' })
  .validator(extractSchema)
  .handler(async ({ data }) => {
    return await extractRackServer(data.image)
  })

export const getSolveSteps = createServerFn({ method: 'GET' })
  .validator(solveStepsSchema)
  .handler(async ({ data }) => {
    return await getSolveStepsServer(
      data.board,
      data.playedPieces,
      data.playedSets,
    )
  })
