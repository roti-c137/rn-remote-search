# RN Remote Search

A small Next.js app that wraps live Google-style search results for React Native remote jobs, narrowed to the last 24 hours and scored for whether the role appears open to applicants from Malaysia.

## Stack

- Next.js app router
- Vercel-ready API route
- SerpAPI for Google results
- Supabase is intentionally skipped for the MVP

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Add `SERPAPI_KEY` to `.env.local` for live results. Without it, the app shows demo data so the UI still works.

## Deploy To Vercel

1. Import `roti-c137/rn-remote-search` in Vercel.
2. Add `SERPAPI_KEY` in Project Settings -> Environment Variables.
3. Deploy.

Supabase can be added later for saved searches, bookmarked roles, cached results, or personal notes.
