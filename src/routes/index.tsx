import { createFileRoute } from '@tanstack/react-router'
import { Alert, Box, Button, Container, Stack, Title } from '@mantine/core'
import { useMutation } from '@tanstack/react-query'
import { createClientOnlyFn, useServerFn } from '@tanstack/react-start'
import { extractBoard, extractRack } from '#/lib/main.functions.ts'
import UploadButton from './-components/UploadButton'
import { solve } from '#/lib/solve.client.ts'
import SolutionViewer from './-components/SolutionViewer'

// we solve on client to stay within Cloudflare's execution limits
const solveOnClient = createClientOnlyFn(solve)

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const extractBoardFn = useServerFn(extractBoard)
  const extractBoardMut = useMutation({
    mutationFn: (input: File) => {
      const fd = new FormData()
      fd.append('image', input)
      return extractBoardFn({ data: fd })
    },
  })
  const extractRackFn = useServerFn(extractRack)
  const extractRackMut = useMutation({
    mutationFn: (input: File) => {
      const fd = new FormData()
      fd.append('image', input)
      return extractRackFn({ data: fd })
    },
  })
  const solveMut = useMutation({
    mutationFn: () =>
      solveOnClient(extractRackMut.data!, extractBoardMut.data!),
  })

  return (
    <Container p="lg" maw="800px">
      {!solveMut.isSuccess && (
        <Stack>
          <Title order={1}>Rummikub solver</Title>
          <UploadButton
            mutation={extractBoardMut}
            label="Board image"
            description={
              extractBoardMut.isSuccess
                ? `${extractBoardMut.data.sets.length} sets found`
                : undefined
            }
          />
          <UploadButton
            mutation={extractRackMut}
            label="Rack image"
            description={
              extractRackMut.isSuccess
                ? `${extractRackMut.data.length} tiles found`
                : undefined
            }
          />
          <Box>
            <Button
              disabled={
                !(extractBoardMut.isSuccess && extractRackMut.isSuccess)
              }
              loading={solveMut.isPending}
              onClick={() => solveMut.mutate()}
            >
              Solve
            </Button>
          </Box>
          {solveMut.isError && (
            <Alert color="red">
              Failed to solve ({solveMut.error.message})
            </Alert>
          )}
        </Stack>
      )}
      {solveMut.isSuccess && (
        <SolutionViewer
          board={extractBoardMut.data!}
          solution={solveMut.data}
        />
      )}
    </Container>
  )
}
