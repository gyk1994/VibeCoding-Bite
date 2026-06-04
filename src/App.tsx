import { useState, useEffect, useCallback } from 'react';
import FoodCanvas from './components/FoodCanvas';
import BottomNav from './components/BottomNav';
import HomePage from './pages/HomePage';
import RestaurantsPage from './pages/RestaurantsPage';
import { getRestaurants } from './lib/storage';
import { Restaurant } from './types';

type Page = 'home' | 'restaurants';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRestaurants = useCallback(async () => {
    const data = await getRestaurants();
    setRestaurants(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  return (
    <>
      <FoodCanvas />

      <div style={{ position: 'relative', zIndex: 1, minHeight: '100dvh' }}>
        <header className="header">
          <div className="header-brand">
            <span className="header-logo">Bite</span>
          </div>
          <button
            className="header-action"
            onClick={loadRestaurants}
            aria-label="刷新数据"
            title="刷新"
          >
            🔄
          </button>
        </header>

        <main>
          {loading ? (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: 'calc(100dvh - 60px - 64px)',
              flexDirection: 'column', gap: 16,
            }}>
              <div style={{ fontSize: 48, animation: 'spinIdle 1s linear infinite' }}>🍽️</div>
              <div style={{ fontFamily: 'var(--font-display)', color: 'var(--text-3)', fontSize: 16 }}>
                加载中…
              </div>
            </div>
          ) : page === 'home' ? (
            <HomePage restaurants={restaurants} />
          ) : (
            <RestaurantsPage restaurants={restaurants} onUpdate={loadRestaurants} />
          )}
        </main>

        <BottomNav current={page} onChange={setPage} />
      </div>
    </>
  );
}
