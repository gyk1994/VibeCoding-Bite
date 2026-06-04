import { Restaurant } from '../types';
import { MOCK_RESTAURANTS } from '../data/restaurants';
import type { SupabaseClient } from '@supabase/supabase-js';

const STORAGE_KEY = 'bite_restaurants_v2';
const USER_ID_KEY = 'bite_user_id';
const DELETED_MOCK_KEY = 'bite_deleted_mock_ids';

export function getUserId(): string {
  let id = localStorage.getItem(USER_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(USER_ID_KEY, id);
  }
  return id;
}

function loadFromLocal(): Restaurant[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...MOCK_RESTAURANTS];
    return JSON.parse(raw) as Restaurant[];
  } catch {
    return [...MOCK_RESTAURANTS];
  }
}

function saveToLocal(restaurants: Restaurant[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));
}

function getDeletedMockIds(): Set<string> {
  try {
    const raw = localStorage.getItem(DELETED_MOCK_KEY);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

function markMockDeleted(id: string): void {
  const ids = getDeletedMockIds();
  ids.add(id);
  localStorage.setItem(DELETED_MOCK_KEY, JSON.stringify([...ids]));
}

// --- Supabase (optional) ---

// Using type assertion to access Vite env vars without vite/client types
const meta = import.meta as unknown as { env: Record<string, string> };
const supabaseUrl = meta.env.VITE_SUPABASE_URL;
const supabaseKey = meta.env.VITE_SUPABASE_ANON_KEY;
const hasSupabase = Boolean(supabaseUrl && supabaseKey);

let _supabase: SupabaseClient | null = null;

async function getSupabase(): Promise<SupabaseClient | null> {
  if (!hasSupabase) return null;
  if (_supabase) return _supabase;
  const { createClient } = await import('@supabase/supabase-js');
  const client = createClient(supabaseUrl, supabaseKey);
  await client.auth.signInAnonymously();
  _supabase = client;
  return client;
}

function toRow(r: Restaurant, userId: string) {
  return {
    id: r.id.startsWith('mock-') ? undefined : r.id,
    user_id: userId,
    name: r.name,
    tags: r.tags,
    battery_min: r.batteryMin,
    delivery_type: r.deliveryType,
    scenarios: r.scenarios,
    recommend: r.recommend,
    review_comment: r.reviewComment,
    is_favorite: r.isFavorite,
  };
}

function fromRow(row: Record<string, unknown>): Restaurant {
  return {
    id: row.id as string,
    name: row.name as string,
    tags: row.tags as string[],
    batteryMin: row.battery_min as number,
    deliveryType: row.delivery_type as Restaurant['deliveryType'],
    scenarios: row.scenarios as Restaurant['scenarios'],
    recommend: row.recommend as string,
    reviewComment: row.review_comment as string,
    isFavorite: row.is_favorite as boolean,
    createdAt: row.created_at as string,
    isUserAdded: true,
  };
}

// --- Public API ---

export async function getRestaurants(): Promise<Restaurant[]> {
  const deletedMockIds = getDeletedMockIds();
  const visibleMocks = MOCK_RESTAURANTS.filter(r => !deletedMockIds.has(r.id));

  const sb = await getSupabase();
  if (sb) {
    const { data, error } = await sb.from('bite_restaurants').select('*').order('created_at', { ascending: true });
    if (!error && data) {
      const userRestaurants = (data as Record<string, unknown>[]).map(fromRow);
      const mockIds = new Set(MOCK_RESTAURANTS.map(r => r.id));
      const combined = [
        ...visibleMocks,
        ...userRestaurants.filter(r => !mockIds.has(r.id)),
      ];
      saveToLocal(combined);
      return combined;
    }
  }
  return loadFromLocal();
}

export async function addRestaurant(data: Omit<Restaurant, 'id' | 'createdAt' | 'isUserAdded'>): Promise<Restaurant> {
  const newRestaurant: Restaurant = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    isUserAdded: true,
  };

  const sb = await getSupabase();
  if (sb) {
    const userId = getUserId();
    const { data: row, error } = await sb
      .from('bite_restaurants')
      .insert(toRow(newRestaurant, userId))
      .select()
      .single();
    if (!error && row) {
      const saved = fromRow(row as Record<string, unknown>);
      const restaurants = loadFromLocal();
      restaurants.push(saved);
      saveToLocal(restaurants);
      return saved;
    }
  }

  const restaurants = loadFromLocal();
  restaurants.push(newRestaurant);
  saveToLocal(restaurants);
  return newRestaurant;
}

export async function toggleFavorite(id: string): Promise<void> {
  const restaurants = loadFromLocal();
  const idx = restaurants.findIndex(r => r.id === id);
  if (idx === -1) return;
  restaurants[idx] = { ...restaurants[idx], isFavorite: !restaurants[idx].isFavorite };
  saveToLocal(restaurants);

  const sb = await getSupabase();
  if (sb && !id.startsWith('mock-')) {
    await sb.from('bite_restaurants').update({ is_favorite: restaurants[idx].isFavorite }).eq('id', id);
  }
}

export async function deleteRestaurant(id: string): Promise<void> {
  if (id.startsWith('mock-')) {
    markMockDeleted(id);
    saveToLocal(loadFromLocal().filter(r => r.id !== id));
    return;
  }

  saveToLocal(loadFromLocal().filter(r => r.id !== id));

  const sb = await getSupabase();
  if (sb) {
    await sb.from('bite_restaurants').delete().eq('id', id);
  }
}
