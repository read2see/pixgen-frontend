# PixGen Frontend

PixGen Frontend is a Nuxt 4 application for the PixGen image generation platform. It uses Nuxt UI, Tailwind CSS, TypeScript, and a backend API for authentication, image generation, and user assets.

## Requirements

- Node.js 20 or newer
- pnpm 10.33.2 or newer

## Installation

Install dependencies:

```bash
pnpm install
```

Configure the API base URL if your backend is not running at the default `http://localhost:8888`:

```bash
NUXT_PUBLIC_API_BASE_URL=http://localhost:8888
```

Start the development server:

```bash
pnpm dev
```

The app will be available at `http://localhost:3000`.

## Available Scripts

```bash
pnpm dev        # Start the development server
pnpm build      # Build for production
pnpm preview    # Preview the production build locally
pnpm lint       # Run ESLint
pnpm typecheck  # Run Nuxt type checking
```
