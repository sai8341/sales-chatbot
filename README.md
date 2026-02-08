# TechAcademy AI Sales Chatbot

An intelligent AI sales agent for TechAcademy that captures leads, recommends courses, handles objections, and closes sales using the MERN stack (MongoDB, Express, React, Node.js).

## 🚀 Features

-   **MERN Stack Architecture**: Robust and scalable.
-   **Strict Lead Capture**: Enforces Name -> Email -> Mobile collection before proceeding.
-   **Auto-Sales Logic**: Detects needs, recommends courses (Web Dev, Data Science, etc.), and handles objections.
-   **MongoDB Persistence**: Stores Leads, Conversations, and Sales in a structured database.
-   **Modern UI**: React-based frontend with Material UI and responsive design.

## 🛠️ Setup & Installation

### Prerequisites
-   Node.js installed
-   MongoDB installed and running locally on port 27017

### 1. Backend Setup
1.  Navigate to the root directory:
    ```bash
    cd sales-chatbot
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure `.env` file (ensure your OpenAI API Key is set):
    ```env
    OPENAI_API_KEY=your_key_here
    PORT=3000
    MONGO_URI=mongodb://localhost:27017/sales-chatbot
    ```
4.  Start the backend server:
    ```bash
    npm run dev
    ```
    (Runs on `http://localhost:3000`)

### 2. Frontend Setup
1.  Navigate to the client directory:
    ```bash
    cd client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the React dev server:
    ```bash
    npm run dev
    ```
    (Runs on `http://localhost:5173`)

## 📂 Project Structure

-   `server.js`: Main backend entry point.
-   `config.js`: Configuration and System Prompt.
-   `models/`: Mongoose schemas (Lead, Conversation, Sale).
-   `client/`: React Frontend application.
    -   `src/App.jsx`: Main Chat Interface component.

## 💡 Usage

1.  Open `http://localhost:5173` in your browser.
2.  Start chatting! (The bot will ask for your Name first).
3.  Provide details to see the status change to "✅ Welcome".
4.  Ask about courses to trigger the sales flow.

## 📊 API Endpoints

-   `POST /api/chat`: Main chat interaction.
-   `GET /api/stats`: View dashboard statistics.
-   `GET /api/leads`: View captured leads.
-   `GET /api/sales`: View completed sales.
