import { createFileRoute } from '@tanstack/react-router'
import { Code, Container, Text, Title } from '@mantine/core'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <Container p="xl">
      <Title order={1}>Welcome to TanStack Start</Title>
      <Text size="lg" mt="md">
        Edit <Code>src/routes/index.tsx</Code> to get started.
      </Text>
    </Container>
  )
}
