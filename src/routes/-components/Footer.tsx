import { Stack } from '@mantine/core'

const Footer = ({ children }: { children: React.ReactNode }) => {
  return (
    <Stack
      p="md"
      style={{ position: 'fixed', bottom: 0, left: 0, right: 0, width: '100%' }}
    >
      {children}
    </Stack>
  )
}

export default Footer
