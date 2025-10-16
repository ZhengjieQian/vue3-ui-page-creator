<template>
  <div class="table-container">
    <table :style="computedStyles">
      <thead>
        <tr>
          <th v-for="col in cols" :key="`header-${col}`" :style="cellStyle">
            Header {{ col }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="`row-${row}`">
          <td v-for="col in cols" :key="`cell-${row}-${col}`" :style="cellStyle">
            Cell {{ row }}-{{ col }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  rows: {
    type: Number,
    default: 3,
    validator: (value) => value > 0 && value <= 20
  },
  cols: {
    type: Number,
    default: 3,
    validator: (value) => value > 0 && value <= 10
  },
  styles: {
    type: Object,
    default: () => ({})
  }
})

const computedStyles = computed(() => ({
  margin: '10px',
  border: '1px solid #ccc',
  borderCollapse: 'collapse',
  width: '100%',
  minWidth: '200px',
  ...props.styles
}))

const cellStyle = computed(() => ({
  border: '1px solid #ccc',
  padding: '8px',
  textAlign: 'left',
  minWidth: '60px'
}))
</script>

<style scoped>
.table-container {
  overflow-x: auto;
}

table {
  font-size: 14px;
  table-layout: auto;
}

th {
  background: #f8f9fa;
  font-weight: 600;
  position: sticky;
  top: 0;
}

td {
  vertical-align: top;
}

tr:hover {
  background-color: #f5f5f5;
}
</style>
