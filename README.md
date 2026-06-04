# Bite — 今天吃什么

A PWA that ends lunch indecision. Tell it your energy level, how far you'll travel, and the vibe — it picks a restaurant for you.

## Features

- **Smart pick** — filters by afternoon battery need (1–5 h), travel method (desk / walk / delivery), and scenario (normal / post-meeting / family / Thursday chaos)
- **Restaurant list** — browse, favorite, and delete your spots; add your own with a bottom-sheet form
- **Offline-first** — ships with 15 seed restaurants; your data lives in `localStorage` and works without a network
- **Cloud sync (optional)** — connect Supabase to sync your custom restaurants across devices with anonymous auth
- **PWA** — installable on iOS and Android, full-screen portrait mode

## Tech Stack

| Layer | Tool |
|---|---|
| UI | React 18 + TypeScript |
| Build | Vite 5 |
| PWA | vite-plugin-pwa + Workbox |
| Storage | localStorage (default) / Supabase (optional) |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Supabase Setup (optional)

Without Supabase the app is fully functional — data is stored locally. To enable cloud sync:

1. Create a project at [supabase.com](https://supabase.com)
2. Run this SQL in the Supabase SQL editor:

```sql
create table bite_restaurants (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  name text not null,
  tags text[] not null default '{}',
  battery_min int not null,
  delivery_type text not null,
  scenarios text[] not null default '{}',
  recommend text not null,
  review_comment text not null default '',
  is_favorite boolean not null default false,
  created_at timestamptz not null default now()
);

alter table bite_restaurants enable row level security;

create policy "users manage own rows"
  on bite_restaurants for all
  using (user_id = (select auth.uid()::text));
```

3. Copy `.env.example` to `.env` and fill in your project URL and anon key:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## Build

```bash
npm run build    # outputs to dist/
npm run preview  # serve the production build locally
```

## Project Structure

```
src/
  components/
    AddRestaurantModal.tsx  # bottom-sheet form for adding a restaurant
    BottomNav.tsx           # home / list tab bar
    FoodCanvas.tsx          # animated floating emoji background
    ResultModal.tsx         # picked restaurant result card
    TsundereModal.tsx       # no-match state
  pages/
    HomePage.tsx            # filter controls + pick button
    RestaurantsPage.tsx     # restaurant list with favorite/delete
  lib/
    storage.ts              # localStorage + Supabase adapter
  data/
    restaurants.ts          # 15 seed restaurants
  types.ts                  # shared TypeScript types
```
