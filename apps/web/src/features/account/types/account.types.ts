export interface SessionUnavailableProps {
  message: string
  onRetry: () => Promise<void>
}
