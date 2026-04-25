import { calculateHsvHistogram, findDominant, calculateAverage } from './histogram.js'

/**
 * RGB to HSV conversion
 * @param {number} r - Red [0-255]
 * @param {number} g - Green [0-255]
 * @param {number} b - Blue [0-255]
 * @returns {{h: number, s: number, v: number}} HSV values (h: 0-360, s/v: 0-1)
 */
export function rgbToHsv(r, g, b) {
  r /= 255
  g /= 255
  b /= 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min

  let h = 0
  const s = max === 0 ? 0 : d / max
  const v = max

  if (max !== min) {
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100) / 100,
    v: Math.round(v * 100) / 100
  }
}

/**
 * Get hue description based on hue angle
 */
export function getHueDescription(h) {
  if (h >= 0 && h < 15) return '红色系'
  if (h >= 15 && h < 45) return '橙红色系'
  if (h >= 45 && h < 75) return '黄色系'
  if (h >= 75 && h < 105) return '黄绿色系'
  if (h >= 105 && h < 135) return '绿色系'
  if (h >= 135 && h < 165) return '青绿色系'
  if (h >= 165 && h < 195) return '青色系'
  if (h >= 195 && h < 225) return '青蓝色系'
  if (h >= 225 && h < 255) return '蓝色系'
  if (h >= 255 && h < 285) return '蓝紫色系'
  if (h >= 285 && h < 315) return '紫色系'
  if (h >= 315 && h < 345) return '紫红色系'
  return '红色系'
}

/**
 * Categorize saturation level
 */
export function getSaturationLevel(s) {
  if (s < 0.3) return { label: '低饱和度', description: '灰阶感强' }
  if (s <= 0.6) return { label: '中等饱和度', description: '正常范围' }
  return { label: '高饱和度', description: '鲜艳' }
}

/**
 * Categorize brightness level
 */
export function getBrightnessLevel(v) {
  if (v < 0.3) return { label: '暗调', description: '偏暗' }
  if (v <= 0.7) return { label: '中等亮度', description: '正常' }
  return { label: '高亮度', description: '偏亮' }
}

/**
 * Main HSV analysis function
 */
export function analyzeHsv(imageData) {
  const { h, s, v, totalPixels } = calculateHsvHistogram(imageData)

  const dominantH = findDominant(h)
  const dominantS = findDominant(s)
  const dominantV = findDominant(v)

  const avgH = calculateAverage(h, totalPixels)
  const avgS = calculateAverage(s, totalPixels) / 100
  const avgV = calculateAverage(v, totalPixels) / 100

  const hueDesc = getHueDescription(dominantH.index)
  const satLevel = getSaturationLevel(avgS)
  const brightLevel = getBrightnessLevel(avgV)

  return {
    hue: {
      dominant: dominantH.index,
      description: hueDesc,
      average: Math.round(avgH)
    },
    saturation: {
      average: Math.round(avgS * 100) / 100,
      level: satLevel.label,
      description: satLevel.description
    },
    brightness: {
      average: Math.round(avgV * 100) / 100,
      level: brightLevel.label,
      description: brightLevel.description
    },
    histogram: { h, s, v }
  }
}
