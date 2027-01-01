export type TelegramCall = (
  method: string,
  payload: object,
  options?: { signal?: AbortSignal },
) => Promise<unknown>
