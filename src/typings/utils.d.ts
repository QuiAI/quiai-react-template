declare namespace TypeUtil {
  type Noop = (...args: never[]) => unknown
  type UnionInclude<T, K> = K extends keyof T ? true : false
  type GetFunArgs<F extends Noop> = Parameters<F>
  type Writable<T> = { -readonly [K in keyof T]: T[K] }
  type FirstOfArray<T extends readonly unknown[]> = T extends readonly [infer First, ...unknown[]]
    ? First
    : never
  type LastOfArray<T extends readonly unknown[]> = T extends readonly [...unknown[], infer Last]
    ? Last
    : never
  type Union2IntersectionFn<T> = (T extends unknown ? (k: () => T) => void : never) extends (
    k: infer R,
  ) => void
    ? R
    : never
  type GetUnionLast<U> = Union2IntersectionFn<U> extends () => infer I ? I : never
  type UnionToTuple<T, R extends unknown[] = []> = [T] extends [never]
    ? R
    : UnionToTuple<Exclude<T, GetUnionLast<T>>, [GetUnionLast<T>, ...R]>
}
