import { getSolveSteps } from '#/lib/main.functions.ts'
import type { Board } from '#/lib/shared.ts'
import type { SolveResult } from '#/lib/solve.client.ts'
import { useQuery } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import { Box, Button, Group, Loader, Stack, Text } from '@mantine/core'
import StepViewer from './StepViewer'
import Tile from './Tile'
import Footer from './Footer'
import { ArrowRightIcon } from '@phosphor-icons/react'

type SolutionStage = 'number' | 'tiles' | 'steps'

const SolutionViewer = ({
  board,
  solution,
}: {
  board: Board
  solution: SolveResult
}) => {
  const playablePieces = solution.playedPieces.length
  const [stage, setStage] = useState<SolutionStage>('number')
  const getSolveStepsFn = useServerFn(getSolveSteps)
  const { data } = useQuery({
    queryKey: ['solve-steps', solution],
    queryFn: () =>
      getSolveStepsFn({
        data: {
          board: board,
          playedPieces: solution.playedPieces,
          playedSets: solution.playedSets,
        },
      }),
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
    enabled: playablePieces > 0,
  })

  if (stage === 'number') {
    return (
      <>
        <Stack align="center" pt="xl" gap={0}>
          <Text size="lg">You have the ability to play</Text>
          <Text style={{ fontSize: 48, fontWeight: 'bold' }}>
            {playablePieces} {playablePieces === 1 ? 'tile' : 'tiles'}
          </Text>
        </Stack>
        <Footer>
          <Group justify="center">
            <Button
              disabled={playablePieces === 0}
              onClick={() => setStage('tiles')}
              rightSection={<ArrowRightIcon />}
            >
              View tiles
            </Button>
          </Group>
        </Footer>
      </>
    )
  }

  if (stage === 'tiles') {
    return (
      <Stack>
        <Text size="lg">You can play these tiles:</Text>
        <Group>
          {solution.playedPieces.map((p, i) => (
            <Tile key={i} piece={p} />
          ))}
        </Group>
        <Footer>
          <Group justify="center">
            <Button
              rightSection={<ArrowRightIcon />}
              onClick={() => {
                setStage('steps')
              }}
            >
              View steps
            </Button>
          </Group>
        </Footer>
      </Stack>
    )
  }

  return data ? <StepViewer steps={data.steps} /> : <Loader />
}

export default SolutionViewer
