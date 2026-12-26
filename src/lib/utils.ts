export const count = (arr: number[]) => {
  const ret: Record<number, number> = {}
  for (const item of arr) {
    ret[item] = (ret[item] || 0) + 1
  }

  return ret
}
