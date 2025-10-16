<template>
  <div class="template-manager">
    <div class="template-header">
      <h3>My Templates</h3>
      <button @click="refreshTemplates" class="refresh-btn">🔄 Refresh</button>
    </div>
    
    <div v-if="loading" class="loading">
      Loading templates...
    </div>
    
    <div v-else-if="templates.length === 0" class="empty-state">
      <p>No templates saved yet.</p>
      <p>Create a design and save it as a template!</p>
    </div>
    
    <div v-else class="template-grid">
      <div 
        v-for="template in templates" 
        :key="template.id"
        class="template-card"
        @click="loadTemplate(template)"
      >
        <div class="template-preview">
          <div class="template-icon">📄</div>
        </div>
        <div class="template-info">
          <h4>{{ template.name }}</h4>
          <p v-if="template.description">{{ template.description }}</p>
          <div class="template-meta">
            <span class="template-date">{{ formatDate(template.created_at) }}</span>
            <span v-if="template.is_public" class="public-badge">Public</span>
          </div>
          <div v-if="template.categories.length > 0" class="template-categories">
            <span 
              v-for="category in template.categories" 
              :key="category"
              class="category-tag"
            >
              {{ category }}
            </span>
          </div>
        </div>
        <div class="template-actions">
          <button @click.stop="editTemplate(template)" class="action-btn edit-btn">✏️</button>
          <button @click.stop="deleteTemplate(template.id)" class="action-btn delete-btn">🗑️</button>
        </div>
      </div>
    </div>
    
    <!-- Edit Template Modal -->
    <div v-if="editingTemplate" class="edit-modal">
      <div class="edit-content">
        <div class="edit-header">
          <h3>Edit Template</h3>
          <button @click="closeEditModal" class="close-btn">×</button>
        </div>
        
        <form @submit.prevent="saveTemplateChanges" class="edit-form">
          <div class="form-group">
            <label>Template Name</label>
            <input v-model="editForm.name" type="text" required />
          </div>
          
          <div class="form-group">
            <label>Description</label>
            <textarea v-model="editForm.description" rows="3"></textarea>
          </div>
          
          <div class="form-group">
            <label>
              <input v-model="editForm.isPublic" type="checkbox" />
              Make this template public
            </label>
          </div>
          
          <div class="form-group">
            <label>Categories</label>
            <div class="category-checkboxes">
              <label v-for="category in categories" :key="category.id" class="checkbox-label">
                <input 
                  type="checkbox" 
                  :value="category.id"
                  v-model="editForm.categoryIds"
                />
                {{ category.name }}
              </label>
            </div>
          </div>
          
          <div class="form-actions">
            <button type="button" @click="closeEditModal" class="cancel-btn">Cancel</button>
            <button type="submit" class="save-btn" :disabled="saving">
              {{ saving ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { templatesAPI, categoriesAPI } from '../services/api'

const emit = defineEmits(['load-template'])

const templates = ref([])
const categories = ref([])
const loading = ref(false)
const saving = ref(false)
const editingTemplate = ref(null)

const editForm = reactive({
  name: '',
  description: '',
  isPublic: false,
  categoryIds: []
})

const loadTemplates = async () => {
  loading.value = true
  try {
    const response = await templatesAPI.getMyTemplates()
    templates.value = response.data.templates
  } catch (error) {
    console.error('Failed to load templates:', error)
  } finally {
    loading.value = false
  }
}

const loadCategories = async () => {
  try {
    const response = await categoriesAPI.getCategories()
    categories.value = response.data.categories
  } catch (error) {
    console.error('Failed to load categories:', error)
  }
}

const refreshTemplates = () => {
  loadTemplates()
}

const loadTemplate = (template) => {
  emit('load-template', template)
}

const editTemplate = (template) => {
  editingTemplate.value = template
  editForm.name = template.name
  editForm.description = template.description || ''
  editForm.isPublic = template.is_public
  editForm.categoryIds = template.categories.map(cat => 
    categories.value.find(c => c.name === cat)?.id
  ).filter(Boolean)
}

const closeEditModal = () => {
  editingTemplate.value = null
  editForm.name = ''
  editForm.description = ''
  editForm.isPublic = false
  editForm.categoryIds = []
}

const saveTemplateChanges = async () => {
  saving.value = true
  try {
    await templatesAPI.updateTemplate(editingTemplate.value.id, {
      name: editForm.name,
      description: editForm.description,
      isPublic: editForm.isPublic,
      categoryIds: editForm.categoryIds
    })
    
    // Refresh templates
    await loadTemplates()
    closeEditModal()
    alert('Template updated successfully!')
  } catch (error) {
    console.error('Failed to update template:', error)
    alert('Failed to update template')
  } finally {
    saving.value = false
  }
}

const deleteTemplate = async (templateId) => {
  if (!confirm('Are you sure you want to delete this template?')) return
  
  try {
    await templatesAPI.deleteTemplate(templateId)
    await loadTemplates()
    alert('Template deleted successfully!')
  } catch (error) {
    console.error('Failed to delete template:', error)
    alert('Failed to delete template')
  }
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString()
}

onMounted(() => {
  loadTemplates()
  loadCategories()
})
</script>

<style scoped>
.template-manager {
  padding: 1rem;
}

.template-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.template-header h3 {
  margin: 0;
  color: #2c3e50;
}

.refresh-btn {
  background: #3498db;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.loading, .empty-state {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
}

.template-card {
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.template-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-color: #3498db;
}

.template-preview {
  text-align: center;
  margin-bottom: 1rem;
}

.template-icon {
  font-size: 3rem;
  color: #3498db;
}

.template-info h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.template-info p {
  margin: 0 0 1rem 0;
  color: #666;
  font-size: 0.9rem;
}

.template-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.template-date {
  font-size: 0.8rem;
  color: #999;
}

.public-badge {
  background: #27ae60;
  color: white;
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  font-size: 0.7rem;
}

.template-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.category-tag {
  background: #ecf0f1;
  color: #2c3e50;
  padding: 0.2rem 0.5rem;
  border-radius: 12px;
  font-size: 0.7rem;
}

.template-actions {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: flex;
  gap: 0.25rem;
}

.action-btn {
  background: rgba(255, 255, 255, 0.9);
  border: none;
  padding: 0.25rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
}

.edit-btn:hover {
  background: #3498db;
  color: white;
}

.delete-btn:hover {
  background: #e74c3c;
  color: white;
}

.edit-modal {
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

.edit-content {
  background: white;
  border-radius: 8px;
  padding: 2rem;
  width: 500px;
  max-width: 90vw;
  max-height: 80vh;
  overflow-y: auto;
}

.edit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.edit-header h3 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #999;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 500;
  color: #2c3e50;
}

.form-group input,
.form-group textarea {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.category-checkboxes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.5rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: normal;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
}

.cancel-btn {
  background: #95a5a6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
}

.save-btn {
  background: #3498db;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
}

.save-btn:disabled {
  background: #bdc3c7;
  cursor: not-allowed;
}
</style>
