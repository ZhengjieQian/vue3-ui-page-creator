<template>
  <div id="app" class="ui-page-creator">
    <!-- Header -->
    <header class="header">
      <div class="header-left">
        <h1>UI Page Creator</h1>
        <div class="zoom-controls">
          <button @click="zoomOut" :disabled="zoomLevel <= 0.25">-</button>
          <span>{{ Math.round(zoomLevel * 100) }}%</span>
          <button @click="zoomIn" :disabled="zoomLevel >= 2">+</button>
        </div>
      </div>
      <div class="header-right">
        <div class="device-preview">
          <button 
            v-for="device in devices" 
            :key="device.name"
            @click="setDevicePreview(device)"
            :class="{ active: currentDevice.name === device.name }"
            class="device-btn"
          >
            {{ device.icon }}
          </button>
        </div>
        
        <!-- User Section -->
        <div v-if="!user" class="user-section">
          <button @click="showAuthModal = true" class="btn-primary">Login/Register</button>
        </div>
        
        <div v-else class="user-section">
          <span class="user-name">Welcome, {{ user.username }}!</span>
          <button @click="showTemplateManager = !showTemplateManager" class="btn-secondary">
            My Templates
          </button>
          <button @click="saveTemplate" class="btn-primary">Save Template</button>
          <button @click="exportHTML" class="btn-secondary">Export HTML</button>
          <button @click="logout" class="btn-secondary">Logout</button>
        </div>
      </div>
    </header>

    <!-- Main Layout -->
    <div class="main-layout">
      <!-- Component Library Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-section">
          <h3>Components</h3>
          <div class="component-list">
            <div 
              v-for="component in componentLibrary" 
              :key="component.type"
              class="component-item"
              draggable="true"
              @dragstart="onDragStart($event, component)"
            >
              <div class="component-icon">{{ component.icon }}</div>
              <span>{{ component.name }}</span>
            </div>
          </div>
        </div>
        
        <div class="sidebar-section">
          <h3>Predefined Templates</h3>
          <div class="template-list">
            <div 
              v-for="template in predefinedTemplates" 
              :key="template.id"
              class="template-item"
              @click="loadPredefinedTemplate(template)"
            >
              <div class="template-preview">{{ template.preview }}</div>
              <span>{{ template.name }}</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- Canvas Area -->
      <main class="canvas-container">
        <div 
          class="canvas"
          :style="{ 
            transform: `scale(${zoomLevel})`,
            width: currentDevice.width + 'px',
            minHeight: currentDevice.height + 'px'
          }"
          @drop="onDrop"
          @dragover.prevent
          @click="deselectComponent"
        >
          <div 
            v-for="component in pageComponents" 
            :key="component.id"
            class="canvas-component"
            :class="{ 
              selected: selectedComponent?.id === component.id,
              dragging: isDragging && selectedComponent?.id === component.id
            }"
            :style="getComponentStyle(component)"
            @click.stop="selectComponent(component)"
            @mousedown="startDrag(component, $event)"
          >
            <component 
              :is="component.type" 
              v-bind="component.props"
              :style="component.styles"
            />
            <div v-if="selectedComponent?.id === component.id" class="component-controls">
              <button @click="deleteComponent(component.id)" class="delete-btn">×</button>
              <div class="resize-handles">
                <div 
                  class="resize-handle resize-right" 
                  @mousedown="startResize(component, $event, 'right')"
                ></div>
                <div 
                  class="resize-handle resize-bottom" 
                  @mousedown="startResize(component, $event, 'bottom')"
                ></div>
                <div 
                  class="resize-handle resize-corner" 
                  @mousedown="startResize(component, $event, 'right bottom')"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <!-- Property Panel -->
      <aside class="property-panel" v-if="selectedComponent">
        <h3>Properties</h3>
        <div class="property-form">
          <div v-for="prop in getComponentProperties(selectedComponent.type)" :key="prop.key" class="property-field">
            <label>{{ prop.label }}</label>
            <input 
              v-if="prop.type === 'text'"
              v-model="selectedComponent.props[prop.key]"
              type="text"
            />
            <input 
              v-else-if="prop.type === 'number'"
              v-model.number="selectedComponent.props[prop.key]"
              type="number"
            />
            <input 
              v-else-if="prop.type === 'color'"
              v-model="selectedComponent.props[prop.key]"
              type="color"
            />
            <textarea 
              v-else-if="prop.type === 'textarea'"
              v-model="selectedComponent.props[prop.key]"
            ></textarea>
          </div>
          
          <div class="style-section">
            <h4>Styles</h4>
            <div class="style-field">
              <label>Width</label>
              <input v-model="selectedComponent.styles.width" type="text" placeholder="e.g., 200px, 50%" />
            </div>
            <div class="style-field">
              <label>Height</label>
              <input v-model="selectedComponent.styles.height" type="text" placeholder="e.g., 100px, auto" />
            </div>
            <div class="style-field">
              <label>Background Color</label>
              <input v-model="selectedComponent.styles.backgroundColor" type="color" />
            </div>
            <div class="style-field">
              <label>Text Color</label>
              <input v-model="selectedComponent.styles.color" type="color" />
            </div>
            <div class="style-field">
              <label>Font Size</label>
              <input v-model="selectedComponent.styles.fontSize" type="text" placeholder="e.g., 16px" />
            </div>
            <div class="style-field">
              <label>Margin</label>
              <input v-model="selectedComponent.styles.margin" type="text" placeholder="e.g., 10px" />
            </div>
            <div class="style-field">
              <label>Padding</label>
              <input v-model="selectedComponent.styles.padding" type="text" placeholder="e.g., 10px" />
            </div>
          </div>
        </div>
      </aside>
    </div>

    <!-- Template Manager Modal -->
    <div v-if="showTemplateManager" class="template-manager-modal">
      <div class="template-manager-content">
        <div class="template-manager-header">
          <h2>My Templates</h2>
          <button @click="showTemplateManager = false" class="close-btn">×</button>
        </div>
        <TemplateManager @load-template="loadUserTemplate" />
      </div>
    </div>

    <!-- Auth Modal -->
    <AuthModal 
      :show-modal="showAuthModal" 
      @close="showAuthModal = false"
      @success="handleAuthSuccess"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { v4 as uuidv4 } from 'uuid'
import { templatesAPI } from './services/api'
import AuthModal from './components/AuthModal.vue'
import TemplateManager from './components/TemplateManager.vue'

// Reactive state
const zoomLevel = ref(1)
const selectedComponent = ref(null)
const pageComponents = ref([])
const isDragging = ref(false)
const dragOffset = ref({ x: 0, y: 0 })
const user = ref(null)
const showAuthModal = ref(false)
const showTemplateManager = ref(false)

// Device preview
const devices = ref([
  { name: 'Desktop', icon: '🖥️', width: 1200, height: 800 },
  { name: 'Tablet', icon: '📱', width: 768, height: 1024 },
  { name: 'Mobile', icon: '📱', width: 375, height: 667 }
])

const currentDevice = ref(devices.value[0])

// Component library
const componentLibrary = ref([
  { type: 'HeaderComponent', name: 'Header', icon: '📄' },
  { type: 'TextComponent', name: 'Text', icon: '📝' },
  { type: 'ImageComponent', name: 'Image', icon: '🖼️' },
  { type: 'ButtonComponent', name: 'Button', icon: '🔘' },
  { type: 'TableComponent', name: 'Table', icon: '📊' },
  { type: 'ListComponent', name: 'List', icon: '📋' },
  { type: 'CardComponent', name: 'Card', icon: '🃏' },
  { type: 'ContainerComponent', name: 'Container', icon: '📦' }
])

// Predefined templates
const predefinedTemplates = ref([
  { 
    id: 1, 
    name: 'Landing Page', 
    preview: '🏠',
    components: [
      {
        id: 'landing-header',
        type: 'HeaderComponent',
        x: 50,
        y: 50,
        props: { text: 'Welcome to Our Website', level: 1 },
        styles: { fontSize: '32px', fontWeight: 'bold', textAlign: 'center', color: '#2c3e50' }
      },
      {
        id: 'landing-text',
        type: 'TextComponent',
        x: 50,
        y: 120,
        props: { text: 'This is a beautiful landing page template. Customize it to match your brand and add your own content.' },
        styles: { fontSize: '18px', textAlign: 'center', color: '#555', maxWidth: '600px' }
      },
      {
        id: 'landing-button',
        type: 'ButtonComponent',
        x: 300,
        y: 200,
        props: { text: 'Get Started', variant: 'primary' },
        styles: { fontSize: '16px', padding: '15px 30px' }
      },
      {
        id: 'landing-image',
        type: 'ImageComponent',
        x: 200,
        y: 280,
        props: { src: 'https://via.placeholder.com/400x200/3498db/ffffff?text=Hero+Image', alt: 'Hero Image' },
        styles: { width: '400px', height: '200px', borderRadius: '8px' }
      }
    ]
  },
  { 
    id: 2, 
    name: 'Dashboard', 
    preview: '📊',
    components: [
      {
        id: 'dashboard-header',
        type: 'HeaderComponent',
        x: 50,
        y: 30,
        props: { text: 'Dashboard', level: 1 },
        styles: { fontSize: '28px', fontWeight: 'bold', color: '#2c3e50' }
      },
      {
        id: 'dashboard-card1',
        type: 'CardComponent',
        x: 50,
        y: 100,
        props: { title: 'Total Users', content: '1,234 active users' },
        styles: { width: '200px', backgroundColor: '#e8f5e8' }
      },
      {
        id: 'dashboard-card2',
        type: 'CardComponent',
        x: 270,
        y: 100,
        props: { title: 'Revenue', content: '$12,345 this month' },
        styles: { width: '200px', backgroundColor: '#e8f4f8' }
      },
      {
        id: 'dashboard-table',
        type: 'TableComponent',
        x: 50,
        y: 300,
        props: { rows: 4, cols: 3 },
        styles: { width: '400px' }
      }
    ]
  },
  { 
    id: 3, 
    name: 'Blog Post', 
    preview: '📝',
    components: [
      {
        id: 'blog-title',
        type: 'HeaderComponent',
        x: 50,
        y: 30,
        props: { text: 'How to Build Amazing Web Pages', level: 1 },
        styles: { fontSize: '30px', fontWeight: 'bold', color: '#2c3e50', maxWidth: '600px' }
      },
      {
        id: 'blog-meta',
        type: 'TextComponent',
        x: 50,
        y: 100,
        props: { text: 'Published on January 15, 2024 • 5 min read' },
        styles: { fontSize: '14px', color: '#888', fontStyle: 'italic' }
      },
      {
        id: 'blog-image',
        type: 'ImageComponent',
        x: 50,
        y: 140,
        props: { src: 'https://via.placeholder.com/600x300/34495e/ffffff?text=Blog+Image', alt: 'Blog Image' },
        styles: { width: '600px', height: '300px', borderRadius: '8px' }
      },
      {
        id: 'blog-content1',
        type: 'TextComponent',
        x: 50,
        y: 470,
        props: { text: 'Building amazing web pages has never been easier. With modern tools and frameworks, you can create stunning websites that engage your audience and deliver exceptional user experiences.' },
        styles: { fontSize: '16px', lineHeight: '1.6', color: '#333', maxWidth: '600px' }
      },
      {
        id: 'blog-content2',
        type: 'TextComponent',
        x: 50,
        y: 550,
        props: { text: 'In this comprehensive guide, we\'ll explore the key principles of web design, from layout and typography to color theory and user experience design.' },
        styles: { fontSize: '16px', lineHeight: '1.6', color: '#333', maxWidth: '600px' }
      }
    ]
  },
  { 
    id: 4, 
    name: 'Contact Form', 
    preview: '📧',
    components: [
      {
        id: 'contact-header',
        type: 'HeaderComponent',
        x: 200,
        y: 50,
        props: { text: 'Contact Us', level: 1 },
        styles: { fontSize: '28px', fontWeight: 'bold', textAlign: 'center', color: '#2c3e50' }
      },
      {
        id: 'contact-text',
        type: 'TextComponent',
        x: 200,
        y: 100,
        props: { text: 'Get in touch with us. We\'d love to hear from you!' },
        styles: { fontSize: '16px', textAlign: 'center', color: '#555', maxWidth: '400px' }
      },
      {
        id: 'contact-card',
        type: 'CardComponent',
        x: 150,
        y: 150,
        props: { 
          title: 'Send us a Message', 
          content: 'Fill out the form below and we\'ll get back to you as soon as possible.' 
        },
        styles: { width: '500px', padding: '30px', textAlign: 'center' }
      },
      {
        id: 'contact-button',
        type: 'ButtonComponent',
        x: 350,
        y: 350,
        props: { text: 'Send Message', variant: 'primary' },
        styles: { fontSize: '16px', padding: '12px 25px' }
      }
    ]
  }
])

// Methods
const zoomIn = () => {
  if (zoomLevel.value < 2) {
    zoomLevel.value += 0.25
  }
}

const zoomOut = () => {
  if (zoomLevel.value > 0.25) {
    zoomLevel.value -= 0.25
  }
}

const setDevicePreview = (device) => {
  currentDevice.value = device
}

const onDragStart = (event, component) => {
  event.dataTransfer.setData('text/plain', JSON.stringify(component))
}

const onDrop = (event) => {
  event.preventDefault()
  const componentData = JSON.parse(event.dataTransfer.getData('text/plain'))
  const rect = event.currentTarget.getBoundingClientRect()
  const x = (event.clientX - rect.left) / zoomLevel.value
  const y = (event.clientY - rect.top) / zoomLevel.value
  
  const newComponent = {
    id: uuidv4(),
    type: componentData.type,
    x: x - 50, // Center the component
    y: y - 25,
    props: getDefaultProps(componentData.type),
    styles: getDefaultStyles(componentData.type)
  }
  
  pageComponents.value.push(newComponent)
  selectComponent(newComponent)
}

const selectComponent = (component) => {
  selectedComponent.value = component
}

const deselectComponent = () => {
  selectedComponent.value = null
}

const deleteComponent = (id) => {
  pageComponents.value = pageComponents.value.filter(c => c.id !== id)
  if (selectedComponent.value?.id === id) {
    selectedComponent.value = null
  }
}

const startDrag = (component, event) => {
  if (event.target.classList.contains('delete-btn') || event.target.classList.contains('resize-handle')) return
  
  // Select the component if not already selected
  if (selectedComponent.value?.id !== component.id) {
    selectComponent(component)
  }
  
  isDragging.value = true
  const rect = event.currentTarget.getBoundingClientRect()
  const canvasRect = event.currentTarget.closest('.canvas').getBoundingClientRect()
  
  dragOffset.value = {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  }
  
  const handleMouseMove = (e) => {
    if (!isDragging.value) return
    component.x = (e.clientX - canvasRect.left) / zoomLevel.value - dragOffset.value.x
    component.y = (e.clientY - canvasRect.top) / zoomLevel.value - dragOffset.value.y
  }
  
  const handleMouseUp = () => {
    isDragging.value = false
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }
  
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

const startResize = (component, event, direction) => {
  event.stopPropagation()
  const startX = event.clientX
  const startY = event.clientY
  const startWidth = parseInt(component.styles.width) || 200
  const startHeight = parseInt(component.styles.height) || 100
  
  const handleMouseMove = (e) => {
    const deltaX = e.clientX - startX
    const deltaY = e.clientY - startY
    
    if (direction.includes('right')) {
      component.styles.width = Math.max(50, startWidth + deltaX) + 'px'
    }
    if (direction.includes('bottom')) {
      component.styles.height = Math.max(30, startHeight + deltaY) + 'px'
    }
  }
  
  const handleMouseUp = () => {
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
  }
  
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

const getComponentStyle = (component) => {
  return {
    position: 'absolute',
    left: `${component.x}px`,
    top: `${component.y}px`,
    ...component.styles
  }
}

const getDefaultProps = (type) => {
  const defaults = {
    HeaderComponent: { text: 'Header', level: 1 },
    TextComponent: { text: 'Sample text content' },
    ImageComponent: { src: 'https://via.placeholder.com/200x150', alt: 'Image' },
    ButtonComponent: { text: 'Button', variant: 'primary' },
    TableComponent: { rows: 3, cols: 3 },
    ListComponent: { items: 'Item 1, Item 2, Item 3' },
    CardComponent: { title: 'Card Title', content: 'Card content' },
    ContainerComponent: { children: [] }
  }
  return defaults[type] || {}
}

const getDefaultStyles = (type) => {
  const defaults = {
    HeaderComponent: { fontSize: '24px', fontWeight: 'bold', margin: '10px', width: '300px', height: 'auto' },
    TextComponent: { fontSize: '16px', margin: '10px', width: '300px', height: 'auto' },
    ImageComponent: { width: '200px', height: '150px', margin: '10px' },
    ButtonComponent: { padding: '10px 20px', margin: '10px', borderRadius: '4px', width: '120px', height: 'auto' },
    TableComponent: { margin: '10px', border: '1px solid #ccc', width: '400px', height: 'auto' },
    ListComponent: { margin: '10px', padding: '10px', width: '250px', height: 'auto' },
    CardComponent: { padding: '20px', margin: '10px', border: '1px solid #ddd', borderRadius: '8px', width: '300px', height: 'auto' },
    ContainerComponent: { padding: '20px', margin: '10px', border: '2px dashed #ccc', width: '400px', height: '200px' }
  }
  return defaults[type] || {}
}

const getComponentProperties = (type) => {
  const properties = {
    HeaderComponent: [
      { key: 'text', label: 'Text', type: 'text' },
      { key: 'level', label: 'Level', type: 'number' }
    ],
    TextComponent: [
      { key: 'text', label: 'Text', type: 'textarea' }
    ],
    ImageComponent: [
      { key: 'src', label: 'Image URL', type: 'text' },
      { key: 'alt', label: 'Alt Text', type: 'text' }
    ],
    ButtonComponent: [
      { key: 'text', label: 'Text', type: 'text' },
      { key: 'variant', label: 'Variant', type: 'text' }
    ],
    TableComponent: [
      { key: 'rows', label: 'Rows', type: 'number' },
      { key: 'cols', label: 'Columns', type: 'number' }
    ],
    ListComponent: [
      { key: 'items', label: 'Items (comma separated)', type: 'textarea' }
    ],
    CardComponent: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'content', label: 'Content', type: 'textarea' }
    ]
  }
  return properties[type] || []
}

// Authentication methods
const handleAuthSuccess = (userData) => {
  user.value = userData
  showAuthModal.value = false
}

const logout = () => {
  localStorage.removeItem('authToken')
  localStorage.removeItem('user')
  user.value = null
  showTemplateManager.value = false
}

// Template methods
const saveTemplate = async () => {
  if (!user.value) {
    showAuthModal.value = true
    return
  }

  if (pageComponents.value.length === 0) {
    alert('No components to save! Add some components first.')
    return
  }

  const templateName = prompt('Template name:')
  if (!templateName) return

  const templateDescription = prompt('Template description (optional):') || ''

  try {
    // Generate HTML content
    const htmlResponse = await templatesAPI.generateHTML(pageComponents.value)
    const htmlContent = htmlResponse.data.html

    await templatesAPI.saveTemplate({
      name: templateName,
      description: templateDescription,
      components: pageComponents.value,
      htmlContent: htmlContent,
      isPublic: false
    })

    alert(`Template "${templateName}" saved successfully!`)
  } catch (error) {
    console.error('Failed to save template:', error)
    alert('Failed to save template. Please try again.')
  }
}

const loadPredefinedTemplate = (template) => {
  pageComponents.value = template.components.map(comp => ({
    ...comp,
    id: uuidv4() // Generate new IDs to avoid conflicts
  }))
  selectedComponent.value = null
}

const loadUserTemplate = (template) => {
  pageComponents.value = template.json_data.map(comp => ({
    ...comp,
    id: uuidv4() // Generate new IDs to avoid conflicts
  }))
  selectedComponent.value = null
  showTemplateManager.value = false
}

const exportHTML = async () => {
  if (pageComponents.value.length === 0) {
    alert('No components to export! Add some components first.')
    return
  }

  try {
    const response = await templatesAPI.generateHTML(pageComponents.value)
    const html = response.data.html

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.download = 'page.html'
    link.click()
    
    URL.revokeObjectURL(url)
    alert('HTML file exported successfully!')
  } catch (error) {
    console.error('Failed to export HTML:', error)
    alert('Failed to export HTML. Please try again.')
  }
}

// Initialize user from localStorage
onMounted(() => {
  const savedUser = localStorage.getItem('user')
  if (savedUser) {
    user.value = JSON.parse(savedUser)
  }
})
</script>

<style scoped>
.ui-page-creator {
  height: 100vh;
  display: flex;
  flex-direction: column;
  font-family: Arial, sans-serif;
}

.header {
  background: #2c3e50;
  color: white;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.header h1 {
  margin: 0;
  font-size: 1.5rem;
}

.zoom-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.zoom-controls button {
  background: #34495e;
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  width: 30px;
  height: 30px;
}

.zoom-controls button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.device-preview {
  display: flex;
  gap: 0.25rem;
  margin-right: 1rem;
}

.device-btn {
  background: #34495e;
  color: white;
  border: none;
  padding: 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s;
}

.device-btn:hover {
  background: #3498db;
}

.device-btn.active {
  background: #e74c3c;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.user-name {
  font-size: 0.9rem;
  color: #ecf0f1;
}

.btn-primary, .btn-secondary {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.main-layout {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar {
  width: 250px;
  background: #ecf0f1;
  border-right: 1px solid #bdc3c7;
  overflow-y: auto;
  padding: 1rem;
}

.sidebar-section {
  margin-bottom: 2rem;
}

.sidebar-section h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.1rem;
}

.component-list, .template-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.component-item, .template-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: white;
  border: 1px solid #bdc3c7;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.component-item:hover, .template-item:hover {
  background: #e8f4f8;
  border-color: #3498db;
}

.component-icon {
  font-size: 1.2rem;
}

.canvas-container {
  flex: 1;
  background: #f8f9fa;
  overflow: auto;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 20px;
}

.canvas {
  background: white;
  position: relative;
  transform-origin: top center;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  border-radius: 8px;
  overflow: hidden;
}

.canvas-component {
  cursor: move;
  border: 2px solid transparent;
  transition: border-color 0.2s;
  user-select: none;
}

.canvas-component:hover {
  border-color: #3498db;
}

.canvas-component.selected {
  border-color: #e74c3c;
}

.canvas-component.dragging {
  opacity: 0.8;
  z-index: 1000;
}

.component-controls {
  position: absolute;
  top: -10px;
  right: -10px;
}

.delete-btn {
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  cursor: pointer;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.resize-handles {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.resize-handle {
  position: absolute;
  background: #3498db;
  pointer-events: all;
  z-index: 5;
}

.resize-right {
  top: 50%;
  right: -5px;
  width: 10px;
  height: 20px;
  transform: translateY(-50%);
  cursor: ew-resize;
}

.resize-bottom {
  bottom: -5px;
  left: 50%;
  width: 20px;
  height: 10px;
  transform: translateX(-50%);
  cursor: ns-resize;
}

.resize-corner {
  bottom: -5px;
  right: -5px;
  width: 10px;
  height: 10px;
  cursor: nw-resize;
}

.property-panel {
  width: 300px;
  background: #ecf0f1;
  border-left: 1px solid #bdc3c7;
  overflow-y: auto;
  padding: 1rem;
}

.property-panel h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
}

.property-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.property-field, .style-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.property-field label, .style-field label {
  font-weight: 500;
  color: #2c3e50;
  font-size: 0.9rem;
}

.property-field input, .property-field textarea,
.style-field input {
  padding: 0.5rem;
  border: 1px solid #bdc3c7;
  border-radius: 4px;
  font-size: 0.9rem;
}

.style-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #bdc3c7;
}

.style-section h4 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1rem;
}

.template-manager-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.template-manager-content {
  background: white;
  border-radius: 8px;
  width: 80%;
  height: 80%;
  max-width: 1200px;
  display: flex;
  flex-direction: column;
}

.template-manager-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #ddd;
}

.template-manager-header h2 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: #333;
}
</style>