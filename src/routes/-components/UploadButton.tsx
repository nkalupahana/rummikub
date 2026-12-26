import { toJpeg } from '#/lib/image.ts'
import { Box, Button, FileButton, Input } from '@mantine/core'
import { CameraIcon, CheckIcon } from '@phosphor-icons/react'
import type { UseMutationResult } from '@tanstack/react-query'

const UploadButton = ({
  mutation,
  label,
  description,
}: {
  mutation: UseMutationResult<any, any, File, any>
  label: string
  description?: string
}) => {
  const handleFile = async (input: File | null) => {
    if (!input) {
      return
    }

    const converted = await toJpeg(input)
    mutation.mutate(converted)
  }

  return (
    <Input.Wrapper
      label={label}
      error={mutation.error?.message}
      description={description}
      inputWrapperOrder={['label', 'input', 'description', 'error']}
      styles={{
        label: { marginBottom: 4 },
        error: { marginTop: 6 },
        description: { marginTop: 6 },
      }}
    >
      <Box>
        <FileButton onChange={handleFile} accept="image/*">
          {(props) => (
            <Button
              {...props}
              loading={mutation.isPending}
              leftSection={mutation.isSuccess ? <CheckIcon /> : <CameraIcon />}
            >
              {mutation.isSuccess ? 'Uploaded!' : 'Upload'}
            </Button>
          )}
        </FileButton>
      </Box>
    </Input.Wrapper>
  )
}

export default UploadButton
