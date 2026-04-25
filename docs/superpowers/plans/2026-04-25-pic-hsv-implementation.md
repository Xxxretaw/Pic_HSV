# Pic_HSV 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**目标:** 构建一个桌面工具，用户拖入/粘贴图片后点击"立即识别"，输出图片的色调和饱和度分析结果（文字摘要 + HSV 直方图）

**架构:** 采用 Tauri + Vue 3 前端方案，所有图像处理均在客户端完成（Canvas API），无需后端服务

**技术栈:** Tauri 2.x + Vue 3 + Vite + Canvas API + Chart.js

---

## 文件结构

```
Pic_HSV/
├── src/                        # Vue 前端源码
│   ├── App.vue                 # 主应用组件
│   ├── main.js                 # Vue 入口
│   ├── assets/                 # 静态资源
│   │   └── main.css           # 全局样式（圆角主题）
│   ├── components/
│   │   ├── ImageDropZone.vue  # 图片拖放区组件
│   │   ├── ResultCard.vue     # 结果卡片组件
│   │   └── HSVHistogram.vue   # HSV 直方图组件
│   └── utils/
│       ├── hsv.js             # RGB↔HSV 转换工具
│       └── histogram.js       # 直方图计算工具
├── src-tauri/                 # Tauri 后端源码
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   └── src/
│       └── main.rs            # Tauri main 入口
├── index.html                 # HTML 入口
├── package.json
└── vite.config.js
```

---

## 任务分解

### Task 1: 脚手架项目搭建

**目标:** 使用 Tauri 官方 CLI 创建 Vue 3 + Vite 项目结构

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `index.html`
- Create: `src/main.js`
- Create: `src/App.vue`
- Create: `src/assets/main.css`
- Create: `src-tauri/Cargo.toml`
- Create: `src-tauri/tauri.conf.json`
- Create: `src-tauri/src/main.rs`

**Steps:**

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "pic-hsv",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "tauri": "tauri"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "chart.js": "^4.4.0"
  },
  "devDependencies": {
    "@tauri-apps/cli": "^2.0.0",
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.0.0"
  }
}
```

- [ ] **Step 2: 创建 vite.config.js**

```javascript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    watch: {
      ignored: ['**/src-tauri/**']
    }
  }
})
```

- [ ] **Step 3: 创建 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>Pic_HSV</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

- [ ] **Step 4: 创建 src/main.js**

```javascript
import { createApp } from 'vue'
import App from './App.vue'
import './assets/main.css'

createApp(App).mount('#app')
```

- [ ] **Step 5: 创建 src/assets/main.css（全局圆角主题样式）**

```css
:root {
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 20px;
  --color-bg: #1e1e2e;
  --color-surface: #2a2a3e;
  --color-border: #3a3a5e;
  --color-text: #e0e0e0;
  --color-accent: #7c3aed;
  --color-accent-hover: #8b5cf6;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--color-bg);
  color: var(--color-text);
  min-height: 100vh;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
```

- [ ] **Step 6: 创建 src/App.vue 基础结构**

```vue
<template>
  <div class="app-container">
    <header class="app-header">
      <h1>Pic_HSV</h1>
    </header>
    <main class="app-main">
      <ImageDropZone />
    </main>
  </div>
</template>

<script setup>
import ImageDropZone from './components/ImageDropZone.vue'
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  padding: 16px 24px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  -webkit-app-region: drag;
}

.app-header h1 {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text);
}

.app-main {
  flex: 1;
  padding: 24px;
}
</style>
```

- [ ] **Step 7: 创建 src-tauri/Cargo.toml**

```toml
[package]
name = "pic-hsv"
version = "1.0.0"
description = "HSV Image Analyzer"
authors = []
edition = "2021"

[build-dependencies]
tauri-build = { version = "2.0", features = [] }

[dependencies]
tauri = { version = "2.0", features = [] }
tauri-plugin-shell = "2.0"
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
```

- [ ] **Step 8: 创建 src-tauri/tauri.conf.json**

```json
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "Pic_HSV",
  "version": "1.0.0",
  "build": {
    "devUrl": "http://localhost:1420",
    "frontendDist": "../dist"
  }
}
```

- [ ] **Step 9: 创建 src-tauri/src/main.rs**

```rust
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    pic_hsv::run()
}
```

- [ ] **Step 10: 创建 src-tauri/src/lib.rs（空壳）**

```rust
pub fn run() {
    println!("Pic_HSV starting...");
}
```

- [ ] **Step 11: 创建 src-tauri/build.rs**

```rust
fn main() {
    tauri_build::build()
}
```

- [ ] **Step 12: 安装依赖并验证项目运行**

Run: `cd D:/Code_Project/Pic_HSV && npm install`
Expected: 安装完成，无报错

Run: `npm run dev` (后台运行)
Expected: Vite dev server 启动在 1420 端口

---

### Task 2: 创建图片拖放区组件

**目标:** 实现支持拖入/粘贴图片的交互区域

**Files:**
- Create: `src/components/ImageDropZone.vue`

**Steps:**

- [ ] **Step 1: 实现 ImageDropZone.vue 组件**

```vue
<template>
  <div
    class="drop-zone"
    :class="{ 'drop-zone--active': isDragOver }"
    @dragover.prevent="onDragOver"
    @dragleave="onDragLeave"
    @drop.prevent="onDrop"
    @paste="onPaste"
  >
    <div v-if="!imageUrl" class="drop-zone__placeholder">
      <div class="drop-zone__icon">📁</div>
      <p>拖入图片或 Ctrl+V 粘贴</p>
    </div>
    <div v-else class="drop-zone__preview">
      <img :src="imageUrl" alt="Preview" />
      <button class="drop-zone__clear" @click.stop="clearImage">×</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const emit = defineEmits(['image-loaded'])
const imageUrl = ref(null)
const isDragOver = ref(false)

function onDragOver(e) {
  isDragOver.value = true
}

function onDragLeave(e) {
  isDragOver.value = false
}

function onDrop(e) {
  isDragOver.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file && file.type.startsWith('image/')) {
    loadImage(file)
  }
}

function onPaste(e) {
  const items = e.clipboardData?.items
  if (!items) return
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile()
      if (file) loadImage(file)
      break
    }
  }
}

function loadImage(file) {
  const reader = new FileReader()
  reader.onload = (e) => {
    imageUrl.value = e.target.result
    emit('image-loaded', e.target.result)
  }
  reader.readAsDataURL(file)
}

function clearImage() {
  imageUrl.value = null
  emit('image-loaded', null)
}

defineExpose({ imageUrl })
</script>

<style scoped>
.drop-zone {
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-lg);
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  cursor: pointer;
}

.drop-zone--active {
  border-color: var(--color-accent);
  background: rgba(124, 58, 237, 0.1);
}

.drop-zone__placeholder {
  text-align: center;
  color: #888;
}

.drop-zone__icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.drop-zone__preview {
  position: relative;
  max-width: 100%;
  max-height: 400px;
  border-radius: var(--radius-md);
  overflow: hidden;
}

.drop-zone__preview img {
  max-width: 100%;
  max-height: 400px;
  object-fit: contain;
  display: block;
}

.drop-zone__clear {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(0,0,0,0.6);
  border: none;
  color: white;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
```

- [ ] **Step 2: 在 App.vue 中集成 ImageDropZone 并添加识别按钮**

```vue
<template>
  <div class="app-container">
    <header class="app-header" data-tauri-drag-region>
      <h1>Pic_HSV</h1>
    </header>
    <main class="app-main">
      <ImageDropZone ref="dropZone" @image-loaded="onImageLoaded" />
      <div class="action-bar">
        <button
          class="btn-analyze"
          :disabled="!imageUrl"
          @click="analyzeImage"
        >
          立即识别
        </button>
      </div>
      <ResultCard v-if="result" :result="result" />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ImageDropZone from './components/ImageDropZone.vue'
import ResultCard from './components/ResultCard.vue'

const dropZone = ref(null)
const imageUrl = ref(null)
const result = ref(null)

function onImageLoaded(url) {
  imageUrl.value = url
  result.value = null
}

function analyzeImage() {
  if (!imageUrl.value) return
  // TODO: 调用 HSV 分析逻辑
}
</script>

<style scoped>
.action-bar {
  margin-top: 16px;
  display: flex;
  justify-content: center;
}

.btn-analyze {
  padding: 12px 32px;
  border-radius: 9999px;
  border: none;
  background: var(--color-accent);
  color: white;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-analyze:hover:not(:disabled) {
  background: var(--color-accent-hover);
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.4);
}

.btn-analyze:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
```

- [ ] **Step 3: 创建 ResultCard.vue 空壳组件**

```vue
<template>
  <div class="result-card">
    <h3>分析结果</h3>
    <pre>{{ JSON.stringify(result, null, 2) }}</pre>
  </div>
</template>

<script setup>
defineProps({
  result: Object
})
</script>

<style scoped>
.result-card {
  margin-top: 24px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 20px;
  border: 1px solid var(--color-border);
}
</style>
```

- [ ] **Step 4: 运行验证**

Run: `npm run dev`
Expected: 页面加载，拖放区显示正常，粘贴/拖入图片后预览区显示图片，"立即识别"按钮可用

---

### Task 3: 实现 HSV 转换和直方图计算工具

**目标:** 创建 RGB↔HSV 转换及直方图统计的核心算法

**Files:**
- Create: `src/utils/hsv.js`
- Create: `src/utils/histogram.js`

**Steps:**

- [ ] **Step 1: 创建 src/utils/hsv.js**

```javascript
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
```

- [ ] **Step 2: 创建 src/utils/histogram.js**

```javascript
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
```

- [ ] **Step 3: 在 App.vue 中集成 HSV 分析**

```vue
<template>
  <div class="app-container">
    <header class="app-header" data-tauri-drag-region>
      <h1>Pic_HSV</h1>
    </header>
    <main class="app-main">
      <ImageDropZone ref="dropZone" @image-loaded="onImageLoaded" />
      <div class="action-bar">
        <button
          class="btn-analyze"
          :disabled="!imageUrl"
          @click="analyzeImage"
        >
          立即识别
        </button>
      </div>
      <ResultCard v-if="result" :result="result" />
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ImageDropZone from './components/ImageDropZone.vue'
import ResultCard from './components/ResultCard.vue'
import { analyzeHsv } from './utils/hsv.js'

const dropZone = ref(null)
const imageUrl = ref(null)
const result = ref(null)

function onImageLoaded(url) {
  imageUrl.value = url
  result.value = null
}

function analyzeImage() {
  if (!imageUrl.value) return

  const img = new Image()
  img.onload = () => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    canvas.width = img.width
    canvas.height = img.height
    ctx.drawImage(img, 0, 0)

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    result.value = analyzeHsv(imageData)
  }
  img.src = imageUrl.value
}
</script>
```

- [ ] **Step 4: 在 hsv.js 中添加 analyzeHsv 导出函数**

```javascript
import { calculateHsvHistogram, findDominant, calculateAverage } from './histogram.js'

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
```

- [ ] **Step 5: 运行验证**

Run: `npm run dev`
Expected: 拖入图片后点击"立即识别"，控制台输出分析结果对象

---

### Task 4: 完善 ResultCard 组件（文字摘要 + 直方图）

**目标:** 显示完整的文字分析结果和可视化直方图

**Files:**
- Create: `src/components/HSVHistogram.vue`
- Modify: `src/components/ResultCard.vue`

**Steps:**

- [ ] **Step 1: 创建 src/components/HSVHistogram.vue**

```vue
<template>
  <div class="hsv-histogram">
    <div class="histogram-row">
      <div class="histogram-item">
        <div class="histogram-label">色调 (H)</div>
        <div class="histogram-canvas-wrapper">
          <canvas ref="hCanvas" width="300" height="100"></canvas>
        </div>
      </div>
    </div>
    <div class="histogram-row">
      <div class="histogram-item">
        <div class="histogram-label">饱和度 (S)</div>
        <div class="histogram-canvas-wrapper">
          <canvas ref="sCanvas" width="300" height="100"></canvas>
        </div>
      </div>
      <div class="histogram-item">
        <div class="histogram-label">亮度 (V)</div>
        <div class="histogram-canvas-wrapper">
          <canvas ref="vCanvas" width="300" height="100"></canvas>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

const props = defineProps({
  histogram: Object
})

const hCanvas = ref(null)
const sCanvas = ref(null)
const vCanvas = ref(null)

function drawHistogram(canvas, data, color, maxVal) {
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const width = canvas.width
  const height = canvas.height
  const barWidth = width / data.length

  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = color

  for (let i = 0; i < data.length; i++) {
    const barHeight = (data[i] / maxVal) * height
    ctx.fillRect(i * barWidth, height - barHeight, barWidth - 1, barHeight)
  }
}

function render() {
  if (!props.histogram) return

  const { h, s, v } = props.histogram
  const maxH = Math.max(...h)
  const maxS = Math.max(...s)
  const maxV = Math.max(...v)

  drawHistogram(hCanvas.value, h, '#e74c3c', maxH)
  drawHistogram(sCanvas.value, s, '#2ecc71', maxS)
  drawHistogram(vCanvas.value, v, '#9b59b6', maxV)
}

onMounted(render)
watch(() => props.histogram, render, { deep: true })
</script>

<style scoped>
.hsv-histogram {
  margin-top: 16px;
}

.histogram-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.histogram-item {
  flex: 1;
}

.histogram-label {
  font-size: 13px;
  color: #888;
  margin-bottom: 8px;
}

.histogram-canvas-wrapper {
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-md);
  padding: 8px;
  overflow: hidden;
}

canvas {
  display: block;
  width: 100%;
  border-radius: 4px;
}
</style>
```

- [ ] **Step 2: 更新 ResultCard.vue**

```vue
<template>
  <div class="result-card" v-if="result">
    <div class="result-summary">
      <div class="summary-item">
        <span class="summary-label">色调</span>
        <span class="summary-value">{{ result.hue.description }}</span>
        <span class="summary-detail">H: {{ result.hue.dominant }}°</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">饱和度</span>
        <span class="summary-value">{{ result.saturation.level }}</span>
        <span class="summary-detail">S: {{ result.saturation.average }}</span>
      </div>
      <div class="summary-item">
        <span class="summary-label">亮度</span>
        <span class="summary-value">{{ result.brightness.level }}</span>
        <span class="summary-detail">V: {{ result.brightness.average }}</span>
      </div>
    </div>
    <HSVHistogram :histogram="result.histogram" />
  </div>
</template>

<script setup>
import HSVHistogram from './HSVHistogram.vue'

defineProps({
  result: Object
})
</script>

<style scoped>
.result-card {
  margin-top: 24px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 24px;
  border: 1px solid var(--color-border);
}

.result-summary {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}

.summary-item {
  flex: 1;
  min-width: 120px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-md);
  padding: 16px;
}

.summary-label {
  display: block;
  font-size: 12px;
  color: #888;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.summary-value {
  display: block;
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 4px;
}

.summary-detail {
  display: block;
  font-size: 13px;
  color: #aaa;
}
</style>
```

- [ ] **Step 3: 运行验证**

Run: `npm run dev`
Expected: 分析后显示文字摘要和三个直方图

---

### Task 5: 完善样式和细节打磨

**目标:** 确保整体 UI 符合"现代、圆角、柔和"的设计要求

**Files:**
- Modify: `src/assets/main.css`
- Modify: `src/App.vue`
- Modify: `src/components/ImageDropZone.vue`

**Steps:**

- [ ] **Step 1: 更新全局样式添加更多圆角变量和动画**

```css
:root {
  --radius-xs: 4px;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 20px;
  --radius-xl: 28px;
  --radius-full: 9999px;

  --color-bg: #1a1a2e;
  --color-surface: #25253a;
  --color-surface-hover: #2d2d4a;
  --color-border: #3a3a5e;
  --color-border-hover: #4a4a7e;
  --color-text: #e8e8f0;
  --color-text-secondary: #a0a0b8;
  --color-accent: #7c3aed;
  --color-accent-hover: #9333ea;
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;

  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.15);
  --shadow-md: 0 4px 16px rgba(0, 0, 0, 0.2);
  --shadow-lg: 0 8px 32px rgba(0, 0, 0, 0.25);

  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--color-bg);
  color: var(--color-text);
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
```

- [ ] **Step 2: 更新 App.vue 样式**

```vue
<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  padding: 16px 24px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  -webkit-app-region: drag;
  user-select: none;
}

.app-header h1 {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.3px;
}

.app-main {
  flex: 1;
  padding: 32px;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}

.action-bar {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.btn-analyze {
  padding: 14px 40px;
  border-radius: var(--radius-full);
  border: none;
  background: linear-gradient(135deg, var(--color-accent), var(--color-accent-hover));
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-normal);
  box-shadow: 0 4px 14px rgba(124, 58, 237, 0.35);
  letter-spacing: 0.5px;
}

.btn-analyze:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(124, 58, 237, 0.5);
}

.btn-analyze:active:not(:disabled) {
  transform: translateY(0);
}

.btn-analyze:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}
</style>
```

- [ ] **Step 3: 更新 ImageDropZone 样式增强圆角和动效**

```vue
<style scoped>
.drop-zone {
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-xl);
  min-height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-normal);
  cursor: pointer;
  background: var(--color-surface);
  position: relative;
  overflow: hidden;
}

.drop-zone::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.05), rgba(124, 58, 237, 0.02));
  opacity: 0;
  transition: opacity var(--transition-normal);
}

.drop-zone--active {
  border-color: var(--color-accent);
  border-style: solid;
  background: rgba(124, 58, 237, 0.08);
}

.drop-zone--active::before {
  opacity: 1;
}

.drop-zone__placeholder {
  text-align: center;
  color: var(--color-text-secondary);
  z-index: 1;
}

.drop-zone__icon {
  font-size: 56px;
  margin-bottom: 16px;
  opacity: 0.8;
}

.drop-zone__placeholder p {
  font-size: 15px;
  letter-spacing: 0.3px;
}

.drop-zone__preview {
  position: relative;
  max-width: 100%;
  max-height: 450px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  z-index: 1;
}

.drop-zone__preview img {
  max-width: 100%;
  max-height: 450px;
  object-fit: contain;
  display: block;
  border-radius: var(--radius-lg);
}

.drop-zone__clear {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  background: rgba(0, 0, 0, 0.65);
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
  backdrop-filter: blur(8px);
}

.drop-zone__clear:hover {
  background: rgba(239, 68, 68, 0.8);
  transform: scale(1.1);
}
</style>
```

- [ ] **Step 4: 运行验证**

Run: `npm run dev`
Expected: 整体 UI 圆角风格统一，hover/active 状态有过渡动画

---

### Task 6: Tauri 构建和打包

**目标:** 使用 Tauri 构建桌面应用

**Steps:**

- [ ] **Step 1: 安装 Tauri CLI 并初始化**

Run: `npm install -D @tauri-apps/cli@latest`
Run: `npm install @tauri-apps/api@latest`
Expected: 安装成功

- [ ] **Step 2: 初始化 Tauri**

Run: `npx tauri init --app-name "Pic_HSV" --window-title "Pic_HSV" --dev-url "http://localhost:1420" --before-dev-command "npm run dev" --before-build-command "npm run build" --dist-dir "../dist"`
Expected: 初始化成功，生成 src-tauri 目录

- [ ] **Step 3: 更新 src-tauri/src/main.rs**

```rust
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

- [ ] **Step 4: 更新 src-tauri/src/lib.rs**

```rust
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
          let window = app.get_webview_window("main").unwrap();
          #[cfg(debug_assertions)]
          window.open_devtools();
          Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
```

- [ ] **Step 5: 更新 tauri.conf.json 添加更多配置**

```json
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "Pic_HSV",
  "version": "1.0.0",
  "build": {
    "devtools": true
  },
  "app": {
    "windows": [
      {
        "title": "Pic_HSV - HSV图像分析工具",
        "width": 800,
        "height": 700,
        "minWidth": 600,
        "minHeight": 500,
        "center": true,
        "resizable": true,
        "decorations": true
      }
    ],
    "security": {
      "capabilities": []
    }
  }
}
```

- [ ] **Step 6: 测试开发模式**

Run: `npx tauri dev`
Expected: Tauri 应用启动，显示窗口和 UI

- [ ] **Step 7: 生产构建**

Run: `npx tauri build`
Expected: 生成可执行文件（在 src-tauri/target/release 或 app/target 目录）

---

## 验收标准

- [ ] 图片拖入后能正确预览显示
- [ ] Ctrl+V 粘贴图片有效
- [ ] 点击"立即识别"能正确分析 HSV
- [ ] 文字摘要准确显示色调和饱和度等级
- [ ] HSV 三个通道直方图正确渲染
- [ ] UI 风格现代、圆角、无棱角感
- [ ] 窗口可正常拖拽移动（Tauri 默认支持）
- [ ] Tauri build 成功生成 .exe 文件
