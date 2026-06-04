type Page = 'home' | 'restaurants';

interface Props {
  current: Page;
  onChange: (p: Page) => void;
}

const TABS: { id: Page; icon: string; label: string }[] = [
  { id: 'home', icon: '🎲', label: '今天吃什么' },
  { id: 'restaurants', icon: '🗂️', label: '我的餐厅' },
];

export default function BottomNav({ current, onChange }: Props) {
  return (
    <nav className="bottom-nav">
      {TABS.map(tab => (
        <button
          key={tab.id}
          className={`nav-tab ${current === tab.id ? 'active' : ''}`}
          onClick={() => onChange(tab.id)}
          aria-current={current === tab.id ? 'page' : undefined}
        >
          <span className="nav-tab-icon">{tab.icon}</span>
          <span>{tab.label}</span>
          <span className="nav-tab-dot" />
        </button>
      ))}
    </nav>
  );
}
