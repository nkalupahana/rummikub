import { createFileRoute } from '@tanstack/react-router'
import { Container, Stack, Title } from '@mantine/core'
import UploadForm from './-components/UploadForm'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <Container p="xl" maw="800px">
      <Stack>
        <Title order={1}>Rummikub solver</Title>
        <UploadForm />
      </Stack>
    </Container>
  )
}
