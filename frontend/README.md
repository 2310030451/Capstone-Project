# AgentForge AI - Frontend

The frontend is the user interface of AgentForge AI. It allows users to interact with the platform and its AI-powered software development workflow.

## Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS

## Frontend URL

http://localhost:5173

## Backend Connection

Backend API:

http://localhost:8000

Configure the frontend API base URL using the VITE_API_URL environment variable when required by the application.

Example:

```env
VITE_API_URL=http://localhost:8000
```

## Installation

```bash
npm install
```

## Start Development Server

```bash
npm run dev
```

Open:

http://localhost:5173

## Production Build

```bash
npm run build
```

## Project Structure

```text
frontend/
|
|-- src/
|   |-- App.tsx
|   |-- main.tsx
|   |-- style.css
|
|-- index.html
|-- package.json
|-- package-lock.json
|-- vite.config.ts
|-- tsconfig.json
```

## Related Documentation

- Main project: ../README.md
- Backend documentation: ../backend/README.md
- API documentation: http://localhost:8000/docs
