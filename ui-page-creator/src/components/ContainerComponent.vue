<template>
  <div :style="computedStyles">
    <div class="container-content">
      <slot>
        <p style="color: #999; font-style: italic;">Container - Drop components here</p>
      </slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  styles: {
    type: Object,
    default: () => ({})
  }
})

const computedStyles = computed(() => ({
  padding: '20px',
  margin: '10px',
  border: '2px dashed #ccc',
  borderRadius: '8px',
  backgroundColor: '#f8f9fa',
  minHeight: '100px',
  ...props.styles
}))
</script>

<style scoped>
.container-content {
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.container-content > * {
  margin: 5px;
}
</style>
