import { createFileRoute } from '@tanstack/react-router'
import { Code, Container, Text, Title, FileInput, Button } from '@mantine/core'
import { useServerFn } from '@tanstack/react-start'
import { processBoard } from '#/lib/main.functions.ts'
import { useMutation } from '@tanstack/react-query'
import { toJpeg } from '#/lib/image.ts'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const processBoardFn = useServerFn(processBoard)
  const processBoardMut = useMutation({
    mutationFn: processBoardFn,
  })

  return (
    <Container p="xl">
      <Title order={1}>Welcome to TanStack Start</Title>
      <Text size="lg" mt="md">
        Edit <Code>src/routes/index.tsx</Code> to get started.
      </Text>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          const formData = new FormData(e.currentTarget)
          const board = formData.get('board')
          formData.set('board', await toJpeg(board as File))

          processBoardMut.mutate({ data: formData })
        }}
      >
        <FileInput name="board" />
        <Button type="submit" loading={processBoardMut.isPending}>
          Process
        </Button>
      </form>
    </Container>
  )
}
