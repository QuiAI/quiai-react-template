const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_-'

/** 默认生成 21 位 URL 安全标识符。 */
export function nanoid(size = 21) {
  if (!Number.isSafeInteger(size) || size < 0) throw new RangeError('标识符长度应为非负整数')
  let value = ''
  while (value.length < size) {
    const bytes = crypto.getRandomValues(new Uint8Array(Math.min(65536, size - value.length)))
    for (const byte of bytes) value += alphabet[byte & 63]
  }
  return value
}
