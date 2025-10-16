<template>
  <div :style="computedStyles">
    <h3 :style="titleStyle">{{ title }}</h3>
    <p :style="contentStyle">{{ content }}</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: 'Card Title'
  },
  content: {
    type: String,
    default: 'Card content goes here. You can add any text or information.'
  },
  styles: {
    type: Object,
    default: () => ({})
  }
})

const computedStyles = computed(() => ({
  padding: '20px',
  margin: '10px',
  border: '1px solid #ddd',
  borderRadius: '8px',
  backgroundColor: 'white',
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  ...props.styles
}))

const titleStyle = computed(() => ({
  margin: '0 0 10px 0',
  fontSize: '18px',
  fontWeight: '600',
  color: '#2c3e50'
}))

const contentStyle = computed(() => ({
  margin: '0',
  fontSize: '14px',
  lineHeight: '1.5',
  color: '#555'
}))
</script>

<style scoped>
div {
  transition: box-shadow 0.2s ease;
}

div:hover {
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}
</style>
