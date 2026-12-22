import qs from 'qs'
import { EnumContentType } from '@/constants/service'

/** Convert body values using native browser encoders, including nested fields and repeated file fields. */
export function transformRequestData(data: unknown, contentType: string = EnumContentType.json) {
  if (contentType.startsWith(EnumContentType.json)) return data
  if (data instanceof FormData || data instanceof URLSearchParams) return data
  if (!data || typeof data !== 'object') return data
  const multipart = contentType.startsWith(EnumContentType.formData)
  const urlencoded = contentType.startsWith(EnumContentType.formUrlencoded)
  if (!multipart && !urlencoded) return data
  if (urlencoded) return qs.stringify(data)
  const body = new FormData()
  function append(key: string, value: unknown) {
    if (value === undefined) return
    if (value instanceof Blob) {
      body.append(key, value)
    } else if (Array.isArray(value)) {
      value.forEach((entry, index) =>
        append(multipart && entry instanceof Blob ? key : `${key}[${index}]`, entry),
      )
    } else if (value instanceof Date) body.append(key, value.toISOString())
    else if (value !== null && typeof value === 'object') {
      for (const [name, entry] of Object.entries(value)) append(`${key}[${name}]`, entry)
    } else if (value === null) body.append(key, '')
    else if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      typeof value === 'bigint'
    )
      body.append(key, String(value))
  }
  for (const [key, value] of Object.entries(data)) append(key, value)
  return body
}

export function createBodySerializer(contentType: string) {
  return (body: unknown) => {
    if (body instanceof FormData || body instanceof URLSearchParams) return body
    const result = transformRequestData(body, contentType)
    return typeof result === 'string' && contentType.startsWith(EnumContentType.formUrlencoded)
      ? result
      : result instanceof FormData || result instanceof URLSearchParams
        ? result
        : JSON.stringify(result)
  }
}
