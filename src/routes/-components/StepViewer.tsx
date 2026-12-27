import type { PieceWithId, SolveSteps } from '#/lib/shared.ts'
import { Box, Button, Group, Stack } from '@mantine/core'
import { ViewTransition, startTransition, useState } from 'react'
import Tile from './Tile'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'

const NamedTile = ({ piece }: { piece: PieceWithId }) => (
  <ViewTransition name={piece.id}>
    <Tile piece={piece} />
  </ViewTransition>
)

const StepViewer = ({ steps }: SolveSteps) => {
  const [step, setStep] = useState(0)
  const goTo = (i: number) => startTransition(() => setStep(i))

  const sets = steps[step].sets
  const onBoard = new Set(sets.flat().map((p) => p.id))
  const rack = steps
    .at(-1)!
    .sets.flat()
    .filter((p) => p.id.startsWith('r') && !onBoard.has(p.id))

  return (
    <Stack>
      <Group align="flex-start">
        {sets.map((set, i) => (
          <Group key={i} gap={4}>
            {set.map((p) => (
              <NamedTile key={p.id} piece={p} />
            ))}
          </Group>
        ))}
      </Group>

      {/* footer */}
      <Stack p="md" style={{ position: 'fixed', bottom: 0, left: 0, right: 0 }}>
        <Group gap={4} mih={88} justify="center">
          {rack.map((p) => (
            <NamedTile key={p.id} piece={p} />
          ))}
        </Group>
        <Group justify="center">
          <Button disabled={step === 0} onClick={() => goTo(step - 1)}>
            <CaretLeftIcon />
          </Button>
          {steps.map((_, i) => (
            <Box
              key={i}
              onClick={() => goTo(i)}
              w={10}
              h={10}
              bg={i === step ? 'blue' : 'gray.4'}
              style={{ borderRadius: '50%', cursor: 'pointer' }}
            />
          ))}
          <Button
            disabled={step === steps.length - 1}
            onClick={() => goTo(step + 1)}
          >
            <CaretRightIcon />
          </Button>
        </Group>
      </Stack>
    </Stack>
  )
}

export default StepViewer
