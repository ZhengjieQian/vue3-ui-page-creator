<template>
  <ul :style="computedStyles">
    <li v-for="(item, index) in itemsList" :key="index" :style="itemStyle">
      {{ item }}
    </li>
  </ul>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: {
    type: String,
    default: 'Item 1, Item 2, Item 3'
  },
  styles: {
    type: Object,
    default: () => ({})
  }
})

const itemsList = computed(() => {
  return props.items.split(',').map(item => item.trim()).filter(item => item)
})

const computedStyles = computed(() => ({
  margin: '10px',
  padding: '10px',
  listStyle: 'disc',
  ...props.styles
}))

const itemStyle = computed(() => ({
  margin: '4px 0',
  padding: '2px 0'
}))
</script>

<style scoped>
ul {
  margin: 0;
  padding-left: 20px;
}
</style>
