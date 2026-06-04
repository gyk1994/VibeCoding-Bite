import { useState } from 'react';
import { Restaurant, ScenarioKey, TravelMethod } from '../types';

type FormData = Omit<Restaurant, 'id' | 'createdAt' | 'isUserAdded'>;

interface Props {
  onSave: (data: FormData) => void;
  onClose: () => void;
}

const TRAVEL_OPTIONS: { value: TravelMethod; label: string }[] = [
  { value: 'desk', label: '🏢 楼下直达' },
  { value: 'walk', label: '🚶 步行获取 (>1km)' },
  { value: 'delivery', label: '📦 外卖配送' },
];

const SCENARIO_OPTIONS: { value: ScenarioKey; label: string }[] = [
  { value: 'normal', label: '🙂 正常模式' },
  { value: 'post_meeting', label: '💢 会后崩溃' },
  { value: 'family', label: '👨‍👩‍👧 家庭模式' },
  { value: 'crazy', label: '🤪 周四放纵' },
];

const BATTERY_OPTIONS = [
  { value: 1, label: '1–2h 轻食类' },
  { value: 3, label: '3–4h 正常餐' },
  { value: 5, label: '5+h 高能爆量' },
];

const DEFAULT: FormData = {
  name: '',
  tags: [],
  batteryMin: 3,
  deliveryType: 'desk',
  scenarios: ['normal'],
  recommend: '',
  reviewComment: '',
  isFavorite: false,
};

export default function AddRestaurantModal({ onSave, onClose }: Props) {
  const [form, setForm] = useState<FormData>(DEFAULT);
  const [tagsInput, setTagsInput] = useState('');
  const [error, setError] = useState('');

  const toggleScenario = (s: ScenarioKey) => {
    setForm(prev => ({
      ...prev,
      scenarios: prev.scenarios.includes(s)
        ? prev.scenarios.filter(x => x !== s)
        : [...prev.scenarios, s],
    }));
  };

  const handleSubmit = () => {
    if (!form.name.trim()) { setError('请填写餐厅名称'); return; }
    if (!form.recommend.trim()) { setError('请填写推荐菜品'); return; }
    if (form.scenarios.length === 0) { setError('请至少选择一个适用场景'); return; }

    const tags = tagsInput
      .split(/[,，\s]+/)
      .map(t => t.trim())
      .filter(Boolean);

    onSave({ ...form, tags });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="add-modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="modal-title">✨ 添加餐厅</div>

        <div className="form-group">
          <label className="form-label">餐厅名称 *</label>
          <input
            className="form-input"
            placeholder="e.g. 楼下烤肉饭"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          />
        </div>

        <div className="form-group">
          <label className="form-label">推荐菜品 *</label>
          <input
            className="form-input"
            placeholder="e.g. 招牌叉烧饭 + 冻柠茶"
            value={form.recommend}
            onChange={e => setForm(f => ({ ...f, recommend: e.target.value }))}
          />
        </div>

        <div className="form-group">
          <label className="form-label">⚡ 下午续航需求</label>
          <select
            className="form-select"
            value={form.batteryMin}
            onChange={e => setForm(f => ({ ...f, batteryMin: Number(e.target.value) }))}
          >
            {BATTERY_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">🚶 获取方式</label>
          <select
            className="form-select"
            value={form.deliveryType}
            onChange={e => setForm(f => ({ ...f, deliveryType: e.target.value as TravelMethod }))}
          >
            {TRAVEL_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">🎯 适用场景 *</label>
          <div className="scenario-checks">
            {SCENARIO_OPTIONS.map(o => (
              <div
                key={o.value}
                className={`scenario-check ${form.scenarios.includes(o.value) ? 'checked' : ''}`}
                onClick={() => toggleScenario(o.value)}
              >
                {o.label}
              </div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">🏷️ 标签（逗号分隔）</label>
          <input
            className="form-input"
            placeholder="e.g. 重口味, 快, 实惠"
            value={tagsInput}
            onChange={e => setTagsInput(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">💬 Code Review 评语</label>
          <input
            className="form-input"
            placeholder="e.g. LGTM. 经典方案，稳定输出。"
            value={form.reviewComment}
            onChange={e => setForm(f => ({ ...f, reviewComment: e.target.value }))}
          />
        </div>

        {error && (
          <div style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12, fontWeight: 500 }}>
            ⚠️ {error}
          </div>
        )}

        <div className="result-actions" style={{ marginTop: 8 }}>
          <button className="btn-secondary" onClick={onClose}>取消</button>
          <button className="btn-primary" onClick={handleSubmit}>保存餐厅</button>
        </div>
      </div>
    </div>
  );
}
