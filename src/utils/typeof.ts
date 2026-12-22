export const isNumber = (data: unknown): data is number => typeof data === 'number'
export const isString = (data: unknown): data is string => typeof data === 'string'
export const isBoolean = (data: unknown): data is boolean => typeof data === 'boolean'
export const isNull = (data: unknown): data is null => data === null
export const isUndefined = (data: unknown): data is undefined => data === undefined
export const isArray = (data: unknown): data is unknown[] => Array.isArray(data)
export const isFunction = (data: unknown): data is (...args: never[]) => unknown =>
  typeof data === 'function'
const tag = (data: unknown) => Object.prototype.toString.call(data)
export const isObject = (data: unknown): data is Record<string, unknown> =>
  tag(data) === '[object Object]'
export const isDate = (data: unknown): data is Date => tag(data) === '[object Date]'
export const isRegExp = (data: unknown): data is RegExp => tag(data) === '[object RegExp]'
export const isPromise = (data: unknown): data is Promise<unknown> =>
  tag(data) === '[object Promise]'
export const isMap = (data: unknown): data is Map<unknown, unknown> => tag(data) === '[object Map]'
export const isSet = (data: unknown): data is Set<unknown> => tag(data) === '[object Set]'
export const isFile = (data: unknown): data is File => tag(data) === '[object File]'
