import { useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Restaurant, FilterState, EnduranceLevel, TravelMethod, ScenarioKey } from '../types';
import ResultModal from '../components/ResultModal';
import TsundereModal from '../components/TsundereModal';

const ENDURANCE_STEPS: { value: EnduranceLevel; label: string; sublabel: string; icon: string }[] = [
  { value: 1, label: '1–2 小时', sublabel: '轻食防困', icon: '🥗' },
  { value: 3, label: '3–4 小时', sublabel: '正常续航', icon: '🍜' },
  { value: 5, label: '5+ 小时', sublabel: '加班爆能', icon: '🍔' },
];

const TRAVEL_OPTIONS: { value: TravelMethod; label: string; icon: string }[] = [
  { value: 'desk', label: '楼下直达', icon: '🏢' },
  { value: 'walk', label: '特种训练', icon: '🚶' },
  { value: 'delivery', label: '极速外卖', icon: '📦' },
];

const SCENARIO_TABS: { value: ScenarioKey; label: string; icon: string }[] = [
  { value: 'normal', label: '正常模式', icon: '😊' },
  { value: 'post_meeting', label: '会后崩溃', icon: '💢' },
  { value: 'family', label: '家庭出行', icon: '👨‍👩‍👧' },
  { value: 'crazy', label: '周四放纵', icon: '🤪' },
];

function filterRestaurants(restaurants: Restaurant[], filters: FilterState): Restaurant[] {
  const { endurance, travelMethod, scenario } = filters;

  const matchEndurance = (r: Restaurant) => {
    if (endurance === 1) return r.batteryMin <= 2;
    if (endurance === 3) return r.batteryMin >= 2 && r.batteryMin <= 4;
    return r.batteryMin >= 4;
  };
  const matchTravel = (r: Restaurant) => r.deliveryType === travelMethod;
  const matchScenario = (r: Restaurant) =>
    scenario === 'normal' ? true : r.scenarios.includes(scenario);

  let results = restaurants.filter(r => matchEndurance(r) && matchTravel(r) && matchScenario(r));
  if (results.length === 0) results = restaurants.filter(r => matchEndurance(r) && matchScenario(r));
  if (results.length === 0) results = restaurants.filter(r => matchScenario(r));
  if (results.length === 0) results = [...restaurants];
  return results;
}

function pickRandom(arr: Restaurant[], exclude?: string): Restaurant {
  const available = exclude ? arr.filter(r => r.id !== exclude) : arr;
  const pool = available.length > 0 ? available : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

interface Props {
  restaurants: Restaurant[];
}

type UIState = 'idle' | 'loading' | 'result' | 'tsundere';

export default function HomePage({ restaurants }: Props) {
  const [filters, setFilters] = useState<FilterState>({
    endurance: 3,
    travelMethod: 'desk',
    scenario: 'normal',
  });
  const [uiState, setUiState] = useState<UIState>('idle');
  const [result, setResult] = useState<Restaurant | null>(null);
  const [rerollCount, setRerollCount] = useState(0);

  const doGenerate = useCallback((excludeId?: string) => {
    setUiState('loading');
    const filtered = filterRestaurants(restaurants, filters);
    const pick = pickRandom(filtered, excludeId);
    setTimeout(() => {
      setResult(pick);
      setUiState('result');
    }, 1600);
  }, [restaurants, filters]);

  const handleGenerate = () => {
    setRerollCount(0);
    doGenerate();
  };

  const handleReroll = () => {
    const next = rerollCount + 1;
    setRerollCount(next);
    if (next >= 3) {
      setUiState('tsundere');
      return;
    }
    doGenerate(result?.id);
  };

  const handleConfirm = () => {
    setUiState('idle');
    setRerollCount(0);
  };

  const handleTsundereAccept = () => setUiState('result');

  const handleTsundereReroll = () => {
    setRerollCount(0);
    const filtered = filterRestaurants(restaurants, filters);
    setResult(pickRandom(filtered, result?.id));
    setUiState('result');
  };

  return (
    <div className="page">
      {/* Dimension A */}
      <div className="filter-card">
        <div className="section-label">
          <span className="section-label-icon">⚡</span>
          下午续航需求
        </div>
        <div className="endurance-slider-track">
          <div className="endurance-track-line" />
          <div className="endurance-steps">
            {ENDURANCE_STEPS.map(step => (
              <div
                key={step.value}
                className={`endurance-step ${filters.endurance === step.value ? 'selected' : ''}`}
                onClick={() => setFilters(f => ({ ...f, endurance: step.value }))}
                role="radio"
                aria-checked={filters.endurance === step.value}
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && setFilters(f => ({ ...f, endurance: step.value }))}
              >
                <div className="endurance-step-dot">{step.icon}</div>
                <div className="endurance-step-label">
                  <div>{step.label}</div>
                  <div style={{ fontSize: 10, opacity: 0.75 }}>{step.sublabel}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dimension B */}
      <div className="filter-card">
        <div className="section-label">
          <span className="section-label-icon">🗺️</span>
          获取方式
        </div>
        <div className="segmented">
          {TRAVEL_OPTIONS.map(opt => (
            <div
              key={opt.value}
              className={`seg-btn ${filters.travelMethod === opt.value ? 'active' : ''}`}
              onClick={() => setFilters(f => ({ ...f, travelMethod: opt.value }))}
              role="radio"
              aria-checked={filters.travelMethod === opt.value}
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && setFilters(f => ({ ...f, travelMethod: opt.value }))}
            >
              <div style={{ fontSize: 18 }}>{opt.icon}</div>
              <div>{opt.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Dimension C */}
      <div className="filter-card">
        <div className="section-label">
          <span className="section-label-icon">🎯</span>
          特殊场景模式
        </div>
        <div className="scenario-tabs">
          {SCENARIO_TABS.map(tab => (
            <button
              key={tab.value}
              className={`scenario-tab ${filters.scenario === tab.value ? 'active' : ''}`}
              onClick={() => setFilters(f => ({ ...f, scenario: tab.value }))}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <div className="generate-wrap">
        <button
          className="generate-btn"
          onClick={handleGenerate}
          disabled={uiState === 'loading'}
        >
          <span className="generate-icon">🎲</span>
          生成今日推荐
        </button>
      </div>

      {/* Portaled overlays — rendered at document.body to escape stacking contexts */}
      {uiState === 'loading' && createPortal(
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="loading-cards">
              <div className="loading-card">🍜</div>
              <div className="loading-card">🍔</div>
              <div className="loading-card">🍕</div>
            </div>
            <div className="loading-text">正在翻牌中…</div>
          </div>
        </div>,
        document.body
      )}

      {uiState === 'result' && result && (
        <ResultModal
          restaurant={result}
          onClose={handleConfirm}
          onReroll={handleReroll}
          onConfirm={handleConfirm}
        />
      )}

      {uiState === 'tsundere' && result && (
        <TsundereModal
          restaurantName={result.name}
          onAccept={handleTsundereAccept}
          onDismiss={handleTsundereReroll}
        />
      )}
    </div>
  );
}
