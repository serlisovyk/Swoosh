export function toShownData<Data>(
  data: Data | undefined,
  previousData: Data | undefined,
  error: unknown,
): Data | undefined {
  if (error) return

  return data ?? previousData
}
