import { createServerFn } from '@tanstack/react-start'
import { zfd } from 'zod-form-data'
import { extractBoard } from './extract.server'

const processBoardSchema = zfd.formData({
  board: zfd
    .file()
    .refine((file) => file.type === 'image/jpeg', 'Must be a JPEG image'),
  //   rack: zfd.file(),
})

export const processBoard = createServerFn({ method: 'POST' })
  .validator(processBoardSchema)
  .handler(async ({ data }) => {
    return await extractBoard(data.board)
  })
