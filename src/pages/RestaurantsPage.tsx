import { useState } from 'react';
import { Restaurant } from '../types';
import AddRestaurantModal from '../components/AddRestaurantModal';
import { addRestaurant, toggleFavorite, deleteRestaurant } from '../lib/storage';

type FilterMode = 'all' | 'fav' | 'user';

const DELIVERY_ICONS: Record<string, string> = {
  desk: '🏢',
  walk: '🚶',
  delivery: '📦',
};

const DELIVERY_LABELS: Record<string, string> = {
  desk: '楼下',
  walk: '步行',
  delivery: '外卖',
};

interface Props {
  restaurants: Restaurant[];
  onUpdate: () => void;
}

export default function RestaurantsPage({ restaurants, onUpdate }: Props) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const filtered = restaurants.filter(r => {
    if (filter === 'fav') return r.isFavorite;
    if (filter === 'user') return r.isUserAdded;
    return true;
  });

  const handleAdd = async (data: Omit<Restaurant, 'id' | 'createdAt' | 'isUserAdded'>) => {
    await addRestaurant(data);
    setShowAdd(false);
    onUpdate();
    showToast('✅ 餐厅已添加！');
  };

  const handleFav = async (id: string, name: string, wasFav: boolean) => {
    await toggleFavorite(id);
    onUpdate();
    showToast(wasFav ? `💔 已取消收藏 ${name}` : `❤️ 已收藏 ${name}`);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setTimeout(async () => {
      await deleteRestaurant(id);
      setDeletingId(null);
      onUpdate();
      showToast('🗑️ 已删除');
    }, 300);
  };

  return (
    <div className="page">
      <div className="restaurants-header">
        <div>
          <div className="restaurants-title">我的餐厅</div>
          <div style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 2 }}>
            {restaurants.length} 家
          </div>
        </div>
        <button className="add-btn" onClick={() => setShowAdd(true)} aria-label="添加餐厅">
          +
        </button>
      </div>

      <div className="filter-row">
        {([['all', '全部'], ['fav', '❤️ 收藏'], ['user', '✏️ 我添加的']] as const).map(([val, label]) => (
          <button
            key={val}
            className={`filter-pill ${filter === val ? 'active' : ''}`}
            onClick={() => setFilter(val)}
          >
            {label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-emoji">
            {filter === 'fav' ? '💔' : filter === 'user' ? '✏️' : '🍽️'}
          </span>
          <div className="empty-state-text">
            {filter === 'fav'
              ? '还没有收藏的餐厅'
              : filter === 'user'
              ? '点右上角 + 添加你的餐厅'
              : '暂无餐厅数据'}
          </div>
        </div>
      ) : (
        <div className="restaurant-list">
          {filtered.map((r, i) => (
            <RestaurantCard
              key={r.id}
              restaurant={r}
              index={i}
              isDeleting={deletingId === r.id}
              onFav={() => handleFav(r.id, r.name, r.isFavorite)}
              onDelete={() => handleDelete(r.id)}
            />
          ))}
        </div>
      )}

      {showAdd && (
        <AddRestaurantModal onSave={handleAdd} onClose={() => setShowAdd(false)} />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

// ─── RestaurantCard (inline) ───────────────────────────

interface CardProps {
  restaurant: Restaurant;
  index: number;
  isDeleting: boolean;
  onFav: () => void;
  onDelete: () => void;
}

function RestaurantCard({ restaurant: r, index, isDeleting, onFav, onDelete }: CardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div
      className="r-card"
      style={{
        animationDelay: `${index * 40}ms`,
        opacity: isDeleting ? 0 : 1,
        transform: isDeleting ? 'scale(0.95) translateX(20px)' : undefined,
        transition: isDeleting ? 'all .3s var(--ease-in-out)' : undefined,
      }}
    >
      <div style={{ fontSize: 32, flexShrink: 0, marginTop: 2 }}>
        {DELIVERY_ICONS[r.deliveryType]}
      </div>

      <div className="r-card-body">
        <div className="r-card-name">{r.name}</div>
        <div className="r-card-recommend">推荐：{r.recommend}</div>
        <div className="r-card-chips">
          <span className="r-card-chip">{DELIVERY_LABELS[r.deliveryType]}</span>
          {r.tags.slice(0, 3).map(tag => (
            <span key={tag} className="r-card-chip">{tag}</span>
          ))}
        </div>
      </div>

      <div className="r-card-actions">
        <button
          className={`icon-btn ${r.isFavorite ? 'fav-active' : ''}`}
          onClick={onFav}
          aria-label={r.isFavorite ? '取消收藏' : '收藏'}
        >
          {r.isFavorite ? '❤️' : '🤍'}
        </button>

        {confirmDelete ? (
          <button
            className="icon-btn"
            style={{ background: '#FFE0E0', borderColor: 'var(--danger)' }}
            onClick={onDelete}
            title="确认删除"
          >
            ✓
          </button>
        ) : (
          <button
            className="icon-btn"
            onClick={() => {
              setConfirmDelete(true);
              setTimeout(() => setConfirmDelete(false), 2500);
            }}
            aria-label="删除"
          >
            🗑️
          </button>
        )}
      </div>
    </div>
  );
}
