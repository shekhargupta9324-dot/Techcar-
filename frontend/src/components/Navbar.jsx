import { useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import {
  LayoutDashboard,
  Car,
  FileText,
  Gauge,
  MapPin,
  MessageSquare,
  Wallet,
  Users,
  UserCog,
  LogOut,
  Menu,
  X,
  Search,
} from 'lucide-react';
import { toast } from 'react-toastify';
import ThemeToggle from './ThemeToggle';

const BrandMark = ({ light = false }) => (
  <span className="inline-flex items-center gap-2.5 shrink-0">
    <span
      className={`flex h-8 w-8 items-center justify-center rounded-lg border font-heading text-xs font-extrabold tracking-tight ${
        light
          ? 'border-white/25 bg-white/10 text-white'
          : 'border-racing/20 bg-racing text-white'
      }`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 15.5V12l2.2-5.2A2 2 0 0 1 8.05 5.5h7.9a2 2 0 0 1 1.85 1.3L20 12v3.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M3 15.5h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="7.5" cy="17.5" r="2" fill="currentColor" />
        <circle cx="16.5" cy="17.5" r="2" fill="currentColor" />
      </svg>
    </span>
    <span className={`font-heading text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
      Techcar
    </span>
  </span>
);

const NAV_GROUPS = [
  {
    label: 'Garage',
    items: [
      { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/my-cars', label: 'My Cars', icon: Car },
      { to: '/documents', label: 'Document Vault', icon: FileText },
      { to: '/payments', label: 'Expense Ledger', icon: Wallet },
    ],
  },
  {
    label: 'Tools',
    items: [
      { to: '/recommend', label: 'Car Matcher', icon: Gauge },
      { to: '/location', label: 'Service Locator', icon: MapPin },
      { to: '/chatbot', label: 'Assistant', icon: MessageSquare },
    ],
  },
  {
    label: 'Community',
    items: [
      { to: '/forum', label: 'Owner Forum', icon: Users },
      { to: '/profile', label: 'Account', icon: UserCog },
    ],
  },
];

const sidebarLinkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
    isActive
      ? 'bg-white text-[#0f3d2e] font-semibold'
      : 'text-white/75 hover:bg-white/10 hover:text-white'
  }`;

const SidebarContent = ({ user, initials, onClose, onLogout, onOpenSearch }) => (
  <div className="flex h-full flex-col bg-racing-deep text-white">
    <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
      <Link to="/" onClick={onClose}>
        <BrandMark light />
      </Link>
      <div className="flex items-center gap-1.5">
        <ThemeToggle variant="sidebar" compact />
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="lg:hidden rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </button>
      </div>
    </div>

    <div className="px-3 pt-4">
      <button
        type="button"
        onClick={() => {
          onClose();
          onOpenSearch?.();
        }}
        className="flex w-full items-center justify-between rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs text-white/80 hover:bg-white/15 hover:text-white transition-colors"
      >
        <span className="inline-flex items-center gap-2">
          <Search size={14} /> Quick jump...
        </span>
        <kbd className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-white/70">
          Ctrl K
        </kbd>
      </button>
    </div>

    <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-white/45 uppercase">
            {group.label}
          </p>
          <div className="space-y-1">
            {group.items.map((item) => {
              const ItemIcon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} onClick={onClose} className={sidebarLinkClass}>
                  <ItemIcon size={17} strokeWidth={1.9} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}
    </nav>

    <div className="border-t border-white/10 p-3">
      <div className="flex items-center gap-3 rounded-lg bg-racing-deep/70 px-3 py-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-signal text-xs font-bold text-white">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">{user.name || 'Driver'}</p>
          <p className="truncate text-[11px] text-white/60">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Sign out"
          title="Sign out"
          className="rounded-md p-1.5 text-white/65 hover:bg-white/10 hover:text-white transition-colors"
        >
          <LogOut size={16} />
        </button>
      </div>
    </div>
  </div>
);

const Navbar = ({ useSidebar = false, onOpenSearch }) => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    flushSync(() => {
      navigate('/', { replace: true });
    });
    dispatch(logout());
    toast.info('Signed out.');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U';

  // Hide top bar entirely on split auth screens
  if (location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  // Authenticated app shell: deep British Racing Green sidebar + slim mobile topbar
  if (useSidebar && user) {
    return (
      <>
        {/* Desktop fixed sidebar */}
        <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col border-r border-racing-deep">
          <SidebarContent
            user={user}
            initials={initials}
            onClose={() => setMenuOpen(false)}
            onLogout={handleLogout}
            onOpenSearch={onOpenSearch}
          />
        </aside>

        {/* Mobile slim header */}
        <header className="lg:hidden fixed top-0 left-0 right-0 z-40 flex h-14 items-center justify-between border-b border-line bg-paper/95 backdrop-blur px-4">
          <Link to="/dashboard">
            <BrandMark />
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Open quick jump"
              onClick={onOpenSearch}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-paper text-ink-secondary hover:text-ink"
            >
              <Search size={16} />
            </button>
            <ThemeToggle compact />
            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-paper text-ink"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </header>

        {/* Mobile drawer overlay */}
        {menuOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
            <div className="relative w-72 max-w-[82vw] h-full shadow-lift">
              <SidebarContent
                user={user}
                initials={initials}
                onClose={() => setMenuOpen(false)}
                onLogout={handleLogout}
                onOpenSearch={onOpenSearch}
              />
            </div>
          </div>
        )}
      </>
    );
  }

  // Public daylight header (Landing)
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-line bg-paper/90 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        <Link to="/">
          <BrandMark />
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <a href="/#features" className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors">
            Capabilities
          </a>
          <a href="/#workflow" className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors">
            How it works
          </a>
          <a href="/#advisor" className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors">
            Matcher
          </a>
          <div className="h-4 w-px bg-line-strong" />
          <ThemeToggle compact />
          {user ? (
            <Link to="/dashboard" className="btn-primary py-2 px-4 text-sm">
              Open garage
            </Link>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link to="/login" className="btn-secondary py-2 px-4 text-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary py-2 px-4 text-sm">
                Start free
              </Link>
            </div>
          )}
        </div>

        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-paper text-ink"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="md:hidden border-t border-line bg-paper px-5 py-4 space-y-2 shadow-lift">
          <a href="/#features" onClick={() => setMenuOpen(false)} className="block py-2 text-sm font-medium text-ink-secondary">
            Capabilities
          </a>
          <a href="/#workflow" onClick={() => setMenuOpen(false)} className="block py-2 text-sm font-medium text-ink-secondary">
            How it works
          </a>
          <a href="/#advisor" onClick={() => setMenuOpen(false)} className="block py-2 text-sm font-medium text-ink-secondary">
            Matcher
          </a>
          <div className="pt-2 border-t border-line flex gap-2">
            {user ? (
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="btn-primary w-full">
                Open garage
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary flex-1">
                  Sign in
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary flex-1">
                  Start free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
