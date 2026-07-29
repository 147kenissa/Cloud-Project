<div align="center">
  <img src="./public/favicon.svg" alt="Cloud Notes Logo" width="80" height="80">
  <h1 align="center">Cloud Notes AI</h1>
  <p align="center">
    A premium, intelligent productivity platform featuring an advanced AI Writing Assistant, real-time sync, and a distraction-free rich text editor.
  </p>
</div>

---

## ✨ Features

- 🧠 **Context-Aware AI Assistant**: Powered by Groq (LLaMA 3). Rewrite, summarize, translate, generate titles, and extract tasks directly within your notes.
- ✍️ **Rich Text Editing**: Built on TipTap, offering a Notion-style block editor with seamless Markdown support, code blocks, and task lists.
- 🔄 **Real-time Synchronization**: Instant multi-device sync and robust offline support backed by Firebase Cloud Firestore.
- 🔒 **Secure Authentication**: Frictionless Google Sign-In with Firebase Auth.
- 🎨 **Premium UI/UX**: State-of-the-art glassmorphism design, fluid 60FPS animations (Framer Motion), dark mode, and dynamic thematic palettes.
- 📊 **Productivity Analytics**: Track your writing streak, word count, and note statistics over time.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion, Lucide Icons
- **Editor**: TipTap (StarterKit, TaskList)
- **Backend & Database**: Firebase (Auth, Firestore, Functions)
- **AI Infrastructure**: Groq API via Firebase Cloud Functions (Node 20)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/en/) (v20 or higher recommended)
- A [Firebase Project](https://firebase.google.com/)
- A [Groq API Key](https://console.groq.com/keys)

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/cloud-notes-ai.git
cd cloud-notes-ai

# Install frontend dependencies
npm install

# Install backend dependencies
cd functions
npm install
cd ..
```

### 2. Environment Setup

Copy the example environment files and fill in your credentials.

**Frontend (`.env`)**
Create a `.env` file in the root directory:
```env
VITE_API_URL="http://localhost:5001/<your-project-id>/us-central1/ai"
# Add your Firebase Web config keys here if applicable
```

**Backend (`functions/.env`)**
Create a `.env` file in the `functions/` directory:
```env
GROQ_API_KEY="your-groq-api-key-here"
```

### 3. Run Locally

This project uses the Firebase Emulator Suite to run the AI backend locally.

**Start the Firebase Emulator (Terminal 1)**
```bash
cd functions
npm run serve
```
*(This builds the TypeScript functions and starts the local emulator on port 5001)*

**Start the Vite Dev Server (Terminal 2)**
```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

---

## 🏗️ Architecture Highlights

- **Secure AI Pipeline**: The frontend never exposes the Groq API key. All AI requests (`AiRequestContext`) route through a secure, CORS-enabled Firebase Function that handles API communication and streams the response back to the client.
- **Strict Prompt Engineering**: The backend employs rigid system prompts that enforce formatting (e.g., Markdown checklists for "Extract Tasks") and explicitly prohibit conversational filler, ensuring AI responses are instantly usable.
- **Editor Native Injection**: AI responses can be previewed, inserted below, appended, or used to directly replace selected text—fully integrated with the editor's native `Undo/Redo` history stack.

---

## 📄 License

This project is licensed under the MIT License.
