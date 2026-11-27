# SocialConnect – Social Media Application

A full-stack social media web application built using React.js, Node.js, Express.js, MongoDB and Socket.IO. The application provides user authentication, profile management, image uploads, post interactions and real-time chat through a responsive web interface and RESTful backend APIs.

## Features

* User registration and login
* Secure password hashing
* JWT-based authentication
* Protected routes
* User profile management (username, bio, profile photo upload)
* Create, view and delete posts
* Image upload for posts and chat messages
* Like and unlike posts
* Comment on posts and remove comments
* Follow and unfollow users
* Search for people and view suggestions
* Home feed with "Everyone" and "Following" tabs
* Real-time one-to-one chat with Socket.IO
* Online status, typing indicator and unread message badges
* RESTful API integration
* MongoDB database integration
* Responsive React user interface

## Technologies Used

### Frontend

* React.js
* JavaScript
* HTML5
* CSS3
* Vite
* React Router
* Axios
* Socket.IO Client

### Backend

* Node.js
* Express.js
* REST APIs
* Socket.IO
* Multer (file uploads)

### Database

* MongoDB
* Mongoose

### Authentication & Security

* JSON Web Token (JWT)
* bcryptjs
* Protected routes
* File type and size validation for uploads

### Tools

* Git
* GitHub
* VS Code
* npm
* Vercel (frontend hosting)
* Render (backend hosting)

## Project Structure
```
social-media-app/
│
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   │
│   ├── src/
│   │   ├── assets/
│   │   │
│   │   ├── components/
│   │   │   ├── Avatar.jsx
│   │   │   ├── CreatePost.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── PostCard.jsx
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── SocketContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Chat.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Search.jsx
│   │   │
│   │   ├── utils/
│   │   │   └── timeAgo.js
│   │   │
│   │   ├── api.js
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
│   │   ├── messageController.js
│   │   ├── postController.js
│   │   └── userController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── models/
│   │   ├── Message.js
│   │   ├── Post.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── messageRoutes.js
│   │   ├── postRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── uploads/
│   │
│   ├── utils/
│   │   ├── asyncHandler.js
│   │   ├── deleteFile.js
│   │   └── sanitizeUser.js
│   │
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   └── .gitignore
│
└── .gitignore
```
