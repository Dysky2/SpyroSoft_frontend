import { Alert, Button, Stack, Text, ThemeIcon } from '@mantine/core'
import { IconAlertTriangle, IconInbox, IconRefresh } from '@tabler/icons-react'
import type { ReactNode } from 'react'
import { errorMessage } from '../api/errorMessage'

interface ErrorStateProps {
  title: string
  error: unknown
  onRetry: () => void
}

/** Most failures are temporary (server or forecast unavailable), so every error offers a retry. */
export function ErrorState({ title, error, onRetry }: ErrorStateProps) {
  return (
    <Alert color="red" icon={<IconAlertTriangle />} title={title}>
      <Text size="sm" mb="sm">
        {errorMessage(error)}
      </Text>
      <Button size="xs" variant="white" color="red" leftSection={<IconRefresh size={14} />} onClick={onRetry}>
        Try again
      </Button>
    </Alert>
  )
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <Stack align="center" gap="xs" py="lg">
      <ThemeIcon variant="light" color="gray" size="xl" radius="xl">
        <IconInbox size={22} />
      </ThemeIcon>
      <Text c="dimmed" ta="center" size="sm">
        {children}
      </Text>
    </Stack>
  )
}
