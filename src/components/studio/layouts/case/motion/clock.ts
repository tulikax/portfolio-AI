/** 0 to 1 between two moments, eased out. */
export function ramp(t: number, start: number, duration: number) {
  const x = Math.min(1, Math.max(0, (t - start) / duration))
  return 1 - (1 - x) ** 3
}

export const format = (n: number) => Math.round(n).toLocaleString('en-GB')
