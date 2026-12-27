import { boardSchema, rackSchema, solveStepsSchema } from './shared'
import type { Board, Piece } from './shared'
import type { ZodType, z } from 'zod'
import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'

const anthropic = new Anthropic()

export const extractRack = async (rack: File) => {
  try {
    return await extractFromImage(
      'The following is a rack of Rummikub tiles. Extract all of the tiles on the rack.',
      rackSchema,
      rack,
    )
  } catch (e) {
    console.error(e)
    throw new Error(
      'Failed to extract tiles on rack from image. Please try again with a different image.',
    )
  }
}

export const extractBoard = async (board: File) => {
  try {
    return await extractFromImage(
      'The following is a Rummikub board. Extract the tiles on the board from top to bottom, left to right.',
      boardSchema,
      board,
    )
  } catch (e) {
    console.error(e)
    throw new Error(
      'Failed to extract tiles on board from image. Please try again with a different image.',
    )
  }
}

type PieceWithId = Piece & { id: string }

export const getSolveSteps = async (
  startingBoard: Board,
  playedPieces: Piece[],
  playedSets: Piece[][],
) => {
  let id = 0
  const playedSetsWithIds: PieceWithId[][] = []
  for (const set of playedSets) {
    const piecesWithIds: PieceWithId[] = []
    for (const piece of set) {
      piecesWithIds.push({ ...piece, id: `s${id}` })
      ++id
    }
    playedSetsWithIds.push(piecesWithIds)
  }

  const playedPiecesWithIds: PieceWithId[] = []
  id = 0
  for (const piece of playedPieces) {
    playedPiecesWithIds.push({ ...piece, id: `r${id}` })
    ++id
  }

  try {
    const prompt = `The following is the starting state of a rummikub board.
${JSON.stringify(startingBoard)}

We have done math to determine that the following tiles can be placed on the board:

${JSON.stringify(playedPiecesWithIds)}

The ending state of the board contains groups of tiles that contain the following pieces. 
Note that the pieces in these groups may not be correctly ordered to form valid sets (so you should order them), 
and that the groups may be able to be combined (e.g. you may receive groups of black 1,2,3 and 4,5,6, which could be combined together).
In these cases, whether they are combined or not, and any unclear ordering, should be based on the initially provided board state.

${JSON.stringify(playedSetsWithIds)}

You should return JSON with the key "steps", which contains board state JSONs like the starting state we gave you.
The first step should be the initial board state (with IDs added), and then each step should place a tile, split a set, move a tile, etc. 
Steps should mimic the steps that a human would take to solve the board. If a human would place/move multiple tiles at once, you should do the same, etc.
Add steps until you get to the final board state. It is okay to have invalid sets in intermediate sets, as that is how humans play as well.
Be sure to preseve piece IDs in your steps.`

    const result = await anthropic.messages.parse({
      model: 'claude-sonnet-5-6',
      max_tokens: 20_000,
      messages: [{ role: 'user', content: prompt }],
      output_config: {
        format: zodOutputFormat(solveStepsSchema),
        effort: 'low',
      },
    })

    if (result.stop_reason !== 'end_turn' || !result.parsed_output) {
      console.error(result)
      throw new Error('Failed to get solution steps.')
    }

    return result.parsed_output
  } catch (e) {
    console.error(e)
    throw new Error('Failed to get solution steps.')
  }
}

const extractFromImage = async <T extends ZodType>(
  prompt: string,
  schema: T,
  image: File,
): Promise<z.infer<T>> => {
  const imageData = await image.arrayBuffer()
  const imageBase64 = Buffer.from(imageData).toString('base64')

  const result = await anthropic.messages.parse({
    model: 'claude-sonnet-5-6',
    max_tokens: 3000,
    system: prompt,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/jpeg',
              data: imageBase64,
            },
          },
        ],
      },
    ],
    output_config: { format: zodOutputFormat(schema), effort: 'low' },
  })

  if (result.stop_reason !== 'end_turn' || !result.parsed_output) {
    throw new Error('Failed to extract board')
  }

  return result.parsed_output
}
