import { getSolveSteps } from '#/lib/main.functions.ts'
import type { Board } from '#/lib/shared.ts'
import type { SolveResult } from '#/lib/solve.client.ts'
import { useQuery } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { useState } from 'react'

type SolutionStage = 'number' | 'tiles' | 'steps'

const SolutionViewer = ({
  board,
  solution,
}: {
  board: Board
  solution: SolveResult
}) => {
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
  })

  console.log(data)

  if (stage === 'number') {
    return <p>test</p>
  }

  return <p>not implemented</p>
}

export default SolutionViewer
