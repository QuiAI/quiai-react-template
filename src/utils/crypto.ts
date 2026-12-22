const encoder = new TextEncoder()
const prefix = 'v1.'
const saltSize = 16
const ivSize = 12

// 与 2.3.1 相同的 JSON 负载。浏览器使用带认证的 Web Crypto 格式，不接受旧 CryptoJS 文本。
export class Crypto<T extends object> {
  readonly #password: Promise<CryptoKey>

  constructor(secret: string) {
    if (!secret) throw new Error('密钥不能为空')
    this.#password = crypto.subtle.importKey('raw', encoder.encode(secret), 'PBKDF2', false, [
      'deriveKey',
    ])
  }

  async #derive(salt: Uint8Array<ArrayBuffer>) {
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
      await this.#password,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    )
  }

  async encrypt(data: T): Promise<string> {
    const salt = crypto.getRandomValues(new Uint8Array(saltSize))
    const iv = crypto.getRandomValues(new Uint8Array(ivSize))
    const payload = encoder.encode(JSON.stringify(data))
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      await this.#derive(salt),
      payload,
    )
    const bytes = new Uint8Array(saltSize + ivSize + encrypted.byteLength)
    bytes.set(salt)
    bytes.set(iv, saltSize)
    bytes.set(new Uint8Array(encrypted), saltSize + ivSize)
    let text = ''
    for (let start = 0; start < bytes.length; start += 8192)
      text += String.fromCharCode(...bytes.subarray(start, start + 8192))
    return prefix + btoa(text)
  }

  async decrypt(encrypted: string): Promise<T | null> {
    if (!encrypted.startsWith(prefix)) return null
    try {
      const bytes = Uint8Array.from(atob(encrypted.slice(prefix.length)), (c) => c.charCodeAt(0))
      const offset = saltSize + ivSize
      if (bytes.length < offset + 16) return null
      const key = await this.#derive(bytes.subarray(0, saltSize))
      const data = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: bytes.subarray(saltSize, offset) },
        key,
        bytes.subarray(offset),
      )
      const parsed: T = JSON.parse(new TextDecoder().decode(data))
      return parsed
    } catch {
      return null
    }
  }
}
