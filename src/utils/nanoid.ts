import { nanoid as generateId } from 'nanoid'

export function nanoid(size = 21) {
  if (!Number.isSafeInteger(size) || size < 0) throw new RangeError('Invalid identifier length')
  return generateId(size)
}
