import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Leaf, Car, Gauge, ArrowRight } from 'lucide-react';
import { useReveal } from '../../hooks/useReveal';

const STYLE_OPTIONS = [
  {
    key: 'dynamic',
    label: 'Performance',
    icon: Zap,
    summary: 'Prioritizes responsive powertrains, crisp handling, and highway passing reserve.',
    suggestedFuel: 'Petrol / Hybrid',
    exampleFit: 'Compact turbo SUV or sport sedan',
  },
  {
    key: 'eco',
    label: 'Efficiency',
    icon: Leaf,
    summary: 'Focuses on lower fuel bills, reduced emissions, and city regeneration.',
    suggestedFuel: 'Electric / CNG / Hybrid',
    exampleFit: 'EV crossover or hybrid hatchback',
  },
  {
    key: 'luxury',
    label: 'Comfort',
    icon: Car,
    summary: 'Prioritizes rear-seat space, quiet suspension tuning, and long-tour ergonomics.',
    suggestedFuel: 'Hybrid / Petrol',
    exampleFit: 'Mid-size SUV or executive sedan',
  },
];

const AIFleet = () => {
  const [drivingStyle, setDrivingStyle] = useState('dynamic');
  const [annualKm, setAnnualKm] = useState(18000);
  const [sectionRef, visible] = useReveal();
  const navigate = useNavigate();

  const active = STYLE_OPTIONS.find((opt) => opt.key === drivingStyle) || STYLE_OPTIONS[0];
  const usageTier =
    annualKm >= 30000
      ? 'Heavy highway commuter'
      : annualKm >= 15000
      ? 'Balanced daily driver'
      : 'Light urban usage';

  return (
    <section id="advisor" ref={sectionRef} className="bg-paper py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className={`max-w-2xl mb-10 reveal ${visible ? 'is-visible' : ''}`}>
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Compare your next car before visiting a showroom.
          </h2>
          <p className="mt-3 text-base text-ink-secondary">
            Dial in your driving priority and yearly distance, then jump straight to the full matcher with budget and seating filters.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-line bg-canvas p-6 sm:p-8 flex flex-col justify-between gap-7">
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
                      className={`flex items-center justify-center sm:flex-col gap-2 rounded-xl border px-4 py-4 text-sm font-semibold transition-colors ${
                        selected
                          ? 'border-racing bg-racing text-white'
                          : 'border-line bg-paper text-ink-secondary hover:border-racing/40 hover:text-ink'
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
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="landing-annual-km" className="field-label m-0">
                  Estimated annual distance
                </label>
                <span className="font-heading text-sm font-bold text-racing tabular-nums">
                  {annualKm.toLocaleString()} km / yr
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
                className="range-track w-full cursor-pointer"
              />
              <div className="mt-1.5 flex justify-between text-xs text-ink-muted tabular-nums">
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
                Launch full matcher
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-racing/15 bg-racing text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div key={active.key} className="animate-page">
              <p className="text-xs font-medium text-white/60">Recommended focus</p>
              <h3 className="mt-2 font-heading text-2xl font-bold text-white">{active.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{active.summary}</p>
            </div>

            <div className="space-y-3 border-t border-white/15 pt-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-white/60">Suggested fuel</span>
                <span className="font-semibold text-white">{active.suggestedFuel}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-white/60">Body style fit</span>
                <span className="font-semibold text-white text-right">{active.exampleFit}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-white/60">Usage tier</span>
                <span className="font-semibold text-[#f2a922] text-right">{usageTier}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIFleet;
