import { rgbToHsv } from './hsv.js'

/**
 * Calculate HSV histogram from image data
 * @param {ImageData} imageData - Canvas ImageData object
 * @returns {{h: number[], s: number[], v: number[]}} Histogram arrays
 */
export function calculateHsvHistogram(imageData) {
  const { data, width, height } = imageData
  const totalPixels = width * height

  // H: 0-360 (360 bins), S: 0-100 (100 bins), V: 0-100 (100 bins)
  const hBins = new Array(360).fill(0)
  const sBins = new Array(101).fill(0)
  const vBins = new Array(101).fill(0)

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]

    const hsv = rgbToHsv(r, g, b)

    hBins[hsv.h]++
    sBins[Math.round(hsv.s * 100)]++
    vBins[Math.round(hsv.v * 100)]++
  }

  return {
    h: hBins,
    s: sBins,
    v: vBins,
    totalPixels
  }
}

/**
 * Find the dominant value in a histogram
 */
export function findDominant(histogram) {
  let maxCount = 0
  let dominantIndex = 0
  for (let i = 0; i < histogram.length; i++) {
    if (histogram[i] > maxCount) {
      maxCount = histogram[i]
      dominantIndex = i
    }
  }
  return { index: dominantIndex, count: maxCount }
}

/**
 * Calculate average value from histogram
 */
export function calculateAverage(histogram, totalPixels) {
  let sum = 0
  for (let i = 0; i < histogram.length; i++) {
    sum += i * histogram[i]
  }
  return sum / totalPixels
}
