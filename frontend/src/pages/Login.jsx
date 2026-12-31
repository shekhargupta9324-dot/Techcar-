import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginUser } from '../store/authSlice';
import { toast } from 'react-toastify';
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, ShieldCheck, BellRing, Wallet, ArrowLeft } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await dispatch(loginUser({ email: formData.email, password: formData.password })).unwrap();
      toast.success('Signed in.');
      navigate('/dashboard');
    } catch (err) {
      const msg = err || 'Invalid email or password.';
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-canvas">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-racing text-white p-12">
        <Link to="/" className="inline-flex items-center gap-2.5 w-fit">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/25 bg-white/10">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 15.5V12l2.2-5.2A2 2 0 0 1 8.05 5.5h7.9a2 2 0 0 1 1.85 1.3L20 12v3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 15.5h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <circle cx="7.5" cy="17.5" r="2" fill="currentColor" />
              <circle cx="16.5" cy="17.5" r="2" fill="currentColor" />
            </svg>
          </span>
          <span className="font-heading text-xl font-bold tracking-tight">Techcar</span>
        </Link>

        <div className="space-y-8 max-w-sm">
          <div>
            <h2 className="font-heading text-3xl font-bold leading-tight text-white">
              Your glovebox, organized for daylight clarity.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75">
              Keep every vehicle policy, service bill, and renewal deadline tidy in one quiet workspace.
            </p>
          </div>
          <ul className="space-y-3.5 text-sm text-white/85">
            <li className="flex items-center gap-3">
              <ShieldCheck size={17} className="text-[#f2a922] shrink-0" />
              RC, insurance, and PUC records per car
            </li>
            <li className="flex items-center gap-3">
              <BellRing size={17} className="text-[#f2a922] shrink-0" />
              Manual and upcoming expiry alerts
            </li>
            <li className="flex items-center gap-3">
              <Wallet size={17} className="text-[#f2a922] shrink-0" />
              Service, fuel, and challan expense ledger
            </li>
          </ul>
        </div>

        <p className="text-xs text-white/45">Techcar Vehicle Workspace</p>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center justify-between mb-8">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink">
              <ArrowLeft size={14} /> Back to home
            </Link>
            <ThemeToggle compact />
          </div>

          <h1 className="font-heading text-3xl font-bold text-ink">Sign in</h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Enter your email and password to open your garage.
          </p>

          <div className="sheet mt-7 p-6 sm:p-8">
            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-danger/25 bg-danger-soft px-3.5 py-3 text-sm text-danger"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="login-email" className="field-label">Email address</label>
                <div className="relative">
                  <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    className="input-field pl-10"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="field-label">Password</label>
                <div className="relative">
                  <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    className="input-field pl-10 pr-10"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 mt-1">
                {isLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign in to garage'
                )}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            New to Techcar?{' '}
            <Link to="/register" className="font-semibold text-racing hover:underline underline-offset-4">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
