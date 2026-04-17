# TeamFriend

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/nishat-jihad/teamfriend-collaboration-knowledge-platform)

A modern real-time chat application built with Cloudflare Workers, Durable Objects, and React. TeamFriend demonstrates a scalable chat system where each chat and user is backed by a dedicated Durable Object instance for low-latency, stateful interactions. Features include user management, chat creation, real-time messaging, and pagination with indexes.

## ✨ Key Features

- **Durable Objects for Entities**: One DO per user and chat board for efficient state management.
- **Indexed Listing**: Prefix-based indexes for paginated lists of users and chats.
- **Real-time Messaging**: Send and retrieve messages with automatic timestamps.
- **Type-safe API**: Shared TypeScript types between frontend and worker.
- **Modern UI**: Built with shadcn/ui, Tailwind CSS, and React Router.
- **Theme Support**: Light/dark mode with smooth transitions.
- **Production-ready**: Error boundaries, TanStack Query caching, and Cloudflare observability.
- **Seed Data**: Mock users and chats for instant testing.

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite, React Router, TanStack Query, shadcn/ui, Tailwind CSS, Lucide Icons
- **Backend**: Cloudflare Workers, Hono, Durable Objects (SQLite-backed)
- **State Management**: Zustand, Immer
- **Utilities**: Zod validation, Framer Motion, Sonner toasts
- **Dev Tools**: Bun, ESLint, Wrangler

## 🚀 Quick Start

### Prerequisites

- [Bun](https://bun.sh/) installed
- [Cloudflare CLI (Wrangler)](https://developers.cloudflare.com/workers/wrangler/install-and-update/) installed and authenticated (`wrangler login`)

### Installation

```bash
bun install
```

### Local Development

```bash
bun dev
```

Opens at `http://localhost:3000` (or your configured `PORT`).

### Type Generation

Regenerate Worker types:

```bash
bun run cf-typegen
```

## 📖 Usage

The app provides a full CRUD API for chats and users:

- **List Users**: `GET /api/users?cursor=abc&limit=10`
- **Create User**: `POST /api/users` `{ "name": "Alice" }`
- **List Chats**: `GET /api/chats`
- **Create Chat**: `POST /api/chats` `{ "title": "General" }`
- **List Messages**: `GET /api/chats/:chatId/messages`
- **Send Message**: `POST /api/chats/:chatId/messages` `{ "userId": "u1", "text": "Hello" }`
- **Delete**: `DELETE /api/users/:id`, `DELETE /api/chats/:id`

Frontend integrates via `api-client.ts` with automatic error handling.

Replace `src/pages/HomePage.tsx` with your UI. Use `AppLayout.tsx` for sidebar layouts.

## 🔧 Development

- **Lint**: `bun lint`
- **Build**: `bun build`
- **Preview**: `bun preview`
- **Hot Reload**: Auto-reloads on `src/` and `worker/` changes during `bun dev`.
- **Custom Routes**: Add to `worker/user-routes.ts`.
- **New Entities**: Extend `IndexedEntity` in `worker/entities.ts`.

## ☁️ Deployment

Deploy to Cloudflare Workers:

```bash
bun run deploy
```

Or manually:

```bash
bun build
wrangler deploy
```

Custom domain? Update `wrangler.jsonc`.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/nishat-jihad/teamfriend-collaboration-knowledge-platform)

## 📚 API Reference

All endpoints return `{ success: boolean; data?: T; error?: string }`.

See `shared/types.ts` for models (`User`, `Chat`, `ChatMessage`).

## 🤝 Contributing

1. Fork and clone
2. `bun install`
3. `bun dev`
4. Submit PR

## ⚠️ License

This project is a template. See [Cloudflare Workers documentation](https://developers.cloudflare.com/workers/) for terms. Customize freely for your use.

## 🙌 Support

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Durable Objects Guide](https://developers.cloudflare.com/durable-objects/)

Built with ❤️ for Cloudflare Workers.