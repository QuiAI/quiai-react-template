import type { User } from './logic'

const surnames = Array.from(
  '赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦许何吕施张孔曹金魏陶姜谢邹柏苏潘范彭马方唐罗梁',
)
const givenNames = Array.from(
  '浩宇佳俊华明丽强静敏伟洋勇芳婷磊超慧杰倩涛燕鹏欣晨鑫一飞娟宁林博琪涵晓玲斌雪凯丹瑞',
)
const letters = Array.from('abcdefghijklmnopqrstuvwxyz')
const phonePrefixes = [
  '130',
  '139',
  '145',
  '150',
  '156',
  '166',
  '170',
  '178',
  '180',
  '186',
  '189',
  '198',
]

function sample<T>(values: readonly T[]): T {
  return values[Math.floor(Math.random() * values.length)]!
}

function digits(length: number) {
  return String(Math.floor(Math.random() * 10 ** length)).padStart(length, '0')
}

// Mirrors mock/api/management.ts and the service adapter, including nullable fields.
export function createUserList(): User[] {
  return Array.from({ length: 1000 }, (_, offset) => {
    const id = digits(15) + String(offset).padStart(3, '0')
    const emailName = Array.from({ length: 6 }, () => sample(letters)).join('')
    return {
      id,
      key: id,
      index: offset + 1,
      userName:
        sample(surnames) + sample(givenNames) + (Math.random() < 0.5 ? sample(givenNames) : ''),
      age: 18 + Math.floor(Math.random() * 39),
      gender: sample(['0', '1', null] as const),
      phone: sample(phonePrefixes) + digits(8),
      email: Math.random() < 0.5 ? emailName + '@qq.com' : null,
      userStatus: sample(['1', '2', '3', '4', null] as const),
    }
  })
}
