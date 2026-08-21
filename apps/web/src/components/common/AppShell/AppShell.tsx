import type { ReactNode } from 'react';
import type { Tab } from '../../../lib/types';
import {
  FlameIcon,
  HomeIcon,
  LogIcon,
  AnalyticsIcon,
  GoalsIcon,
} from '../icons';

const NAV_ITEMS: {
  key: Tab;
  label: string;
  icon: (props: { size?: number }) => ReactNode;
}[] = [
  { key: 'home', label: 'ホーム', icon: HomeIcon },
  { key: 'log', label: '記録', icon: LogIcon },
  { key: 'analytics', label: '分析', icon: AnalyticsIcon },
  { key: 'goals', label: '目標', icon: GoalsIcon },
];

export function AppShell({
  todayDate,
  streak,
  activeTab,
  onTabChange,
  toast,
  children,
}: {
  todayDate: string;
  streak: number;
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  toast: string;
  children: ReactNode;
}) {
  const streakTag = (
    <div
      className='tag tag-accent'
      style={{ display: 'flex', alignItems: 'center', gap: 5 }}
    >
      <FlameIcon />
      継続{streak}日
    </div>
  );

  return (
    <div className='app-shell'>
      <aside className='app-sidebar'>
        <div>
          <div className='sidebar-brand'>ヘルスケア</div>
          <nav className='sidebar-nav'>
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                className={`sidebar-nav-item${activeTab === key ? ' active' : ''}`}
                onClick={() => onTabChange(key)}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>
        </div>
        {streakTag}
      </aside>

      <div className='app-main'>
        <div className='app-header'>
          <div>
            <div
              className='header-brand'
              style={{
                fontSize: 20,
                fontWeight: 500,
                color: 'var(--color-text)',
                fontFamily: 'var(--font-heading)',
              }}
            >
              ヘルスケア
            </div>
            <div
              style={{
                fontSize: 13,
                color: 'var(--color-neutral-400)',
                marginTop: 2,
              }}
            >
              {todayDate}
            </div>
          </div>
          <div className='header-streak'>{streakTag}</div>
        </div>

        <div className='app-content'>{children}</div>

        {toast && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              bottom: 88,
              background: 'var(--color-accent-800)',
              color: 'var(--color-accent-100)',
              padding: '10px 16px',
              borderRadius: 'var(--radius-md)',
              fontSize: 13,
              boxShadow: 'var(--shadow-md)',
              whiteSpace: 'nowrap',
              zIndex: 10,
            }}
          >
            {toast}
          </div>
        )}

        <div className='app-bottom-nav'>
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => onTabChange(key)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '6px 4px',
                  flex: 1,
                  fontSize: 11,
                  color: active
                    ? 'var(--color-accent)'
                    : 'var(--color-neutral-500)',
                }}
              >
                <Icon size={22} />
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
