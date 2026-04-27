# 🚗 Rental Car Web Application

A comprehensive car rental management system built with Node.js, Express, MongoDB, and modern frontend technologies. This application provides a complete solution for managing car rentals, bookings, user authentication, and administrative functions.

## 📋 Table of Contents
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Project Structure](#project-structure)
- [Technologies Used](#technologies-used)
- [Environment Variables](#environment-variables)

## ✨ Features

### For Customers:
- 🔍 Browse and search available cars with semantic search
- 📅 Real-time availability checking with calendar view
- 💳 Book cars with date selection and additional services
- 👤 User registration and authentication
- 📱 Auto-populated booking forms with user profile data
- 🖼️ Multi-image car galleries with carousel viewing
- 📊 View booking history and status

### For Administrators:
- 🚙 Complete car inventory management (CRUD operations)
- 📸 Multiple image upload (up to 5 images per car)
- 📈 Business analytics and reporting dashboard
- 💰 Revenue tracking and performance metrics
- 📄 PDF export for business reports
- 🔄 Car return processing
- 📋 Booking management system

### Technical Features:
- 🔐 Secure session-based authentication with bcrypt
- 🎨 Responsive Bootstrap 5 UI
- 🔎 AI-powered semantic search using Transformers.js
- 📊 MongoDB aggregation for advanced analytics
- ✅ Client-side and server-side validation
- 🖼️ Image upload with Multer
- 📅 Date validation preventing past and unavailable dates

## 🔧 Prerequisites

Before you begin, ensure you have the following installed on your system:

### 1. Node.js and npm
- **Node.js** (version 14.x or higher recommended)
- **npm** (comes with Node.js)

**To install Node.js:**

**Windows:**
1. Visit [https://nodejs.org/](https://nodejs.org/)
2. Download the **LTS (Long Term Support)** version
3. Run the installer (.msi file)
4. Follow the installation wizard (accept default settings)
5. Verify installation by opening Command Prompt or PowerShell:
   ```bash
   node --version
   npm --version
   ```

**macOS:**
```bash
# Using Homebrew
brew install node

# Or download from nodejs.org
```

**Linux (Ubuntu/Debian):**
```bash
# Using NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### 2. MongoDB
- **MongoDB** (version 4.x or higher)

**To install MongoDB:**

**Windows:**
1. Visit [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Download MongoDB Community Server
3. Run the installer (.msi file)
4. Choose "Complete" installation
5. Install MongoDB as a Service (recommended)
6. Install MongoDB Compass (optional GUI tool)

**macOS:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu $(lsb_release -sc)/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

## 📥 Installation

1. **Clone or Download the Project**
   ```bash
   cd path/to/project/folder
   ```

2. **Install Dependencies**
   Open your terminal in the project directory and run:
   ```bash
   npm install
   ```
   
   This will install all required packages including:
   - Express (web framework)
   - Mongoose (MongoDB ODM)
   - EJS (templating engine)
   - Multer (file uploads)
   - bcryptjs (password hashing)
   - express-session (session management)
   - And other dependencies listed in package.json

3. **Create Environment Variables (Optional)**
   
   Create a `.env` file in the project root directory:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/rental-car-app
   
   # Server
   PORT=3000
   
   # Session
   SESSION_SECRET=your-secret-key-here-change-in-production
   ```
   
   **Note:** If you don't create a `.env` file, the application will use default values.

## 🗄️ Database Setup

### Starting MongoDB

**Windows:**
- If installed as a service, MongoDB starts automatically
- Or open Command Prompt and run:
  ```bash
  mongod
  ```

**macOS/Linux:**
```bash
# If using systemd
sudo systemctl start mongod

# Or using Homebrew (macOS)
brew services start mongodb-community

# Or run manually
mongod
```

### Seeding the Database

The application includes sample data for cars and users. To populate your database:

1. **Ensure MongoDB is running** (see above)

2. **Run the seed script:**
   ```bash
   npm run seed
   ```
   
   This will:
   - Clear existing data (cars, users, bookings)
   - Create sample car inventory (20+ vehicles)
   - Create demo admin and user accounts
   - Display success messages

3. **Demo Accounts Created:**
   
   **Admin Account:**
   - Email: `admin@carrental.bh`
   - Password: `admin123`
   - Role: Administrator
   
   **Regular User Account:**
   - Email: `user@example.com`
   - Password: `user123`
   - Role: Customer

**⚠️ Important:** Running `npm run seed` will **delete all existing data** in the database. Only use this for initial setup or testing.

## 🚀 Running the Application

1. **Ensure MongoDB is running** (see Database Setup section)

2. **Start the application:**
   ```bash
   npm start
   ```
   
   For development with auto-restart on file changes:
   ```bash
   npm run dev
   ```

3. **Access the application:**
   
   Open your web browser and navigate to:
   ```
   http://localhost:3000
   ```
   
   **Note:** If you set a different PORT in your `.env` file, use that port instead.

4. **Login:**
   - Use the demo accounts created during seeding (see Database Setup)
   - Or register a new account at `/auth/register`

## 📁 Project Structure

```
rental-car-app/
├── models/              # Mongoose schemas and models
│   ├── Car.js          # Car model
│   ├── User.js         # User model with authentication
│   └── Booking.js      # Booking model
├── routes/              # Express route handlers
│   ├── index.js        # Home and main routes
│   ├── auth.js         # Authentication routes
│   ├── cars.js         # Car browsing and booking
│   ├── bookings.js     # Booking management
│   ├── admin.js        # Admin dashboard and CRUD
│   ├── reports.js      # Business analytics
│   └── returns.js      # Car return processing
├── views/               # EJS templates
│   ├── layouts/        # Layout templates
│   ├── auth/           # Login and registration pages
│   ├── cars/           # Car listing and details
│   ├── bookings/       # Booking views
│   ├── admin/          # Admin dashboard
│   └── reports/        # Report views
├── public/              # Static assets
│   ├── css/            # Stylesheets
│   ├── js/             # Client-side JavaScript
│   └── images/         # Uploaded images
├── seeds/               # Database seeding scripts
│   └── seed.js         # Main seed file
├── services/            # Business logic services
│   └── semanticSearch.js # AI search functionality
├── middleware/          # Custom middleware
├── server.js            # Application entry point
├── package.json         # Project dependencies
└── README.md           # This file
```

## 🛠️ Technologies Used

### Backend:
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **bcryptjs** - Password hashing
- **express-session** - Session management
- **connect-mongo** - MongoDB session store
- **Multer** - File upload handling
- **express-validator** - Input validation

### Frontend:
- **EJS** - Templating engine
- **Bootstrap 5** - CSS framework
- **Font Awesome** - Icon library
- **JavaScript** - Client-side interactivity

### AI/ML:
- **@xenova/transformers** - Semantic search with AI models

## 🔐 Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database Connection
MONGODB_URI=mongodb://localhost:27017/rental-car-app

# Server Configuration
PORT=3000

# Session Secret (change in production!)
SESSION_SECRET=rental-car-secret-key-change-me-in-production

# File Upload (optional)
MAX_FILE_SIZE=5242880
```

## 📚 Quick Start Guide

### For First-Time Users:

1. **Install Node.js** from [nodejs.org](https://nodejs.org/)
2. **Install MongoDB** from [mongodb.com](https://www.mongodb.com/try/download/community)
3. **Open Terminal** in the project folder
4. **Install dependencies:**
   ```bash
   npm install
   ```
5. **Start MongoDB** (if not running as service)
6. **Seed the database:**
   ```bash
   npm run seed
   ```
7. **Start the application:**
   ```bash
   npm start
   ```
8. **Open browser** and go to `http://localhost:3000`
9. **Login** with demo account:
   - Email: `admin@carrental.bh`
   - Password: `admin123`

## 📞 Support

For issues or questions:
- Check the console output for error messages
- Ensure MongoDB is running
- Verify all dependencies are installed (`npm install`)
- Check that port 3000 is not already in use

## 📝 License

ISC

## 👤 Author

Mohammed Fateel

---

**Happy Renting! 🚗💨**
