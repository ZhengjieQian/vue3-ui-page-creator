<template>
  <component :is="`h${level}`" :style="computedStyles">
    {{ text }}
  </component>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  text: {
    type: String,
    default: 'Header'
  },
  level: {
    type: Number,
    default: 1,
    validator: (value) => value >= 1 && value <= 6
  },
  styles: {
    type: Object,
    default: () => ({})
  }
})

const computedStyles = computed(() => ({
  fontSize: '24px',
  fontWeight: 'bold',
  margin: '10px',
  ...props.styles
}))
</script>

<style scoped>
h1, h2, h3, h4, h5, h6 {
  margin: 0;
  line-height: 1.2;
}
</style>
