import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';
import { Car, LogOut, Menu, X } from 'lucide-react';
import { toast } from 'react-toastify';

const AUTH_LINKS = [
  ['/dashboard', 'Dashboard'],
  ['/my-cars', 'My Cars'],
  ['/documents', 'Documents'],
  ['/recommend', 'AI Match'],
  ['/location', 'Locator'],
  ['/chatbot', 'Assistant'],
  ['/payments', 'Payments'],
  ['/forum', 'Forum'],
];

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    setMenuOpen(false);
    navigate('/');
    toast.info('Signed out successfully.');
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

  const linkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-150 ${
      isActive
        ? 'bg-primary/15 text-primary'
        : 'text-secondary hover:text-ink hover:bg-surface-container-high/80'
    }`;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-nav">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8"
      >
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary transition-colors group-hover:bg-primary/20">
            <Car size={17} strokeWidth={2} />
          </div>
          <span className="font-heading text-lg font-bold tracking-tight text-ink">
            Intelli<span className="text-primary">Car</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center gap-1">
          {user ? (
            <>
              {AUTH_LINKS.map(([to, label]) => (
                <NavLink key={to} to={to} className={linkClass}>
                  {label}
                </NavLink>
              ))}

              <div className="mx-2 h-5 w-px bg-outline-variant/20" />

              <NavLink
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm transition-colors ${
                    isActive
                      ? 'border-primary/40 bg-primary/10 text-ink'
                      : 'border-outline-variant/20 bg-surface-container-low text-secondary hover:border-outline-variant/40 hover:text-ink'
                  }`
                }
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-surface-lowest">
                  {initials}
                </span>
                <span className="max-w-[96px] truncate font-medium">
                  {user.name?.split(' ')[0] || 'Account'}
                </span>
              </NavLink>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-red-500/10 hover:text-red-300"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <a
                href="/#features"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-secondary hover:text-ink hover:bg-surface-container-high/80 transition-colors"
              >
                Features
              </a>
              <a
                href="/#workflow"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-secondary hover:text-ink hover:bg-surface-container-high/80 transition-colors"
              >
                How it works
              </a>
              <a
                href="/#advisor"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-secondary hover:text-ink hover:bg-surface-container-high/80 transition-colors"
              >
                AI Advisor
              </a>
              <div className="mx-2 h-5 w-px bg-outline-variant/20" />
              <Link to="/login" className="btn-secondary py-2 px-4 text-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary ml-1 py-2 px-4 text-sm">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-outline-variant/20 bg-surface-container-low text-ink transition-colors hover:bg-surface-container-high"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {menuOpen && (
        <div className="lg:hidden border-t border-outline-variant/15 bg-surface-lowest px-5 py-4 shadow-panel">
          {user ? (
            <div className="flex flex-col gap-1">
              {AUTH_LINKS.map(([to, label]) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary/15 text-primary'
                        : 'text-secondary hover:bg-surface-container-high hover:text-ink'
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
              <NavLink
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary/15 text-primary'
                      : 'text-secondary hover:bg-surface-container-high hover:text-ink'
                  }`
                }
              >
                Profile ({user.name?.split(' ')[0] || 'Account'})
              </NavLink>
              <div className="my-2 h-px bg-outline-variant/15" />
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/10"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <a
                href="/#features"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-secondary hover:bg-surface-container-high hover:text-ink"
              >
                Features
              </a>
              <a
                href="/#workflow"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-secondary hover:bg-surface-container-high hover:text-ink"
              >
                How it works
              </a>
              <a
                href="/#advisor"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-secondary hover:bg-surface-container-high hover:text-ink"
              >
                AI Advisor
              </a>
              <div className="my-1 h-px bg-outline-variant/15" />
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-secondary w-full">
                  Sign in
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary w-full">
                  Get started
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
