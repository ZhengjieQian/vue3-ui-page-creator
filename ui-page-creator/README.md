# UI Page Creator

A powerful Vue 3-based drag-and-drop page builder that allows users to create beautiful web pages without coding.

## Features

### 🎨 Drag & Drop Interface
- Intuitive drag-and-drop functionality for all components
- Real-time component positioning and resizing
- Visual feedback during interactions

### 📱 Responsive Design
- Device preview modes (Desktop, Tablet, Mobile)
- Real-time canvas resizing based on device selection
- Responsive component layouts

### 🧩 Component Library
- **Header Component**: Customizable headers with different levels (H1-H6)
- **Text Component**: Rich text content with styling options
- **Image Component**: Image display with error handling
- **Button Component**: Interactive buttons with multiple variants
- **Table Component**: Data tables with customizable rows and columns
- **List Component**: Bulleted lists with custom items
- **Card Component**: Content cards with titles and descriptions
- **Container Component**: Layout containers for organizing content

### ⚙️ Property Panel
- Real-time component property editing
- Style customization (colors, fonts, spacing, etc.)
- Live preview of changes

### 📋 Template System
- Save custom templates for reuse
- Load saved templates from local storage
- Predefined templates:
  - Landing Page
  - Dashboard
  - Blog Post
  - Contact Form

### 🔍 Preview & Export
- Live preview in new window
- Zoom controls (25% - 200%)
- Component selection and deletion

## Getting Started

### Prerequisites
- Node.js (version 20.19.0 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ui-page-creator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Usage

### Creating a Page

1. **Drag Components**: Drag components from the left sidebar onto the canvas
2. **Position Elements**: Click and drag components to position them
3. **Customize Properties**: Select a component to edit its properties in the right panel
4. **Style Components**: Modify colors, fonts, spacing, and other styles
5. **Preview**: Use the Preview button to see your page in a new window

### Using Templates

1. **Load Predefined Templates**: Click on any template in the Templates section
2. **Save Custom Templates**: Click "Save Template" to save your current design
3. **Load Saved Templates**: Click "Load Template" to browse and load saved designs

### Device Preview

- Use the device buttons in the header to preview your design on different screen sizes
- Desktop: 1200x800px
- Tablet: 768x1024px
- Mobile: 375x667px

### Zoom Controls

- Use the +/- buttons to zoom in and out
- Zoom range: 25% to 200%
- Perfect for detailed editing or overview

## Component Properties

### Header Component
- **Text**: The header content
- **Level**: Header level (1-6)

### Text Component
- **Text**: The text content

### Image Component
- **Image URL**: Source URL for the image
- **Alt Text**: Alternative text for accessibility

### Button Component
- **Text**: Button label
- **Variant**: Button style (primary, secondary, success, danger)

### Table Component
- **Rows**: Number of table rows
- **Columns**: Number of table columns

### List Component
- **Items**: Comma-separated list items

### Card Component
- **Title**: Card title
- **Content**: Card description

## Styling Options

All components support these styling options:
- Width and Height
- Background Color
- Text Color
- Font Size
- Margin and Padding
- Border and Border Radius
- And more...

## Technical Details

### Built With
- Vue 3 with Composition API
- Vite for build tooling
- VueUse for utilities
- UUID for unique identifiers
- Local Storage for template persistence

### Project Structure
```
src/
├── components/          # Reusable UI components
│   ├── HeaderComponent.vue
│   ├── TextComponent.vue
│   ├── ImageComponent.vue
│   ├── ButtonComponent.vue
│   ├── TableComponent.vue
│   ├── ListComponent.vue
│   ├── CardComponent.vue
│   └── ContainerComponent.vue
├── App.vue             # Main application component
└── main.js             # Application entry point
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Future Enhancements

- [ ] More component types (forms, charts, etc.)
- [ ] Component animations
- [ ] Export to HTML/CSS
- [ ] Collaborative editing
- [ ] Component library extensions
- [ ] Advanced layout tools (grid, flexbox)
- [ ] Theme system
- [ ] Component nesting
- [ ] Undo/Redo functionality