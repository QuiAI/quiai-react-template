import assert from 'node:assert/strict'
import { colorPalettes as themeFamilies } from '@/components/theme-config/settings/palette'
import { getColorPalette as themePalette } from '@/components/theme-config/settings/recommend'
import {
  addColorAlpha,
  colorNameMap,
  colorNames,
  colorPalettes,
  colord,
  getAntDColorPalette,
  getAntDPaletteColorByIndex,
  getColorName,
  getColorPalette,
  getDeltaE,
  getHex,
  getHsl,
  getHsv,
  getPaletteColorByNumber,
  getRecommendedColorPalette,
  getRecommendedColorPaletteFamily,
  getRecommendedPaletteColorByNumber,
  getRgb,
  isValidColor,
  isWhiteColor,
  mixColor,
  transformColorWithOpacity,
  transformHslToHex,
  type ColorPaletteFamilyWithNearestPalette,
  type ColorPaletteWithDelta,
  type ColorPaletteNumber,
  type ColorPaletteMatch,
} from '@/utils/color'

assert.equal(colorNames.length, 1566)
for (const [hex, name] of colorNames) {
  assert.equal(colorNameMap[hex], name)
  assert.equal(getColorName(hex), name)
  assert.equal(getHex(getRgb(hex)), hex)
}
assert.equal(getColorName('#000'), 'Black')
assert.equal(getColorName('rgb(255 0 0 / 50%)'), 'Red')
assert.equal(getColorName('#1677ff'), 'Azure Radiance')
assert.equal(getColorName('#646cff'), 'Cornflower Blue')

for (const value of ['', 'abc', '#12', '#gggggg', 'rgb(1 2)', 'hsl(1, 2, 3)', 'constructor']) {
  assert.equal(isValidColor(value), false)
}
assert.equal(isValidColor({ r: NaN, g: 0, b: 0 }), false)
assert.equal(getHex('invalid'), '#000000')
assert.equal(getHex('RebeccaPurple'), '#663399')
assert.equal(getHex('transparent'), '#00000000')
assert.equal(getHex('#AbCd'), '#aabbccdd')
assert.equal(getHex('rgb(100% 0% 50% / 50%)'), '#ff008080')
assert.equal(getHex('hsla(-120deg, 100%, 50%, 0.25)'), '#0000ff40')
assert.equal(getHex('hsl(.5turn 100% 50%)'), '#00ffff')
assert.equal(getHex({ h: 240, s: 100, v: 100 }), '#0000ff')
assert.equal(getHex({ r: 300, g: -10, b: 20, a: 0.5 }), '#ff001480')
assert.equal(transformHslToHex({ h: 120, s: 100, l: 50 }), '#00ff00')
assert.deepEqual(getRgb('#1234'), { r: 17, g: 34, b: 51, a: 0.267 })
assert.deepEqual(getHsl('#1677ff80'), { h: 215, s: 100, l: 54, a: 0.5 })
assert.deepEqual(getHsv('#1677ff'), { h: 215, s: 91, v: 100, a: 1 })
assert.deepEqual(getHsl('#220878'), { h: 254, s: 88, l: 25, a: 1 })
for (let i = 0; i < 256; i++) {
  const hex = '#123456' + i.toString(16).padStart(2, '0')
  assert.equal(getHex(getRgb(hex)), i === 255 ? '#123456' : hex)
}

assert.equal(addColorAlpha('#fff', 0.5), '#ffffff80')
assert.equal(addColorAlpha('#fff8', 1), '#ffffff')
assert.equal(addColorAlpha('red', -1), '#ff000000')
assert.equal(isWhiteColor('white'), true)
assert.equal(isWhiteColor('#ffffff80'), false)
assert.equal(transformColorWithOpacity('#000', 0.5), '#808080')
assert.equal(transformColorWithOpacity('red', 0.5, 'blue'), '#800080')
assert.equal(mixColor('red', 'blue', 0.5), '#c10088')
assert.equal(mixColor('#fff8', '#00f', 0.5), '#af89ffc4')
assert.equal(mixColor('#000', '#fff', 0.5), '#777777')
assert.equal(getDeltaE('red', '#f00'), 0)
assert.equal(getDeltaE('red', 'blue'), 0.558)
assert.equal(getDeltaE('#1677ff', '#003532'), 0.402)
assert.equal(getDeltaE('#000', '#fff'), 1)
assert.equal(colord('red').alpha(0.5).toRgbString(), 'rgba(255, 0, 0, 0.5)')
assert.equal(colord('red').rotate(120).toHex(), '#00ff00')
assert.equal(colord('red').mix('blue', 0.5, 'rgb').toHex(), '#800080')
assert.equal(colord('lab(50% 20 20)').toHex(), '#9e6956')

const stops: ColorPaletteNumber[] = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
assert.equal(colorPalettes, themeFamilies)
assert.equal(colorPalettes.length, 22)
for (const family of colorPalettes) {
  assert.deepEqual(
    family.palettes.map((p) => p.number),
    stops,
  )
  for (const { hex } of family.palettes) {
    assert.deepEqual(getColorPalette(hex, true), themePalette(hex, true))
  }
}

// Reference samples from v2.3.1 packages/color/src/palette/recommend.ts.
// As in the original, equal distances select the later entry.
function nearestFamily(color: string): ColorPaletteFamilyWithNearestPalette {
  const lightness = getHsl(color).l
  const distance = (p: ColorPaletteWithDelta) => Math.abs(getHsl(p.hex).l - lightness)
  return colorPalettes
    .map((family) => {
      const palettes: ColorPaletteWithDelta[] = family.palettes.map((p) => ({
        ...p,
        delta: getDeltaE(color, p.hex),
      }))
      const nearestPalette = palettes.reduce((a, b) => (a.delta < b.delta ? a : b))
      const nearestLightnessPalette = palettes.reduce((a, b) => (distance(a) < distance(b) ? a : b))
      return { ...family, palettes, nearestPalette, nearestLightnessPalette }
    })
    .reduce((a, b) => (a.nearestPalette.delta < b.nearestPalette.delta ? a : b))
}

for (const [color, family, nearest, lightnessMatch] of [
  [
    '#1677ff',
    'Blue',
    { hex: '#3b82f6', number: 500, delta: 0.036 },
    { hex: '#2563eb', number: 600, delta: 0.076 },
  ],
  [
    '#abcdef',
    'Blue',
    { hex: '#bfdbfe', number: 200, delta: 0.041 },
    { hex: '#93c5fd', number: 300, delta: 0.054 },
  ],
  [
    '#646cff',
    'Indigo',
    { hex: '#6366f1', number: 500, delta: 0.028 },
    { hex: '#6366f1', number: 500, delta: 0.028 },
  ],
  [
    '#ffffff',
    'Neutral',
    { hex: '#fafafa', number: 50, delta: 0.01 },
    { hex: '#fafafa', number: 50, delta: 0.01 },
  ],
  [
    '#eab308',
    'Yellow',
    { hex: '#eab308', number: 500, delta: 0 },
    { hex: '#eab308', number: 500, delta: 0 },
  ],
] as const) {
  const actual = nearestFamily(color)
  assert.equal(actual.name, family)
  assert.deepEqual(actual.nearestPalette, nearest)
  assert.deepEqual(actual.nearestLightnessPalette, lightnessMatch)
  assert.equal(getRecommendedColorPalette(color).match.number, lightnessMatch.number)
}

const primary = '#1677ff'
assert.deepEqual([...getColorPalette(primary).keys()], stops)
assert.deepEqual(getColorPalette(primary), themePalette(primary))
assert.deepEqual(getAntDColorPalette(primary), [
  '#e6f4ff',
  '#bae0ff',
  '#91caff',
  '#69b1ff',
  '#4096ff',
  '#1677ff',
  '#0958d9',
  '#003eb3',
  '#002c8c',
  '#001d66',
  '#001040',
])
assert.deepEqual(getAntDColorPalette(primary, true), [
  '#1a1a29',
  '#20243f',
  '#252f51',
  '#2a3d74',
  '#2b51a4',
  '#2567d7',
  '#226ce4',
  '#3f8cec',
  '#65a8f2',
  '#8dc4f7',
  '#b6dbfa',
])
assert.equal(getPaletteColorByNumber('hsl(120 50% 50%)', 400), '#67cc64')
assert.equal(getAntDPaletteColorByIndex(primary, 6), primary)
assert.equal(getPaletteColorByNumber(getRgb(primary), 500), primary)
assert.equal(getPaletteColorByNumber(primary, 500, true), '#3396ff')
assert.equal(getPaletteColorByNumber('#1677ff80', 500), '#1677ff80')
assert.equal(getPaletteColorByNumber('#1677ff80', 600, true), '#1677ff80')
const recommended: ColorPaletteMatch = getRecommendedColorPalette(primary)
assert.equal(recommended.name, 'azure-radiance')
assert.equal(recommended.main, recommended.colorMap.get(500))
assert.deepEqual(recommended.match, { number: 600, hex: primary })
assert.equal(getRecommendedPaletteColorByNumber(primary, 500), recommended.main.hex)
assert.deepEqual(getRecommendedColorPaletteFamily(primary).palettes, recommended.palettes)
assert.equal(getRecommendedColorPalette('#000').match.number, 950)
assert.throws(() => getColorPalette('invalid'), /invalid input color value/)
assert.throws(() => getColorPalette('invalid', true), /Invalid color/)

// 上游在色相与饱和度同时为 0 时才保留灰阶。通道值按 9 位小数归一后取整。
for (const [hex, light, dark] of [
  ['#f4f4f5', '#f0f2ff', '#252527'],
  ['#fafaf9', '#fffcf0', '#282826'],
  ['#f5f5f4', '#fffcf0', '#272725'],
] as const) {
  assert.equal(getPaletteColorByNumber(hex, 50), light)
  assert.equal(getAntDColorPalette(hex, true)[0], dark)
}
assert.equal(getPaletteColorByNumber('#d97706', 900), '#401a00')
assert.equal(getPaletteColorByNumber('#1d4ed8', 900), '#000940')
assert.equal(getPaletteColorByNumber('#77847c', 100, true), '#f5f5f5')
assert.equal(getPaletteColorByNumber('#b3f618', 500, true), '#98dd04')
assert.equal(getPaletteColorByNumber('#b6f6f8', 50, true), '#ecfefe')
assert.equal(getPaletteColorByNumber('#cc8d42', 100, true), '#f2e6ce')
console.log('颜色工具检查通过', colorNames.length, '条色名，', colorPalettes.length, '组色板')
