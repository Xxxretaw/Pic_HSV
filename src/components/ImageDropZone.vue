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