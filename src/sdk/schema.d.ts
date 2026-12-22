/**
 * 由 openapi-typescript 自动生成的 OpenAPI paths 契约占位。
 * 真实项目运行: pnpm exec openapi-typescript <openapi.json> -o src/sdk/schema.d.ts
 */
export interface paths {
  '/index.html': {
    get: {
      parameters: {
        query: { time: number }
      }
      responses: {
        200: {
          content: {
            'text/html': string
          }
        }
      }
    }
  }
}
