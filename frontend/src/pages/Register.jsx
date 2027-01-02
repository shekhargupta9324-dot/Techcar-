import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { registerUser } from '../store/authSlice';
import { toast } from 'react-toastify';
import { User, Mail, Lock, Phone, MapPin, Eye, EyeOff, Loader2, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const getPasswordStrength = (p) => {
  if (!p) return { level: 0, label: '', barClass: '', textClass: '' };
  let score = 0;
  if (p.length >= 8) score++;
  if (p.length >= 12) score++;
  if (/[A-Z]/.test(p)) score++;
  if (/[0-9]/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;
  if (score <= 2) return { level: score, label: 'Weak', barClass: 'bg-danger', textClass: 'text-danger' };
  if (score === 3) return { level: score, label: 'Fair', barClass: 'bg-amber-signal', textClass: 'text-amber-signal' };
  return { level: score, label: score === 4 ? 'Strong' : 'Very strong', barClass: 'bg-ok', textClass: 'text-ok' };
};

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const validate = () => {
    const e = {};
    if (!formData.name.trim()) e.name = 'Full name is required.';
    else if (formData.name.trim().length < 2) e.name = 'Name must be at least 2 characters.';

    if (!formData.email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Enter a valid email address.';

    if (!formData.password) e.password = 'Password is required.';
    else if (formData.password.length < 8) e.password = 'Use at least 8 characters.';
    else if (!/[A-Z]/.test(formData.password)) e.password = 'Include at least one uppercase letter.';
    else if (!/[0-9]/.test(formData.password)) e.password = 'Include at least one number.';

    if (!formData.confirmPassword) e.confirmPassword = 'Please confirm your password.';
    else if (formData.confirmPassword !== formData.password) e.confirmPassword = 'Passwords do not match.';

    if (formData.phone && !/^\+?[0-9]{7,15}$/.test(formData.phone.replace(/\s/g, ''))) {
      e.phone = 'Enter a valid phone number.';
    }
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setIsLoading(true);
    try {
      await dispatch(registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        address: formData.address,
      })).unwrap();
      toast.success('Account created.');
      navigate('/dashboard');
    } catch (err) {
      const msg = err || 'Registration failed. Please try again.';
      setServerError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const strength = getPasswordStrength(formData.password);

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-canvas">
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

        <div className="space-y-6 max-w-sm">
          <h2 className="font-heading text-3xl font-bold leading-tight text-white">
            Start a clean record for every car you drive.
          </h2>
          <ul className="space-y-3 text-sm text-white/85">
            {['Store documents and expiry dates', 'Log service bills, challans, and permits', 'Compare recommendations and nearby RTOs'].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 size={17} className="text-[#f2a922] mt-0.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-white/45">Techcar Vehicle Workspace</p>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink">
              <ArrowLeft size={14} /> Back to home
            </Link>
            <ThemeToggle compact />
          </div>

          <h1 className="font-heading text-3xl font-bold text-ink">Create account</h1>
          <p className="mt-1.5 text-sm text-ink-secondary">Set up your Techcar profile in under a minute.</p>

          <div className="sheet mt-6 p-6 sm:p-8">
            {serverError && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-danger/25 bg-danger-soft px-3.5 py-3 text-sm text-danger"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="reg-name" className="field-label">Full name</label>
                <div className="relative">
                  <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="reg-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    className={`input-field pl-10 ${errors.name ? 'border-danger focus:border-danger focus:ring-danger/15' : ''}`}
                    placeholder="Aarav Sharma"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
                {errors.name && <p className="mt-1 text-xs text-danger">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="reg-email" className="field-label">Email address</label>
                <div className="relative">
                  <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    className={`input-field pl-10 ${errors.email ? 'border-danger focus:border-danger focus:ring-danger/15' : ''}`}
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-danger">{errors.email}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-password" className="field-label">Password</label>
                  <div className="relative">
                    <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                    <input
                      id="reg-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`input-field pl-10 pr-10 ${errors.password ? 'border-danger focus:border-danger focus:ring-danger/15' : ''}`}
                      placeholder="8+ chars, A-Z, 0-9"
                      value={formData.password}
                      onChange={handleChange}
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
                  {formData.password && (
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex flex-1 gap-1">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <span
                            key={i}
                            className={`h-1 flex-1 rounded-full ${i <= strength.level ? strength.barClass : 'bg-line'}`}
                          />
                        ))}
                      </div>
                      <span className={`text-[11px] font-semibold ${strength.textClass}`}>{strength.label}</span>
                    </div>
                  )}
                  {errors.password && <p className="mt-1 text-xs text-danger">{errors.password}</p>}
                </div>

                <div>
                  <label htmlFor="reg-confirm" className="field-label">Confirm password</label>
                  <div className="relative">
                    <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                    <input
                      id="reg-confirm"
                      name="confirmPassword"
                      type={showConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`input-field pl-10 pr-10 ${errors.confirmPassword ? 'border-danger focus:border-danger focus:ring-danger/15' : ''}`}
                      placeholder="Repeat password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                    />
                    <button
                      type="button"
                      aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                      onClick={() => setShowConfirm((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink"
                    >
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="mt-1 text-xs text-danger">{errors.confirmPassword}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-phone" className="field-label">
                    Phone <span className="text-ink-muted font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <Phone size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                    <input
                      id="reg-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      className={`input-field pl-10 ${errors.phone ? 'border-danger' : ''}`}
                      placeholder="9876543210"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                  {errors.phone && <p className="mt-1 text-xs text-danger">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="reg-city" className="field-label">
                    City <span className="text-ink-muted font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <MapPin size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
                    <input
                      id="reg-city"
                      name="address"
                      type="text"
                      className="input-field pl-10"
                      placeholder="Mumbai"
                      value={formData.address}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <button type="submit" disabled={isLoading} className="btn-primary w-full py-3 mt-1">
                {isLoading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Create account'
                )}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-racing hover:underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
