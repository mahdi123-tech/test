# NOVERA Chat - AI Chat Agent with Ollama

A luxury-themed AI chat agent built with Next.js and Ollama. Features a stunning full-screen background with glassmorphism UI, model selection, and streaming responses.

## Features

- Full-screen luxury interior background with glassmorphism chat UI
- Model selector to switch between any Ollama model
- Streaming responses with typing animation
- Markdown rendering for AI responses (code blocks, lists, etc.)
- Responsive design for mobile and desktop
- NOVERA-inspired typography and animations

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) installed and running
- [Node.js](https://nodejs.org/) 18+ (for local development)

## Quick Start

### 1. Start Ollama with Docker

```bash
docker compose up -d
```

Or manually:

```bash
docker run -d --name ollama -p 11434:11434 ollama/ollama
```

### 2. Pull a model

```bash
docker exec ollama ollama pull llama3.2
```

You can pull multiple models:

```bash
docker exec ollama ollama pull mistral
docker exec ollama ollama pull codellama
docker exec ollama ollama pull phi3
```

### 3. Install dependencies and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Select a model and start chatting

Use the model dropdown in the header to select from your available Ollama models.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_URL` | `http://localhost:11434` | URL of the Ollama API server |

## Deployment

### Vercel

The app can be deployed to Vercel. Set the `OLLAMA_URL` environment variable to point to your Ollama server (must be publicly accessible).

```bash
npx vercel --prod
```

Note: For the AI chat to work in production, you need an Ollama instance accessible from the internet. Consider using a cloud VM or tunnel service.

## Tech Stack

- **Next.js 14** - React framework with App Router
- **Tailwind CSS** - Utility-first styling
- **Ollama** - Local LLM inference
- **Docker** - Container for Ollama
- **react-markdown** - Markdown rendering for AI responses
