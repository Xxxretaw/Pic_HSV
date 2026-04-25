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