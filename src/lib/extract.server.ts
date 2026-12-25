import { boardSchema, rackSchema } from './schema'
import type { ZodType, z } from 'zod'
import Anthropic from '@anthropic-ai/sdk'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'

const anthropic = new Anthropic()

export const extractRack = async (rack: File) => {
  try {
    return await extract(
      rack,
      'The following is a rack of Rummikub tiles. Extract all of the tiles on the rack.',
      rackSchema,
    )
  } catch {
    throw new Error(
      'Failed to extract tiles on rack from image. Please try again with a different image.',
    )
  }
}

export const extractBoard = async (board: File) => {
  try {
    return await extract(
      board,
      'The following is a Rummikub board. Extract the tiles on the board from top to bottom, left to right.',
      boardSchema,
    )
  } catch {
    throw new Error(
      'Failed to extract tiles on board from image. Please try again with a different image.',
    )
  }
}

const extract = async <T extends ZodType>(
  image: File,
  prompt: string,
  schema: T,
): Promise<z.infer<T>> => {
  const imageData = await image.arrayBuffer()
  const imageBase64 = Buffer.from(imageData).toString('base64')

  const result = await anthropic.messages.parse({
    model: 'claude-opus-5-6',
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

  if (result.stop_reason !== 'end_turn' || result.content[0].type !== 'text') {
    throw new Error('Failed to extract board')
  }

  return JSON.parse(result.content[0].text)
}
