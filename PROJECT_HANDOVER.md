# 📘 AI Sales Chatbot - Project Handover Documentation

## 🚀 Project Overview
This is a **full-stack AI Sales Agent** built using the **MERN Stack** (MongoDB, Express, React, Node.js). It is designed to act as a 24/7 sales representative for "TechAcademy" (or any business), capable of:
1.  **Capturing Leads**: Strictly collecting Name, Email, and Mobile number before answering queries.
2.  **Selling**: Understanding user needs, recommending products/courses, handling objections, and closing sales.
3.  **Persisting Data**: Storing all leads, conversations, and sales in a **MongoDB Atlas** database.

---

## 🏗️ Architecture & Tech Stack

### 1. Backend (`/server`)
*   **Runtime**: Node.js
*   **Framework**: Express.js
*   **Database**: MongoDB (via Mongoose)
*   **AI Engine**: OpenAI API (`gpt-4o-mini`)
*   **Key Responsibilities**:
    *   Manages the "State Machine" for lead capture (enforcing the Name -> Email -> Mobile flow).
    *   Connects to OpenAI with a strict `System Prompt` for sales logic.
    *   Handles database CRUD operations (Leads, Sales, Conversations).
    *   Validates user inputs (Mobile number format, Email validation).

### 2. Frontend (`/client`)
*   **Framework**: React (Vite)
*   **UI Library**: Material UI (MUI)
*   **Styling**: Custom CSS + MUI Theming
*   **Features**:
    *   **Chat Widget Mode**: Floating Action Button (FAB) at the bottom-right.
    *   **Markdown Support**: Renders bold text, lists, and headers formatting from the AI.
    *   **Real-time Status**: Shows "Getting to know you..." vs "Welcome [Name]" based on lead capture status.

---

## 📂 Project Structure

```
sales-chatbot/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── App.jsx        # Main Chat Widget Logic & UI
│   │   ├── App.css        # Styling for chat bubbles & animations
│   │   └── main.jsx       # Entry point
│   ├── vite.config.js     # Vite configuration
│   └── package.json       # Frontend dependencies
│
├── server/                 # Node.js Backend
│   ├── models/            # Database Schemas
│   │   ├── Conversation.js # Stores full chat history & metadata
│   │   ├── Lead.js         # Stores captured lead details
│   │   └── Sale.js         # Stores closed sales/payments
│   ├── config.js          # System Prompt & Configuration
│   ├── server.js          # Main API Server & State Logic
│   ├── .env               # Secrets (API Keys, DB URI)
│   └── package.json       # Backend dependencies
│
└── PROJECT_HANDOVER.md    # This documentation
```

---

## ⚙️ Setup & Installation (Local)

### Prerequisites
*   Node.js installed.
*   MongoDB Atlas Connection String.

### 1. Backend Setup
1.  Navigate to `server/`:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create/Update `.env`:
    ```env
    OPENAI_API_KEY=your_openai_key
    PORT=3000
    MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/sales-chatbot
    ```
4.  Start Server:
    ```bash
    npm run dev
    ```
    *(Runs on http://localhost:3000)*

### 2. Frontend Setup
1.  Navigate to `client/`:
    ```bash
    cd client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start Dev Server:
    ```bash
    npm run dev
    ```
    *(Runs on http://localhost:5173)*

---

## 🧠 Core Logic Explained

### The "State Machine" (in `server.js`)
The bot doesn't just send everything to OpenAI. It has specific states:
1.  **`awaiting_name`**: The default state. Intercepts message, checks if it's a valid name. If yes -> Save to memory -> Move to `awaiting_email`.
2.  **`awaiting_email`**: Intercepts message, validates email format. If yes -> Save to memory -> Move to `awaiting_mobile`.
3.  **`awaiting_mobile`**: Intercepts message, validates 10-digit Indian mobile. If yes -> **SAVE TO MONGODB** -> Move to `needs_discovery`.
4.  **`needs_discovery` / `sales`**: Passes message to OpenAI with the "Sales System Prompt" to handle the conversation naturally.

### The System Prompt (in `config.js`)
This is the "Brain". It instructs the AI to:
*   Be friendly but professional.
*   Use **Bullet Points** and **Bold Text** for readability.
*   Never ask for name/email again after capture.
*   Recommend specific courses based on user keywords (e.g., "Python" -> Recommend Python Course).
*   Handle objections (Price too high? -> Mention EMI).

---

## 🗄️ Database Schema

### Lead Model
*   `name`, `email`, `mobile`: The core identity.
*   `status`: 'new', 'contacted', 'enrolled'.
*   `source`: 'chatbot'.

### Conversation Model
*   `messages`: Array of all user/bot messages with timestamps.
*   `metadata`: Stores `salesStage`, `leadScore`, etc.

---

## 🚀 Deployment Guide (VPS / Docker)

Since you have a **Hostinger KVM2 VPS** with Docker & Nginx (serving n8n), you can host this project alongside it.

### Steps to Deploy:
1.  **Dockerize**: Create `Dockerfile` for `client` and `server`.
2.  **Compose**: Create `docker-compose.yml` to run both services.
    *   Backend on Port `5000` (internal).
    *   Frontend on Port `5001` (internal).
3.  **Nginx Config**:
    *   Point `chat.workflowshub.cloud` to `http://localhost:5001` (Frontend).
    *   Configure `/api` location block to proxy to `http://localhost:5000` (Backend).

---

## 🛠️ Customization Guide

### How to use for a DIFFERENT business?
1.  **Edit `server/config.js`**:
    *   Change `systemPrompt` to reflect the new business (e.g., "You are a Real Estate Agent").
    *   Update the list of products/services/prices in the prompt text.
2.  **Edit `client/src/App.jsx`**:
    *   Change the Title ("TechAcademy" -> "My Business").
    *   Update the Avatar/Icons.
    *   Update the Color Scheme (Gradient in `AppBar` and `Fab`).

### Future Enhancements Roadmap
*   **Email Integration**: Use `nodemailer` in `server.js` to send welcome emails upon lead capture.
*   **Google Sheets**: Use `google-spreadsheet` to sync leads to a sheet.
*   **RAG (Vector Search)**: Implement Pinecone to allow the bot to read PDF brochures/FAQs for more accurate answers.

---

**Author**: Antigravity AI  
**Date**: February 8, 2026
