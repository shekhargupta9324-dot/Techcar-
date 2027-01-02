import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useTheme } from '../context/ThemeContext';
import {
  Loader2,
  IndianRupee,
  Gauge,
  Info,
  Fuel,
  Car,
  Target,
  Users,
  Briefcase,
  Building2,
  Zap,
  Mountain,
  Crown,
  Droplets,
  Wind,
  BatteryCharging,
  Leaf,
  Star,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';

const PURPOSES = [
  { value: 'Family', icon: Users, desc: 'Spacious & safe' },
  { value: 'Commute', icon: Briefcase, desc: 'Daily driver' },
  { value: 'City', icon: Building2, desc: 'Urban agile' },
  { value: 'Performance', icon: Zap, desc: 'Speed & grip' },
  { value: 'Offroad', icon: Mountain, desc: 'Rough terrain' },
  { value: 'Luxury', icon: Crown, desc: 'Cabin comfort' },
];

const FUEL_TYPES = [
  { value: 'Petrol', icon: Fuel },
  { value: 'Diesel', icon: Droplets },
  { value: 'CNG', icon: Wind },
  { value: 'Hybrid', icon: Leaf },
  { value: 'Electric', icon: BatteryCharging },
];

const BUDGET_LEVELS = ['Low', 'Medium', 'High'];

const DEFAULT_FORM = {
  purpose: 'Family',
  budget_range: 'Medium',
  fuel_type: 'Petrol',
  seatingCapacity: 5,
};

const Recommendation = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [serviceError, setServiceError] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);
  const [ringsReady, setRingsReady] = useState(false);

  useEffect(() => {
    if (results.length === 0) {
      setRingsReady(false);
      return;
    }
    const raf = requestAnimationFrame(() => setRingsReady(true));
    return () => cancelAnimationFrame(raf);
  }, [results]);

  const handleCopyMatch = async (key, car) => {
    const summary = `${car.brand} ${car.model} — ${Math.round(car.confidence_score || 0)}% match · ₹${(car.price_inr / 100000).toFixed(2)} L · ${car.fuel_type || formData.fuel_type} · ${car.segment || formData.purpose}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedKey(key);
      toast.success('Match summary copied.');
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      toast.error('Could not copy summary.');
    }
  };

  const handleReset = () => {
    setFormData(DEFAULT_FORM);
    setResults([]);
    setServiceError('');
  };

  const budgetIndex = Math.max(0, BUDGET_LEVELS.indexOf(formData.budget_range));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResults([]);
    setServiceError('');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const aiUrl = import.meta.env.VITE_AI_URL || 'http://localhost:8000';
      const res = await fetch(`${aiUrl}/api/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`Recommendation service returned ${res.status}`);
      }
      const data = await res.json();
      if (Array.isArray(data.recommendations) && data.recommendations.length > 0) {
        setResults(data.recommendations);
      } else {
        toast.info('No matching recommendations returned.');
      }
    } catch (err) {
      console.error(err);
      const msg =
        err.name === 'AbortError'
          ? 'Recommendation service timed out.'
          : 'Could not reach the recommendation service. Start the AI service on port 8000 or set VITE_AI_URL.';
      setServiceError(msg);
      toast.error(msg);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-ink">Car Matcher</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Rank recommendations by purpose, budget tier, fuel type, and seating capacity.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="sheet p-6 lg:col-span-5">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <p className="field-label flex items-center gap-1.5 mb-2.5">
                <Target size={13} className="text-racing" /> Purpose
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {PURPOSES.map((p) => {
                  const active = formData.purpose === p.value;
                  const PurposeIcon = p.icon;
                  return (
                    <button
                      type="button"
                      key={p.value}
                      aria-pressed={active}
                      onClick={() => setFormData({ ...formData, purpose: p.value })}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-racing bg-racing text-white'
                          : 'border-line bg-canvas text-ink-secondary hover:border-racing/40 hover:text-ink'
                      }`}
                    >
                      <PurposeIcon size={17} className={active ? 'text-[#f2a922]' : 'text-ink-muted'} />
                      <p className="mt-2 font-heading text-xs font-bold">{p.value}</p>
                      <p className={`text-[11px] ${active ? 'text-white/75' : 'text-ink-muted'}`}>{p.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="rec-budget" className="field-label flex items-center gap-1.5 m-0">
                  <IndianRupee size={13} className="text-racing" /> Budget tier
                </label>
                <span className="font-heading text-sm font-bold text-racing">
                  {formData.budget_range}
                </span>
              </div>
              <input
                id="rec-budget"
                type="range"
                min="0"
                max="2"
                step="1"
                value={budgetIndex}
                onChange={(e) => setFormData({ ...formData, budget_range: BUDGET_LEVELS[Number(e.target.value)] })}
                className="range-track w-full cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-xs text-ink-muted">
                {BUDGET_LEVELS.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFormData({ ...formData, budget_range: level })}
                    className={formData.budget_range === level ? 'text-racing font-bold' : 'hover:text-ink'}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="field-label flex items-center gap-1.5 mb-2.5">
                <Fuel size={13} className="text-racing" /> Fuel type
              </p>
              <div className="flex flex-wrap gap-2">
                {FUEL_TYPES.map((f) => {
                  const active = formData.fuel_type === f.value;
                  const FuelIcon = f.icon;
                  return (
                    <button
                      type="button"
                      key={f.value}
                      aria-pressed={active}
                      onClick={() => setFormData({ ...formData, fuel_type: f.value })}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-racing bg-racing text-white'
                          : 'border-line bg-canvas text-ink-secondary hover:border-racing/40 hover:text-ink'
                      }`}
                    >
                      <FuelIcon size={13} />
                      {f.value}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="field-label flex items-center gap-1.5 mb-2.5">
                <Car size={13} className="text-racing" /> Seating capacity
              </p>
              <div className="inline-flex items-center rounded-lg border border-line-strong bg-paper overflow-hidden">
                <button
                  type="button"
                  aria-label="Decrease seating capacity"
                  onClick={() => setFormData({ ...formData, seatingCapacity: Math.max(2, formData.seatingCapacity - 1) })}
                  className="h-10 w-10 text-lg text-ink-secondary hover:bg-paper-muted hover:text-ink transition-colors"
                >
                  −
                </button>
                <span className="min-w-[84px] text-center border-x border-line font-heading text-sm font-bold text-ink tabular-nums">
                  {formData.seatingCapacity} seats
                </span>
                <button
                  type="button"
                  aria-label="Increase seating capacity"
                  onClick={() => setFormData({ ...formData, seatingCapacity: Math.min(9, formData.seatingCapacity + 1) })}
                  className="h-10 w-10 text-lg text-ink-secondary hover:bg-paper-muted hover:text-ink transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Gauge size={16} />}
              {loading ? 'Analyzing dataset...' : 'Generate matches'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-bold text-ink">Recommended matches</h2>
              {results.length > 0 && (
                <p className="text-xs text-ink-secondary mt-0.5 tabular-nums">
                  {results.length} matches for {formData.purpose} · {formData.budget_range} · {formData.fuel_type} · {formData.seatingCapacity} seats
                </p>
              )}
            </div>
            {(results.length > 0 || serviceError) && (
              <button type="button" onClick={handleReset} className="btn-secondary py-1.5 px-3 text-xs">
                <RotateCcw size={13} /> Reset
              </button>
            )}
          </div>

          {results.length === 0 && !loading && serviceError && (
            <div role="alert" className="sheet p-8 border-danger/30 bg-danger-soft/40 space-y-2">
              <p className="font-heading text-base font-bold text-danger">Recommender unavailable</p>
              <p className="text-sm text-ink-secondary">{serviceError}</p>
            </div>
          )}

          {results.length === 0 && !loading && !serviceError && (
            <div className="sheet p-12 text-center border-dashed flex flex-col items-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-racing-soft text-racing">
                <Car size={22} />
              </div>
              <p className="font-heading text-base font-bold text-ink">Ready to match</p>
              <p className="mt-1 text-sm text-ink-secondary max-w-sm">
                Pick your preferences on the left and run the recommender to compare top fits.
              </p>
            </div>
          )}

          {loading && (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-44 rounded-xl bg-paper border border-line animate-pulse" />
              ))}
            </div>
          )}

          {results.map((car, index) => {
            const score = Math.round(car.confidence_score || 0);
            const circumference = 2 * Math.PI * 26;
            const offset = circumference * (1 - (ringsReady ? score : 0) / 100);
            const rankLabel = index === 0 ? 'Best match' : index === 1 ? 'Runner up' : `Alternative #${index + 1}`;
            const rating = typeof car.rating === 'number' ? car.rating : parseFloat(car.rating) || 4.0;
            const ringColor =
              index === 0
                ? isDark ? '#72d6ab' : '#0f3d2e'
                : index === 1
                ? isDark ? '#4ade80' : '#15803d'
                : isDark ? '#f5b041' : '#b96f00';
            const key = `${car.brand}-${car.model}-${index}`;
            const isCopied = copiedKey === key;

            return (
              <div
                key={key}
                style={{ '--delay': `${index * 65}ms` }}
                className="sheet card-interactive overflow-hidden animate-rise"
              >
                <div className="p-5 sm:p-6 flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block rounded-full bg-racing-soft px-2.5 py-0.5 text-[11px] font-semibold text-racing mb-2">
                      {rankLabel}
                    </span>
                    <h3 className="font-heading text-2xl font-extrabold text-ink">
                      {car.brand} {car.model}
                    </h3>
                  </div>

                  <div className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center">
                    <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
                      <circle cx="32" cy="32" r="26" fill="none" stroke="rgb(var(--line))" strokeWidth="5" />
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        fill="none"
                        stroke={ringColor}
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-heading text-sm font-bold text-ink tabular-nums">{score}%</span>
                      <span className="text-[10px] text-ink-muted">match</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-line bg-canvas/70 divide-y sm:divide-y-0 sm:divide-x divide-line">
                  <div className="p-3.5 sm:px-5">
                    <p className="text-[11px] text-ink-muted">Price</p>
                    <p className="mt-0.5 font-heading text-sm font-bold text-ink tabular-nums">
                      ₹{(car.price_inr / 100000).toFixed(2)} L
                    </p>
                  </div>
                  <div className="p-3.5 sm:px-5">
                    <p className="text-[11px] text-ink-muted">Rating</p>
                    <p className="mt-0.5 font-heading text-sm font-bold text-ink flex items-center gap-1 tabular-nums">
                      <Star size={13} className="fill-amber-signal text-amber-signal" />
                      {rating.toFixed(1)} / 5
                    </p>
                  </div>
                  <div className="p-3.5 sm:px-5">
                    <p className="text-[11px] text-ink-muted">Fuel</p>
                    <p className="mt-0.5 font-heading text-sm font-bold text-ink">
                      {car.fuel_type || formData.fuel_type}
                    </p>
                  </div>
                  <div className="p-3.5 sm:px-5">
                    <p className="text-[11px] text-ink-muted">Segment</p>
                    <p className="mt-0.5 font-heading text-sm font-bold text-ink">
                      {car.segment || formData.purpose}
                    </p>
                  </div>
                </div>

                <div className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-sm text-ink-secondary leading-relaxed">
                    <Info size={16} className="mt-0.5 shrink-0 text-racing" />
                    <p>{car.reasoning}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyMatch(key, car)}
                    className="btn-secondary py-1.5 px-3 text-xs shrink-0 w-fit"
                  >
                    {isCopied ? <Check size={13} className="text-ok" /> : <Copy size={13} />}
                    {isCopied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Recommendation;
