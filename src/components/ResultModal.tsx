import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Restaurant } from '../types';

interface Props {
  restaurant: Restaurant;
  onClose: () => void;
  onReroll: () => void;
  onConfirm: () => void;
}

const DELIVERY_LABELS: Record<string, string> = {
  desk: '🏢 楼下直达',
  walk: '🚶 步行获取',
  delivery: '📦 外卖配送',
};

function getEmoji(name: string): string {
  const map: Record<string, string> = {
    麦当劳: '🍔', 肯德基: '🍗', 沙拉: '🥗', 拉面: '🍜',
    食堂: '🍚', 甜品: '🧁', 川味: '🌶️', 亲子: '👨‍👩‍👧',
    日式: '🍱', 咖啡: '☕', 炸串: '🍢', 黄焖: '🍲',
    粤式: '🥟', 火锅: '🫕', 轻食: '🥗',
  };
  for (const [key, emoji] of Object.entries(map)) {
    if (name.includes(key)) return emoji;
  }
  return '🍽️';
}

export default function ResultModal({ restaurant, onClose, onReroll, onConfirm }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth || 300;
    canvas.height = canvas.offsetHeight || 400;

    const colors = ['#FF6140', '#FFB82E', '#4EC9BE', '#FF8FA3', '#B5DEFF', '#FFEF80'];

    interface Confetti {
      x: number; y: number; vx: number; vy: number;
      w: number; h: number; color: string; angle: number; va: number; alpha: number;
    }

    const pieces: Confetti[] = Array.from({ length: 55 }, () => ({
      x: canvas.width / 2,
      y: canvas.height * 0.3,
      vx: (Math.random() - 0.5) * 14,
      vy: -8 - Math.random() * 10,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      angle: Math.random() * Math.PI * 2,
      va: (Math.random() - 0.5) * 0.3,
      alpha: 1,
    }));

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      pieces.forEach(p => {
        p.vy += 0.4;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.va;
        p.alpha -= 0.016;
        if (p.alpha <= 0) return;
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (alive) animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [restaurant]);

  const modal = (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="result-sheet" onClick={e => e.stopPropagation()}>
        <canvas
          ref={canvasRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        />

        <div className="sheet-handle" />

        <div className="result-card" style={{ position: 'relative', zIndex: 1 }}>
          <div className="result-card-inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 36 }}>{getEmoji(restaurant.name)}</span>
              <div>
                <div className="result-restaurant-name">{restaurant.name}</div>
                <span style={{ fontSize: 12, color: 'var(--text-3)', fontWeight: 500 }}>
                  {DELIVERY_LABELS[restaurant.deliveryType]}
                </span>
              </div>
            </div>

            <div className="result-recommend-badge">
              ⭐ 推荐：{restaurant.recommend}
            </div>

            <div className="result-tags">
              {restaurant.tags.map(tag => (
                <span key={tag} className="tag-chip">{tag}</span>
              ))}
            </div>

            <div className="result-code-comment">
              <span className="result-comment-label">CODE REVIEW</span>
              <div>{restaurant.reviewComment || 'LGTM. 今日推荐，approve。'}</div>
            </div>
          </div>
        </div>

        <div className="result-actions" style={{ position: 'relative', zIndex: 1 }}>
          <button className="btn-secondary" onClick={onReroll}>🔄 换一个</button>
          <button className="btn-primary" onClick={onConfirm}>✅ 就这个了！</button>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
