export function seconds(amount: number): number {
  return amount * 1000
}

export function minutes(amount: number): number {
  return seconds(amount * 60)
}

export function hours(amount: number): number {
  return minutes(amount * 60)
}

export function days(amount: number): number {
  return hours(amount * 24)
}

export function toSeconds(milliseconds: number): number {
  return Math.floor(milliseconds / seconds(1))
}
