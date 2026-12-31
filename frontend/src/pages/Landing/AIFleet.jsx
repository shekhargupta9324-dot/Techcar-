import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Leaf, Car, ChevronRight, Gauge } from 'lucide-react';

const STYLE_OPTIONS = [
  {
    key: 'dynamic',
    label: 'Performance',
    icon: Zap,
    summary: 'Prioritizes responsive powertrains and highway stability.',
    suggestedFuel: 'Petrol / Hybrid',
  },
  {
    key: 'eco',
    label: 'Efficiency',
    icon: Leaf,
    summary: 'Balances running costs, mileage, and lower emissions.',
    suggestedFuel: 'Electric / CNG / Hybrid',
  },
  {
    key: 'luxury',
    label: 'Comfort',
    icon: Car,
    summary: 'Focuses on cabin space, ride quality, and long-trip features.',
    suggestedFuel: 'Hybrid / Petrol',
  },
];

const AIFleet = () => {
  const [drivingStyle, setDrivingStyle] = useState('dynamic');
  const [annualKm, setAnnualKm] = useState(18000);
  const navigate = useNavigate();

  const activeOption = STYLE_OPTIONS.find((opt) => opt.key === drivingStyle) || STYLE_OPTIONS[0];
  const recommendedTier = annualKm >= 30000 ? 'High-usage commuter / highway' : annualKm >= 15000 ? 'Balanced daily driver' : 'Light city usage';

  return (
    <section id="advisor" className="bg-surface-container-lowest py-20 lg:py-24 border-b border-outline-variant/10">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Car Recommendation Engine
          </h2>
          <p className="mt-3 text-base text-secondary">
            Preview your driving profile here, then run the full model with budget, fuel, and seating filters.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-outline-variant/15 bg-surface-container p-6 sm:p-7 flex flex-col justify-between gap-7">
            <div>
              <p className="field-label mb-3">Driving priority</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {STYLE_OPTIONS.map((opt) => {
                  const selected = drivingStyle === opt.key;
                  const StyleIcon = opt.icon;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setDrivingStyle(opt.key)}
                      aria-pressed={selected}
                      className={`flex items-center justify-center sm:flex-col gap-2 rounded-xl border px-4 py-3.5 text-sm font-medium transition-colors ${
                        selected
                          ? 'border-primary bg-primary/15 text-primary'
                          : 'border-outline-variant/15 bg-surface-container-low text-secondary hover:border-outline-variant/35 hover:text-ink'
                      }`}
                    >
                      <StyleIcon size={18} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label htmlFor="landing-annual-km" className="field-label m-0">
                  Estimated annual distance
                </label>
                <span className="font-heading text-sm font-semibold text-primary tabular-nums">
                  {annualKm.toLocaleString()} km / year
                </span>
              </div>
              <input
                id="landing-annual-km"
                type="range"
                min={5000}
                max={60000}
                step={1000}
                value={annualKm}
                onChange={(e) => setAnnualKm(Number(e.target.value))}
                className="w-full accent-[#60b6f5] cursor-pointer"
              />
              <div className="mt-2 flex justify-between text-xs text-muted tabular-nums">
                <span>5,000 km</span>
                <span>60,000 km</span>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => navigate('/recommend')}
                className="btn-primary w-full sm:w-auto px-6 py-3"
              >
                <Gauge size={16} />
                Open full AI matcher
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-outline-variant/15 bg-surface-container p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-muted">Profile preview</p>
              <h3 className="mt-2 font-heading text-2xl font-bold text-ink">
                {activeOption.label} focus
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                {activeOption.summary}
              </p>
            </div>

            <div className="space-y-3 border-t border-outline-variant/15 pt-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Suggested fuel mix</span>
                <span className="font-medium text-ink">{activeOption.suggestedFuel}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Usage profile</span>
                <span className="font-medium text-ink text-right">{recommendedTier}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Annual travel</span>
                <span className="font-medium text-primary tabular-nums">{annualKm.toLocaleString()} km</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIFleet;
