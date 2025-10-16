# UI Page Creator

A powerful Vue 3-based drag-and-drop page builder with backend integration, user authentication, and template management.

## 🚀 Features

### 🎨 Visual Page Builder
- **Drag & Drop Interface**: Intuitive component placement and positioning
- **Real-time Editing**: Live property panel for component customization
- **Responsive Design**: Device preview modes (Desktop, Tablet, Mobile)
- **Zoom Controls**: 25% to 200% zoom for detailed editing
- **Component Resizing**: Drag handles for width, height, and corner resizing

### 🧩 Component Library
- **Header Component**: Customizable headers (H1-H6) with styling
- **Text Component**: Rich text content with full styling options
- **Image Component**: Image display with URL input and error handling
- **Button Component**: Interactive buttons with multiple variants
- **Table Component**: Data tables with customizable rows and columns
- **List Component**: Bulleted lists with custom items
- **Card Component**: Content cards with titles and descriptions
- **Container Component**: Layout containers for organizing content

### 🔐 User Authentication
- **User Registration**: Create accounts with username, email, and password
- **Secure Login**: JWT-based authentication with password hashing
- **Session Management**: Persistent login across browser sessions
- **User Profiles**: Personal template collections

### 💾 Template Management
- **Backend Storage**: Templates saved to SQLite database
- **Template Gallery**: Visual interface for managing saved templates
- **Public/Private**: Templates can be shared publicly or kept private
- **Categories**: Organize templates by categories
- **Edit Templates**: Update names, descriptions, and settings
- **Delete Templates**: Remove unwanted templates

### 📤 Export Features
- **HTML Export**: Generate complete HTML files from designs
- **Template Sharing**: Public templates accessible to all users
- **Backup & Restore**: Templates persist across devices

## 🛠 Tech Stack

### Frontend
- **Vue 3** with Composition API
- **Vite** for fast development and building
- **Axios** for API communication
- **VueUse** for utilities
- **UUID** for unique identifiers

### Backend
- **Node.js** with Express.js
- **SQLite** database for data persistence
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** for cross-origin requests

## 📁 Project Structure

```
vue3componentlibrary/
├── ui-page-creator/          # Frontend Vue 3 application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── HeaderComponent.vue
│   │   │   ├── TextComponent.vue
│   │   │   ├── ImageComponent.vue
│   │   │   ├── ButtonComponent.vue
│   │   │   ├── TableComponent.vue
│   │   │   ├── ListComponent.vue
│   │   │   ├── CardComponent.vue
│   │   │   ├── ContainerComponent.vue
│   │   │   ├── AuthModal.vue
│   │   │   └── TemplateManager.vue
│   │   ├── services/         # API services
│   │   │   └── api.js
│   │   ├── App.vue          # Main application component
│   │   └── main.js          # Application entry point
│   ├── package.json
│   └── vite.config.js
├── backend/                 # Backend API server
│   ├── server.js           # Express server with API routes
│   ├── package.json
│   └── templates.db        # SQLite database (created on first run)
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js (version 20.19.0 or higher)
- npm or yarn

### Installation

1. **Clone the repository:**
```bash
git clone <repository-url>
cd vue3componentlibrary
```

2. **Install frontend dependencies:**
```bash
cd ui-page-creator
npm install
```

3. **Install backend dependencies:**
```bash
cd ../backend
npm install
```

### Running the Application

1. **Start the backend server:**
```bash
cd backend
npm start
```
The backend will run on `http://localhost:3001`

2. **Start the frontend development server:**
```bash
cd ui-page-creator
npm run dev
```
The frontend will run on `http://localhost:5173`

3. **Open your browser** and navigate to `http://localhost:5173`

## 📖 Usage Guide

### Creating Your First Page

1. **Register/Login**: Click "Login/Register" to create an account
2. **Add Components**: Drag components from the left sidebar onto the canvas
3. **Customize**: Select components to edit their properties in the right panel
4. **Style**: Modify colors, fonts, spacing, and dimensions
5. **Save**: Click "Save Template" to store your design
6. **Export**: Click "Export HTML" to download a complete HTML file

### Managing Templates

1. **View Templates**: Click "My Templates" to see your saved designs
2. **Load Template**: Click on any template card to load it
3. **Edit Template**: Click the edit button to modify template details
4. **Delete Template**: Click the delete button to remove templates
5. **Categories**: Organize templates with categories

### Using Predefined Templates

1. **Browse Templates**: Scroll through predefined templates in the sidebar
2. **Load Template**: Click any template to load it instantly
3. **Customize**: Modify the loaded template to fit your needs
4. **Save**: Save your customized version as a new template

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Templates
- `POST /api/templates` - Save template
- `GET /api/templates/my` - Get user's templates
- `GET /api/templates/public` - Get public templates
- `GET /api/templates/:id` - Get single template
- `PUT /api/templates/:id` - Update template
- `DELETE /api/templates/:id` - Delete template
- `POST /api/templates/generate-html` - Generate HTML

### Categories
- `GET /api/categories` - Get all categories

## 🎯 Component Properties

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

## 🎨 Styling Options

All components support these styling options:
- Width and Height
- Background Color
- Text Color
- Font Size
- Margin and Padding
- Border and Border Radius
- And more...

## 🔒 Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Tokens**: Secure session management
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured for secure cross-origin requests
- **SQL Injection Prevention**: Parameterized queries

## 🚀 Deployment

### Backend Deployment
1. Set environment variables for production
2. Use a production database (PostgreSQL, MySQL)
3. Configure JWT secret key
4. Deploy to cloud platform (Heroku, AWS, etc.)

### Frontend Deployment
1. Build the production version: `npm run build`
2. Deploy the `dist` folder to a static hosting service
3. Update API base URL in `src/services/api.js`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Troubleshooting

### Common Issues

1. **Backend not starting**: Check if port 3001 is available
2. **Frontend not connecting**: Verify backend is running on port 3001
3. **Database errors**: Ensure SQLite permissions are correct
4. **Authentication issues**: Check JWT secret configuration

### Getting Help

- Check the console for error messages
- Verify all dependencies are installed
- Ensure both servers are running
- Check network connectivity

## 🔮 Future Enhancements

- [ ] More component types (forms, charts, etc.)
- [ ] Component animations and transitions
- [ ] Collaborative editing
- [ ] Advanced layout tools (grid, flexbox)
- [ ] Theme system
- [ ] Component library extensions
- [ ] Undo/Redo functionality
- [ ] Real-time preview
- [ ] Mobile app version
- [ ] Plugin system for custom components

---

**Built with ❤️ using Vue 3 and Node.js**
