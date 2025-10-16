import { createApp } from 'vue'
import App from './App.vue'

// Import components
import HeaderComponent from './components/HeaderComponent.vue'
import TextComponent from './components/TextComponent.vue'
import ImageComponent from './components/ImageComponent.vue'
import ButtonComponent from './components/ButtonComponent.vue'
import TableComponent from './components/TableComponent.vue'
import ListComponent from './components/ListComponent.vue'
import CardComponent from './components/CardComponent.vue'
import ContainerComponent from './components/ContainerComponent.vue'
import AuthModal from './components/AuthModal.vue'
import TemplateManager from './components/TemplateManager.vue'

const app = createApp(App)

// Register components globally
app.component('HeaderComponent', HeaderComponent)
app.component('TextComponent', TextComponent)
app.component('ImageComponent', ImageComponent)
app.component('ButtonComponent', ButtonComponent)
app.component('TableComponent', TableComponent)
app.component('ListComponent', ListComponent)
app.component('CardComponent', CardComponent)
app.component('ContainerComponent', ContainerComponent)
app.component('AuthModal', AuthModal)
app.component('TemplateManager', TemplateManager)

app.mount('#app')
