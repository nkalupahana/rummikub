import { createServerFn } from '@tanstack/react-start'
import { zfd } from 'zod-form-data'
import {
  extractBoard as extractBoardServer,
  extractRack as extractRackServer,
} from './main.server'

const extractSchema = zfd.formData({
  image: zfd
    .file()
    .refine((file) => file.type === 'image/jpeg', 'Must be a JPEG image'),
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
