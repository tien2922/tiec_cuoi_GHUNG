# 🚀 Deploy to Vercel

## Prerequisites

- A [Vercel](https://vercel.com) account linked to your GitHub.
- The project pushed to GitHub (see below).
- Your Supabase project URL and Anon Key from the Supabase dashboard.

---

## Option A: Deploy via GitHub Integration (Recommended)

1. Go to [vercel.com/new](https://vercel.com/new).
2. Click **"Import Git Repository"** and select `tien2922/tiec_cuoi_GHUNG`.
3. Vercel auto-detects the **Next.js** framework.
4. Under **Environment Variables**, add:

   | Variable                        | Value                          |
   | ------------------------------- | ------------------------------ |
   | `NEXT_PUBLIC_SUPABASE_URL`      | `https://xxxxx.supabase.co`    |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOi...`               |

5. Click **Deploy**. Future pushes to `main` will auto-deploy.

---

## Option B: Deploy via Vercel CLI

### 1. Install the CLI

```bash
npm i -g vercel
```

### 2. Link the project

```bash
vercel link
```

Follow the prompts to link to your Vercel account and project.

### 3. Set environment variables

```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
```

Or pull existing env from the Vercel dashboard:

```bash
vercel env pull .env.local
```

### 4. Deploy

```bash
# Preview deploy
vercel

# Production deploy
vercel --prod
```

---

## Supabase Environment Variables

Find these in your Supabase project dashboard:

1. Go to **Settings → API**.
2. Copy the **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
3. Copy the **anon / public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

> ⚠️ **Never** expose the `service_role` key in client-side environment variables.

---

## Caching Best Practices for Server Actions on Vercel

1. **Don't cache auth-dependent Server Actions** — they run with user-specific context.
2. Use `revalidatePath()` or `revalidateTag()` after mutations to bust the cache.
3. For read-only data, use `unstable_cache()` with appropriate tags:

   ```ts
   import { unstable_cache } from "next/cache";

   const getCachedGuests = unstable_cache(
     async (weddingId: string) => {
       // fetch from supabase
     },
     ["guests"],
     { revalidate: 60, tags: ["guests"] }
   );
   ```

4. Set `Cache-Control` headers appropriately in middleware for authenticated routes.

---

## Useful Commands

| Command             | Description              |
| ------------------- | ------------------------ |
| `npm run dev`       | Local dev server         |
| `npm run build`     | Production build         |
| `npm run lint`      | Run ESLint               |
| `vercel`            | Preview deploy           |
| `vercel --prod`     | Production deploy        |
| `vercel env pull`   | Pull env vars locally    |
