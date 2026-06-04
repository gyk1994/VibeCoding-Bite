-- ============================================================
-- Bite app — Supabase schema
-- Table: bite_restaurants
-- Run this in: Supabase Dashboard > SQL Editor > New Query
-- ============================================================

-- 1. Create table
create table if not exists bite_restaurants (
  id             uuid        primary key default gen_random_uuid(),
  user_id        uuid        not null,
  name           text        not null,
  tags           text[]      not null default '{}',
  battery_min    int         not null default 3,
  delivery_type  text        not null check (delivery_type in ('desk', 'walk', 'delivery')),
  scenarios      text[]      not null default '{}',
  recommend      text        not null default '',
  review_comment text        not null default '',
  is_favorite    boolean     not null default false,
  created_at     timestamptz not null default now()
);

-- 2. Enable Row Level Security
alter table bite_restaurants enable row level security;

-- 3. RLS policies — each user only accesses their own rows
create policy "bite: select own"
  on bite_restaurants for select
  using (auth.uid() = user_id);

create policy "bite: insert own"
  on bite_restaurants for insert
  with check (auth.uid() = user_id);

create policy "bite: update own"
  on bite_restaurants for update
  using (auth.uid() = user_id);

create policy "bite: delete own"
  on bite_restaurants for delete
  using (auth.uid() = user_id);
