# Mission: Project "Aura" (Context-Aware Collaboration OS)

## Context & Objective
You are building "Aura," a next-generation team collaboration platform designed for a hackathon. The goal is to build a functional prototype incredibly quickly while strictly adhering to high-scoring technical standards. 

The final code will be evaluated by an automated platform scoring engine. Therefore, **Accessibility, Security, Testing, Code Quality, and the integration of Google Services are just as important as the feature set.**

## Tech Stack
*   **Frontend:** React (Next.js or Vite) with Tailwind CSS.
*   **Backend/Database:** Firebase (Firestore for real-time sync, Firebase Auth).
*   **AI/Services:** Google Gemini API (via Google AI Studio/Vertex AI) and Google Cloud Translation API.
*   **Testing:** Jest / React Testing Library (or Vitest).

## Core Features to Implement

### Phase 1: The Foundation (High Priority for Scoring)
1.  **Authentication:** Implement Google Sign-In using Firebase Auth. 
2.  **Real-Time Data Sync:** Create a Firestore schema for `Teams`, `Users`, `Tasks`, and `Messages`. Implement real-time listeners so the UI updates instantly when new data is added.
3.  **Semantic & Accessible UI:** Build a clean dashboard layout (Sidebar, Chat Window, Task Board). 
    *   *Constraint:* You MUST use semantic HTML (`<main>`, `<aside>`, `<nav>`). 
    *   *Constraint:* All interactive elements MUST have `aria-labels` and support full keyboard navigation (Tab-targeting).

### Phase 2: The "Wow" Features (Google Integration)
1.  **Smart-Extract Chat:** Build a team chat interface. When a user submits a message, pass the text to the **Gemini API**. Instruct Gemini to analyze the text to determine if it contains an actionable task. If yes, automatically extract the task name, assignee, and deadline, and write it to the Firestore `Tasks` collection.
2.  **AI-Generated Async Stand-ups:** Create a "Stand-up" section where users submit a text update. Create a button that triggers the **Gemini API** to summarize all updates from the last 24 hours into a concise, bulleted report.
3.  **Cross-Language Live Collab:** Integrate the **Google Cloud Translation API** so users can select their preferred language, and chat messages are translated dynamically before rendering.

## Strict Development Directives (CRITICAL for Automated Grader)

*   **Security First:** 
    *   Do NOT commit any API keys. Scaffold a `.env.example` file.
    *   Generate secure Firestore Security Rules (e.g., users can only read/write documents where their `userId` matches the document or they are part of the `teamId`). Do NOT use `allow read, write: if true;`.
*   **Code Quality:** Keep components strictly modular. Separate UI rendering from data fetching and AI logic. Create a dedicated `/services` folder for Firebase and Gemini API calls.
*   **Mandatory Testing:** You must write at least three unit tests to verify the core logic. Specifically, write tests for the AI prompt extraction logic (mocking the Gemini response) to prove the task extraction works reliably.

## Execution Steps
1. Initialize the project structure and install dependencies.
2. Setup Firebase config and strictly defined Firestore rules.
3. Build the core accessible layout and Google Auth.
4. Implement the Firestore real-time chat and task board.
5. Integrate the Gemini API for the Smart-Extract and Stand-up features.
6. Write the unit tests and perform a final accessibility audit.