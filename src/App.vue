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