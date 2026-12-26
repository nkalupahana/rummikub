import { Button, FileInput, Stack } from '@mantine/core'
import { useServerFn } from '@tanstack/react-start'
import { processBoard } from '#/lib/main.functions.ts'
import { useMutation } from '@tanstack/react-query'
import { toJpeg } from '#/lib/image.ts'
import { CameraIcon } from '@phosphor-icons/react'

const UploadForm = () => {
  const processBoardFn = useServerFn(processBoard)
  const processBoardMut = useMutation({
    mutationFn: processBoardFn,
  })

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()

        const formData = new FormData(e.currentTarget)
        const board = formData.get('board')
        formData.set('board', await toJpeg(board as File))
        const rack = formData.get('rack')
        formData.set('rack', await toJpeg(rack as File))

        processBoardMut.mutate({ data: formData })
      }}
    >
      <Stack>
        <FileInput
          leftSection={<CameraIcon />}
          label="Upload board image"
          name="board"
          clearable
        />
        <FileInput
          leftSection={<CameraIcon />}
          label="Upload rack image"
          name="rack"
        />
        <Button type="submit" loading={processBoardMut.isPending}>
          Process
        </Button>
      </Stack>
    </form>
  )
}

export default UploadForm
