import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  Car,
  FileText,
  Wallet,
  Gauge,
  MapPin,
  MessageSquare,
  Users,
  UserCog,
  Sun,
  Moon,
  CornerDownLeft,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const CommandPalette = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const items = useMemo(
    () => [
      { id: 'overview', label: 'Overview', group: 'Navigate', hint: 'Dashboard & readiness score', icon: LayoutDashboard, action: () => navigate('/dashboard') },
      { id: 'cars', label: 'My Cars', group: 'Navigate', hint: 'Manage registered vehicles', icon: Car, action: () => navigate('/my-cars') },
      { id: 'docs', label: 'Document Vault', group: 'Navigate', hint: 'RC, insurance, PUC & alerts', icon: FileText, action: () => navigate('/documents') },
      { id: 'payments', label: 'Expense Ledger', group: 'Navigate', hint: 'Spending charts & CSV export', icon: Wallet, action: () => navigate('/payments') },
      { id: 'recommend', label: 'Car Matcher', group: 'Tools', hint: 'Compare vehicles by criteria', icon: Gauge, action: () => navigate('/recommend') },
      { id: 'location', label: 'Service Locator', group: 'Tools', hint: 'RTO, PUC & garages nearby', icon: MapPin, action: () => navigate('/location') },
      { id: 'assistant', label: 'Garage Assistant', group: 'Tools', hint: 'Ask maintenance questions', icon: MessageSquare, action: () => navigate('/chatbot') },
      { id: 'forum', label: 'Owner Forum', group: 'Community', hint: 'Discussions & solved guides', icon: Users, action: () => navigate('/forum') },
      { id: 'profile', label: 'Account Settings', group: 'Community', hint: 'Profile & password', icon: UserCog, action: () => navigate('/profile') },
      {
        id: 'theme',
        label: theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme',
        group: 'Actions',
        hint: 'Toggle appearance',
        icon: theme === 'dark' ? Sun : Moon,
        action: () => toggleTheme(),
      },
    ],
    [navigate, theme, toggleTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const safeIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(t);
  }, [open]);

  if (!open) return null;

  const runItem = (item) => {
    if (!item) return;
    item.action();
    setQuery('');
    setActiveIndex(0);
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setQuery('');
      setActiveIndex(0);
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (filtered.length > 0) setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (filtered.length > 0) setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter' && filtered[safeIndex]) {
      e.preventDefault();
      runItem(filtered[safeIndex]);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/45 backdrop-blur-sm px-4 pt-[12vh] animate-backdrop"
      onClick={() => {
        setQuery('');
        setActiveIndex(0);
        onClose();
      }}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-paper shadow-lift animate-modal"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search size={17} className="shrink-0 text-ink-muted" />
          <input
            ref={inputRef}
            id="command-palette-search"
            name="commandSearch"
            type="text"
            aria-label="Search pages and actions"
            placeholder="Jump to a page or action..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted outline-none"
          />
          <button
            type="button"
            aria-label="Close quick jump"
            onClick={() => {
              setQuery('');
              setActiveIndex(0);
              onClose();
            }}
            className="rounded-md p-1 text-ink-muted hover:bg-paper-muted hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>

        <ul className="max-h-80 overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-ink-muted">
              No matching pages or actions for &ldquo;{query}&rdquo;.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const ItemIcon = item.icon;
              const isSelected = idx === safeIndex;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => runItem(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      isSelected ? 'bg-racing-soft text-racing' : 'text-ink hover:bg-canvas'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
                          isSelected ? 'bg-racing text-white' : 'bg-paper-muted text-ink-secondary'
                        }`}
                      >
                        <ItemIcon size={15} />
                      </span>
                      <div className="min-w-0">
                        <p className={`truncate text-sm font-semibold ${isSelected ? 'text-racing' : 'text-ink'}`}>
                          {item.label}
                        </p>
                        <p className="truncate text-xs text-ink-muted">{item.hint}</p>
                      </div>
                    </div>
                    {isSelected ? (
                      <CornerDownLeft size={14} className="shrink-0 text-racing" />
                    ) : (
                      <span className="shrink-0 text-[11px] font-medium text-ink-muted">{item.group}</span>
                    )}
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-line bg-paper-muted/50 px-4 py-2 text-[11px] text-ink-muted">
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span className="rounded border border-line bg-paper px-1.5 py-0.5 font-mono">Esc</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
