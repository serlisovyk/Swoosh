export interface LoadFailureProps {
  message: string
  onRetry?: () => Promise<void>
}
