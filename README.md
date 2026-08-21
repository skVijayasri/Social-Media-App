# Social Media Application

A full-stack social media web application built using React.js, Node.js, Express.js, and MongoDB. The application provides user authentication, profile management, and post-related functionality through a responsive web interface and RESTful backend APIs.

## Features

- User registration and login
- Secure password hashing
- JWT-based authentication
- Protected routes
- User profile management
- Create and view posts
- RESTful API integration
- MongoDB database integration
- Responsive React user interface

## Technologies Used

### Frontend

- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend

- Node.js
- Express.js
- REST APIs

### Database

- MongoDB
- Mongoose

### Authentication & Security

- JSON Web Token (JWT)
- bcryptjs
- Protected routes

### Tools

- Git
- GitHub
- VS Code
- npm

## Project Structure

```text
social-media-app/
│
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   │
│   ├── src/
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   │
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── PostCard.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Register.jsx
│   │   │
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── .gitignore
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── postController.js
│   │   └── userController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── Post.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── postRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   └── .gitignore
│
└── .gitignore
