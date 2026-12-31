import { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile } from '../store/authSlice';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Save,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../api';

const MIN_PW_LENGTH = 8;

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
  });
  const [newPassword, setNewPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [currentPasswordVisible, setCurrentPasswordVisible] = useState(false);
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);
  const [currentPwMatch, setCurrentPwMatch] = useState(null);
  const [checkingPw, setCheckingPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);

  const isPasswordTooShort = newPassword.length > 0 && newPassword.length < MIN_PW_LENGTH;

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  useEffect(() => {
    if (!currentPassword) {
      setCurrentPwMatch(null);
      return;
    }
    setCheckingPw(true);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await api.post('/auth/verify-password', { password: currentPassword });
        setCurrentPwMatch(res.data.success === true);
      } catch {
        setCurrentPwMatch(false);
      } finally {
        setCheckingPw(false);
      }
    }, 500);
    return () => clearTimeout(debounceRef.current);
  }, [currentPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const dataToUpdate = { ...formData };
      if (newPassword) {
        if (newPassword.length < MIN_PW_LENGTH) {
          toast.error(`Password must be at least ${MIN_PW_LENGTH} characters.`);
          setLoading(false);
          return;
        }
        if (!currentPassword) {
          toast.error('Enter your current password to set a new one.');
          setLoading(false);
          return;
        }
        if (!currentPwMatch) {
          toast.error('Current password is incorrect.');
          setLoading(false);
          return;
        }
        dataToUpdate.password = newPassword;
      }

      const resultAction = await dispatch(updateProfile(dataToUpdate));
      if (updateProfile.fulfilled.match(resultAction)) {
        toast.success('Profile updated.');
        setNewPassword('');
        setCurrentPassword('');
        setCurrentPwMatch(null);
      } else {
        toast.error(resultAction.payload || 'Failed to update profile.');
      }
    } catch {
      toast.error('An error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  const avatarLetter = user?.name?.charAt(0).toUpperCase() || '?';

  return (
    <div className="page-container max-w-5xl">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-heading font-bold text-ink">Account Settings</h1>
          <p className="mt-1 text-sm text-secondary">Manage your personal details and password.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
          <ShieldCheck size={14} />
          Verified driver
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          <div className="glass-card p-6 flex flex-col items-center text-center space-y-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-heading font-bold text-surface-lowest select-none">
              {avatarLetter}
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-ink">{user?.name}</h2>
              <p className="text-xs text-muted capitalize mt-0.5">{user?.role || 'user'}</p>
            </div>
            <div className="w-full border-t border-outline-variant/15 pt-4 space-y-2 text-xs text-secondary">
              <div className="flex items-center justify-center gap-2">
                <Mail size={13} className="text-primary shrink-0" />
                <span className="truncate">{user?.email}</span>
              </div>
              {user?.phone && (
                <div className="flex items-center justify-center gap-2 tabular-nums">
                  <Phone size={13} className="text-primary shrink-0" />
                  <span>{user.phone}</span>
                </div>
              )}
            </div>
          </div>

          <div className="glass-card p-5 space-y-1.5">
            <p className="font-heading text-xs font-semibold text-primary">Tip</p>
            <p className="text-xs text-secondary leading-relaxed">
              Adding your phone number and city boosts your dashboard readiness score and speeds up local service matching.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
          <div className="glass-card p-6 space-y-5">
            <div className="flex items-center gap-3 border-b border-outline-variant/15 pb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                <User size={17} />
              </div>
              <div>
                <h2 className="font-heading text-base font-semibold text-ink">Personal information</h2>
                <p className="text-xs text-secondary">Update your display name, phone, and city</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="field-label flex items-center gap-1.5">
                  <User size={13} className="text-primary" /> Full name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  className="input-field"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="prof-email" className="field-label flex items-center gap-1.5">
                  <Mail size={13} className="text-muted" /> Email address
                </label>
                <input
                  id="prof-email"
                  type="email"
                  className="input-field opacity-60 cursor-not-allowed"
                  value={formData.email}
                  disabled
                />
                <p className="mt-1 text-xs text-muted">Email cannot be changed.</p>
              </div>

              <div>
                <label htmlFor="prof-phone" className="field-label flex items-center gap-1.5">
                  <Phone size={13} className="text-primary" /> Phone number
                </label>
                <input
                  id="prof-phone"
                  type="text"
                  className="input-field"
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="prof-address" className="field-label flex items-center gap-1.5">
                  <MapPin size={13} className="text-primary" /> City / address
                </label>
                <input
                  id="prof-address"
                  type="text"
                  className="input-field"
                  placeholder="Mumbai, Maharashtra"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="glass-card p-6 space-y-5">
            <div className="flex items-center gap-3 border-b border-outline-variant/15 pb-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                <KeyRound size={17} />
              </div>
              <div>
                <h2 className="font-heading text-base font-semibold text-ink">Change password</h2>
                <p className="text-xs text-secondary">Leave blank to keep your existing password</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="prof-new-pw" className="field-label flex items-center gap-1.5">
                  <Lock size={13} className="text-primary" /> New password
                </label>
                <div className="relative">
                  <input
                    id="prof-new-pw"
                    type={newPasswordVisible ? 'text' : 'password'}
                    className={`input-field pr-10 ${
                      isPasswordTooShort
                        ? 'border-red-400/60 focus:border-red-400'
                        : newPassword.length >= MIN_PW_LENGTH
                        ? 'border-emerald-400/60 focus:border-emerald-400'
                        : ''
                    }`}
                    placeholder={`Minimum ${MIN_PW_LENGTH} characters`}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (!e.target.value) {
                        setCurrentPassword('');
                        setCurrentPwMatch(null);
                      }
                    }}
                  />
                  <button
                    type="button"
                    aria-label={newPasswordVisible ? 'Hide new password' : 'Show new password'}
                    onClick={() => setNewPasswordVisible((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink"
                  >
                    {newPasswordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {newPassword.length > 0 && (
                  <p className={`mt-1.5 text-xs ${isPasswordTooShort ? 'text-red-300' : 'text-emerald-300'}`}>
                    {isPasswordTooShort
                      ? `At least ${MIN_PW_LENGTH} characters required (${newPassword.length}/${MIN_PW_LENGTH}).`
                      : 'Password length looks good.'}
                  </p>
                )}
              </div>

              {newPassword.length > 0 && (
                <div>
                  <label htmlFor="prof-cur-pw" className="field-label flex items-center gap-1.5">
                    <ShieldCheck size={13} className="text-primary" /> Current password
                  </label>
                  <div className="relative">
                    <input
                      id="prof-cur-pw"
                      type={currentPasswordVisible ? 'text' : 'password'}
                      className={`input-field pr-16 ${
                        currentPwMatch === true
                          ? 'border-emerald-400/60 focus:border-emerald-400'
                          : currentPwMatch === false
                          ? 'border-red-400/60 focus:border-red-400'
                          : ''
                      }`}
                      placeholder="Confirm your current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      aria-label={currentPasswordVisible ? 'Hide current password' : 'Show current password'}
                      onClick={() => setCurrentPasswordVisible((v) => !v)}
                      className="absolute right-9 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink"
                    >
                      {currentPasswordVisible ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <span className="absolute right-3 top-1/2 -translate-y-1/2">
                      {checkingPw ? (
                        <Loader2 size={15} className="animate-spin text-primary" />
                      ) : currentPwMatch === true ? (
                        <CheckCircle2 size={16} className="text-emerald-400" />
                      ) : currentPwMatch === false ? (
                        <XCircle size={16} className="text-red-400" />
                      ) : null}
                    </span>
                  </div>
                  {currentPassword && !checkingPw && (
                    <p className={`mt-1.5 text-xs ${currentPwMatch ? 'text-emerald-300' : 'text-red-300'}`}>
                      {currentPwMatch ? 'Current password verified.' : 'Incorrect current password.'}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || isPasswordTooShort || (newPassword.length > 0 && !currentPwMatch)}
              className="btn-primary px-6 py-2.5"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {loading ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
