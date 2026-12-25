import { createServerFn } from '@tanstack/react-start'
import { zfd } from 'zod-form-data'
import { extractBoard, extractRack } from './extract.server'

const processBoardSchema = zfd.formData({
  board: zfd
    .file()
    .refine((file) => file.type === 'image/jpeg', 'Must be a JPEG image'),
  rack: zfd
    .file()
    .refine((file) => file.type === 'image/jpeg', 'Must be a JPEG image'),
})

export const processBoard = createServerFn({ method: 'POST' })
  .validator(processBoardSchema)
  .handler(async ({ data }) => {
    const [board, rack] = await Promise.all([
      extractBoard(data.board),
      extractRack(data.rack),
    ])
  })
