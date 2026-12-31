import { Link } from 'react-router-dom';
import { Car, FileText, Bell, MapPin, MessageSquare, Wallet, Users } from 'lucide-react';

const FEATURES = [
  {
    icon: FileText,
    title: 'Document Vault & OCR',
    description: 'Store RC, insurance, PUC, and service records with automatic detail extraction from uploaded files.',
  },
  {
    icon: Bell,
    title: 'Expiry Reminders',
    description: 'Scheduled alerts before insurance, pollution certificates, or custom compliance deadlines run out.',
  },
  {
    icon: Car,
    title: 'Car Recommendation',
    description: 'Scikit-learn matcher that narrows options by purpose, budget tier, fuel type, and seating.',
  },
  {
    icon: MapPin,
    title: 'RTO & Service Locator',
    description: 'Search nearby RTO offices, PUC centers, service hubs, and car washes by pincode or area.',
  },
  {
    icon: MessageSquare,
    title: 'AI Assistant',
    description: 'Ask automotive, compliance, and platform questions in a dedicated conversation thread.',
  },
  {
    icon: Wallet,
    title: 'Expense Tracker',
    description: 'Log service bills, challans, insurance renewals, and road tax with monthly category charts.',
  },
];

const Ecosystem = () => {
  return (
    <section id="features" className="bg-surface py-20 lg:py-24 border-b border-outline-variant/10">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Built for daily vehicle ownership
          </h2>
          <p className="mt-3 text-base text-secondary leading-relaxed">
            Seven focused tools wired to one account, from compliance paperwork to community troubleshooting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 border-t border-outline-variant/15 pt-10">
          {FEATURES.map((feature) => {
            const FeatureIcon = feature.icon;
            return (
              <div key={feature.title} className="group flex flex-col gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-outline-variant/20 bg-surface-container text-primary transition-colors group-hover:border-primary/40 group-hover:bg-primary/10">
                  <FeatureIcon size={18} />
                </div>
                <h3 className="font-heading text-lg font-semibold text-ink">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-secondary">{feature.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-xl border border-outline-variant/15 bg-surface-container-low px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
              <Users size={18} />
            </div>
            <div>
              <h3 className="font-heading text-base font-semibold text-ink">Community Forum</h3>
              <p className="text-sm text-secondary">
                Ask owners about maintenance issues, insurance claims, and renewals with real-time replies.
              </p>
            </div>
          </div>
          <Link to="/forum" className="btn-secondary shrink-0">
            Browse forum
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Ecosystem;
