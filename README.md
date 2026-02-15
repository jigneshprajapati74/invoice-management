# Invoice Management System

A full-stack invoice management application built with **React (JSX)**, **Node.js**, **Express**, **MongoDB**, and **Tailwind CSS**.

## ✨ Key Features

- 📋 View list of all invoices
- 🔍 View detailed invoice information
- 💰 Add payments to invoices with validation
- 📦 Archive and restore invoices
- ✅ Automatic status updates (DRAFT → PAID)
- 🎨 Beautiful responsive design with Tailwind CSS
- 📱 Mobile-friendly interface
- 🚫 **No Context API or Redux** - Simple state management with useState

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM

### Frontend
- **React 18** - UI library with **JSX files**
- **React Router v6** - Navigation
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS framework
- **No Context API or Redux** - Component-level state only


## 📦 Installation

### 1. Clone Repository

```bash
git clone <your-repository-url>
cd invoice-app
```

### 2. Install MongoDB

Download from [MongoDB Official](https://www.mongodb.com/try/download/community)

### 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
npm run seed      # Creates sample data
```

### 4. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

## ▶️ Running the Application

### Start Backend

```bash
cd backend
npm run dev       # Development mode with auto-reload
# OR
npm start         # Production mode
```
