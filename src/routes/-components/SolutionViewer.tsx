import { getSolveSteps } from '#/lib/main.functions.ts'
import type { Board } from '#/lib/shared.ts'
import type { SolveResult } from '#/lib/solve.client.ts'
import { useQuery } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'
import { Box, Button, Group, Stack, Text } from '@mantine/core'
import Tile from './Tile'

type SolutionStage = 'number' | 'tiles' | 'steps'

const SolutionViewer = ({
  board,
  solution,
}: {
  board: Board
  solution: SolveResult
}) => {
  const [stage, setStage] = useState<SolutionStage>('number')
  const [stepIdx, setStepIdx] = useState(0)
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
  })

  console.log(data)

  if (stage === 'number') {
    return (
      <>
        <Text size="lg">You have the ability to play</Text>
        <Text size="xl">{solution.playedPieces.length} tiles</Text>
        <Button onClick={() => setStage('tiles')}>View tiles</Button>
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
        <Box>
          <Button
            onClick={() => {
              setStage('steps')
              setStepIdx(0)
            }}
          >
            View steps
          </Button>
        </Box>
      </Stack>
    )
  }

  return <p>to implement</p>
}

export default SolutionViewer
