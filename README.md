# TalkHealing Frontend

Next.js 16 App Router frontend for TalkHealing.

## Stack

- Next.js App Router
- React 18
- Tailwind CSS 4
- shadcn-style local UI primitives
- MobX state tree stores and existing API integrations

## Commands

```bash
npm run dev
npm run build
npm run typecheck
npm run lint
```

Active routes live under `app/**/page.tsx`. Shared Tailwind UI lives in `components/ui`, and TalkHealing screens live in `components/talk`.

## Current Feature Docs

- Saved, notifications, saved-state icons, unread badge, and loading skeleton behavior: `docs/saved-notifications-current.md`
- Community list pagination/search: `docs/community-list-pagination-search.md`
- Community post filters/search: `docs/community-post-filter-api.md`
- Community comments API behavior: `docs/community-comment-api.md`
