import { Link } from 'react-router-dom';
import { ArrowRight, FileText, BellRing, Wallet, MapPin } from 'lucide-react';
import heroPhoto from '../../assets/techcar-hero.jpg';

const HIGHLIGHTS = [
  { icon: FileText, label: 'Document Vault', value: 'RC, Insurance, PUC' },
  { icon: BellRing, label: 'Renewal Alerts', value: 'Custom reminders' },
  { icon: Wallet, label: 'Expense Ledger', value: 'Monthly breakdowns' },
  { icon: MapPin, label: 'Service Locator', value: 'RTO & garages' },
];

const Hero = () => {
  return (
    <section className="bg-canvas border-b border-line">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-10 sm:pt-14 pb-10 sm:pb-12">
        {/* Editorial top row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-8 sm:mb-10">
          <div className="lg:col-span-7 animate-rise" style={{ '--delay': '0ms' }}>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold leading-[1.03] tracking-[-0.035em] text-ink">
              Keep every car ready for the road.
            </h1>
          </div>
          <div className="lg:col-span-5 lg:pb-1 animate-rise" style={{ '--delay': '90ms' }}>
            <p className="text-base leading-relaxed text-ink-secondary max-w-md">
              A calm, daylight garage logbook for vehicle documents, expiry reminders, service costs, nearby RTO offices, and car matching.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary px-6 py-3">
                Start free garage
                <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="btn-secondary px-6 py-3">
                Sign in
              </Link>
            </div>
          </div>
        </div>

        {/* Full-width custom daylight studio photograph */}
        <div
          className="overflow-hidden rounded-2xl border border-line bg-paper shadow-lift animate-rise"
          style={{ '--delay': '160ms' }}
        >
          <div className="aspect-[16/9] w-full overflow-hidden bg-paper-muted">
            <img
              src={heroPhoto}
              alt="Silver-green grand tourer coupe parked inside a bright concrete and aluminum daylight garage studio"
              className="h-full w-full object-cover object-center animate-hero-photo transition-transform duration-700 hover:scale-[1.02]"
            />
          </div>

          {/* Grounded technical specification strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-line border-t border-line bg-paper">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3 px-5 py-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-racing-soft text-racing">
                    <Icon size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-heading text-sm font-bold text-ink truncate">{item.label}</p>
                    <p className="text-xs text-ink-muted truncate">{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
