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