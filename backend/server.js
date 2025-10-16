const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Initialize SQLite database
const db = new sqlite3.Database('./templates.db');

// Create tables
db.serialize(() => {
  // Users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Templates table
  db.run(`CREATE TABLE IF NOT EXISTS templates (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    html_content TEXT,
    json_data TEXT NOT NULL,
    preview_image TEXT,
    is_public BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )`);

  // Categories table
  db.run(`CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Template categories junction table
  db.run(`CREATE TABLE IF NOT EXISTS template_categories (
    template_id TEXT,
    category_id TEXT,
    PRIMARY KEY (template_id, category_id),
    FOREIGN KEY (template_id) REFERENCES templates (id),
    FOREIGN KEY (category_id) REFERENCES categories (id)
  )`);

  // Insert default categories
  const defaultCategories = [
    { id: uuidv4(), name: 'Landing Page', description: 'Homepage and landing page templates' },
    { id: uuidv4(), name: 'Dashboard', description: 'Admin and dashboard templates' },
    { id: uuidv4(), name: 'Blog', description: 'Blog and content templates' },
    { id: uuidv4(), name: 'E-commerce', description: 'Online store templates' },
    { id: uuidv4(), name: 'Portfolio', description: 'Portfolio and showcase templates' },
    { id: uuidv4(), name: 'Form', description: 'Contact and form templates' }
  ];

  defaultCategories.forEach(category => {
    db.run(`INSERT OR IGNORE INTO categories (id, name, description) VALUES (?, ?, ?)`,
      [category.id, category.name, category.description]);
  });
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// User registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user already exists
    db.get('SELECT id FROM users WHERE username = ? OR email = ?', [username, email], async (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (row) {
        return res.status(400).json({ error: 'User already exists' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      const userId = uuidv4();

      // Insert user
      db.run('INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?)',
        [userId, username, email, hashedPassword], function(err) {
          if (err) {
            return res.status(500).json({ error: 'Failed to create user' });
          }

          // Generate JWT token
          const token = jwt.sign({ userId, username }, JWT_SECRET, { expiresIn: '24h' });

          res.status(201).json({
            message: 'User created successfully',
            token,
            user: { id: userId, username, email }
          });
        });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// User login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  db.get('SELECT * FROM users WHERE username = ? OR email = ?', [username, username], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email }
    });
  });
});

// Get user profile
app.get('/api/auth/profile', authenticateToken, (req, res) => {
  db.get('SELECT id, username, email, created_at FROM users WHERE id = ?', [req.user.userId], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  });
});

// Get all categories
app.get('/api/categories', (req, res) => {
  db.all('SELECT * FROM categories ORDER BY name', (err, categories) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ categories });
  });
});

// Save template
app.post('/api/templates', authenticateToken, (req, res) => {
  const { name, description, components, htmlContent, previewImage, isPublic, categoryIds } = req.body;

  if (!name || !components) {
    return res.status(400).json({ error: 'Name and components are required' });
  }

  const templateId = uuidv4();
  const jsonData = JSON.stringify(components);

  db.run(`INSERT INTO templates (id, user_id, name, description, html_content, json_data, preview_image, is_public) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [templateId, req.user.userId, name, description, htmlContent, jsonData, previewImage, isPublic ? 1 : 0],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to save template' });
      }

      // Add categories if provided
      if (categoryIds && categoryIds.length > 0) {
        const stmt = db.prepare('INSERT INTO template_categories (template_id, category_id) VALUES (?, ?)');
        categoryIds.forEach(categoryId => {
          stmt.run([templateId, categoryId]);
        });
        stmt.finalize();
      }

      res.status(201).json({
        message: 'Template saved successfully',
        templateId
      });
    });
});

// Get user's templates
app.get('/api/templates/my', authenticateToken, (req, res) => {
  db.all(`SELECT t.*, GROUP_CONCAT(c.name) as categories 
          FROM templates t 
          LEFT JOIN template_categories tc ON t.id = tc.template_id 
          LEFT JOIN categories c ON tc.category_id = c.id 
          WHERE t.user_id = ? 
          GROUP BY t.id 
          ORDER BY t.updated_at DESC`,
    [req.user.userId], (err, templates) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      const formattedTemplates = templates.map(template => ({
        ...template,
        json_data: JSON.parse(template.json_data),
        categories: template.categories ? template.categories.split(',') : []
      }));

      res.json({ templates: formattedTemplates });
    });
});

// Get public templates
app.get('/api/templates/public', (req, res) => {
  const { category, search, limit = 20, offset = 0 } = req.query;

  let query = `SELECT t.*, u.username, GROUP_CONCAT(c.name) as categories 
               FROM templates t 
               JOIN users u ON t.user_id = u.id 
               LEFT JOIN template_categories tc ON t.id = tc.template_id 
               LEFT JOIN categories c ON tc.category_id = c.id 
               WHERE t.is_public = 1`;

  const params = [];

  if (category) {
    query += ` AND EXISTS (SELECT 1 FROM template_categories tc2 JOIN categories c2 ON tc2.category_id = c2.id WHERE tc2.template_id = t.id AND c2.name = ?)`;
    params.push(category);
  }

  if (search) {
    query += ` AND (t.name LIKE ? OR t.description LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ` GROUP BY t.id ORDER BY t.created_at DESC LIMIT ? OFFSET ?`;
  params.push(parseInt(limit), parseInt(offset));

  db.all(query, params, (err, templates) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    const formattedTemplates = templates.map(template => ({
      ...template,
      json_data: JSON.parse(template.json_data),
      categories: template.categories ? template.categories.split(',') : []
    }));

    res.json({ templates: formattedTemplates });
  });
});

// Get single template
app.get('/api/templates/:id', (req, res) => {
  const { id } = req.params;

  db.get(`SELECT t.*, u.username, GROUP_CONCAT(c.name) as categories 
          FROM templates t 
          JOIN users u ON t.user_id = u.id 
          LEFT JOIN template_categories tc ON t.id = tc.template_id 
          LEFT JOIN categories c ON tc.category_id = c.id 
          WHERE t.id = ? 
          GROUP BY t.id`,
    [id], (err, template) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!template) {
        return res.status(404).json({ error: 'Template not found' });
      }

      const formattedTemplate = {
        ...template,
        json_data: JSON.parse(template.json_data),
        categories: template.categories ? template.categories.split(',') : []
      };

      res.json({ template: formattedTemplate });
    });
});

// Update template
app.put('/api/templates/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { name, description, components, htmlContent, previewImage, isPublic, categoryIds } = req.body;

  // Check if template belongs to user
  db.get('SELECT user_id FROM templates WHERE id = ?', [id], (err, template) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    if (template.user_id !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized to update this template' });
    }

    const jsonData = JSON.stringify(components);

    db.run(`UPDATE templates SET name = ?, description = ?, html_content = ?, json_data = ?, 
            preview_image = ?, is_public = ?, updated_at = CURRENT_TIMESTAMP 
            WHERE id = ?`,
      [name, description, htmlContent, jsonData, previewImage, isPublic ? 1 : 0, id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: 'Failed to update template' });
        }

        // Update categories
        db.run('DELETE FROM template_categories WHERE template_id = ?', [id], (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to update categories' });
          }

          if (categoryIds && categoryIds.length > 0) {
            const stmt = db.prepare('INSERT INTO template_categories (template_id, category_id) VALUES (?, ?)');
            categoryIds.forEach(categoryId => {
              stmt.run([id, categoryId]);
            });
            stmt.finalize();
          }

          res.json({ message: 'Template updated successfully' });
        });
      });
  });
});

// Delete template
app.delete('/api/templates/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  // Check if template belongs to user
  db.get('SELECT user_id FROM templates WHERE id = ?', [id], (err, template) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    if (template.user_id !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this template' });
    }

    db.run('DELETE FROM templates WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to delete template' });
      }

      res.json({ message: 'Template deleted successfully' });
    });
  });
});

// Generate HTML from template
app.post('/api/templates/generate-html', (req, res) => {
  const { components } = req.body;

  if (!components || !Array.isArray(components)) {
    return res.status(400).json({ error: 'Components array is required' });
  }

  try {
    const html = generateHTML(components);
    res.json({ html });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate HTML' });
  }
});

// Function to generate HTML from components
function generateHTML(components) {
  let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generated Page</title>
    <style>
        body {
            margin: 0;
            padding: 20px;
            font-family: Arial, sans-serif;
            line-height: 1.6;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        table {
            border-collapse: collapse;
            width: 100%;
        }
        th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
        }
        th {
            background-color: #f2f2f2;
            font-weight: bold;
        }
        img {
            max-width: 100%;
            height: auto;
        }
        .card {
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 20px;
            margin: 10px 0;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .btn {
            display: inline-block;
            padding: 10px 20px;
            background-color: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            border: none;
            cursor: pointer;
        }
        .btn:hover {
            background-color: #0056b3;
        }
        .btn-secondary {
            background-color: #6c757d;
        }
        .btn-success {
            background-color: #28a745;
        }
        .btn-danger {
            background-color: #dc3545;
        }
    </style>
</head>
<body>
    <div class="container">`;

  components.forEach(component => {
    const styles = Object.entries(component.styles || {})
      .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
      .join('; ');

    switch (component.type) {
      case 'HeaderComponent':
        html += `<h${component.props.level} style="${styles}">${component.props.text}</h${component.props.level}>`;
        break;
      case 'TextComponent':
        html += `<p style="${styles}">${component.props.text}</p>`;
        break;
      case 'ImageComponent':
        html += `<img src="${component.props.src}" alt="${component.props.alt}" style="${styles}">`;
        break;
      case 'ButtonComponent':
        html += `<button class="btn btn-${component.props.variant}" style="${styles}">${component.props.text}</button>`;
        break;
      case 'TableComponent':
        html += `<table style="${styles}">`;
        html += '<thead><tr>';
        for (let i = 1; i <= component.props.cols; i++) {
          html += `<th>Header ${i}</th>`;
        }
        html += '</tr></thead><tbody>';
        for (let i = 1; i <= component.props.rows; i++) {
          html += '<tr>';
          for (let j = 1; j <= component.props.cols; j++) {
            html += `<td>Cell ${i}-${j}</td>`;
          }
          html += '</tr>';
        }
        html += '</tbody></table>';
        break;
      case 'ListComponent':
        const items = component.props.items.split(',').map(item => item.trim());
        html += `<ul style="${styles}">`;
        items.forEach(item => {
          html += `<li>${item}</li>`;
        });
        html += '</ul>';
        break;
      case 'CardComponent':
        html += `<div class="card" style="${styles}">`;
        html += `<h3>${component.props.title}</h3>`;
        html += `<p>${component.props.content}</p>`;
        html += '</div>';
        break;
      case 'ContainerComponent':
        html += `<div style="${styles}">`;
        html += '<p style="color: #999; font-style: italic;">Container - Content goes here</p>';
        html += '</div>';
        break;
    }
  });

  html += `
    </div>
</body>
</html>`;

  return html;
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down server...');
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed.');
    process.exit(0);
  });
});
