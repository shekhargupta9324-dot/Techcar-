import { Link } from 'react-router-dom';
import { FileText, Bell, Car, MapPin, MessageSquare, Wallet, Users, ArrowUpRight } from 'lucide-react';
import { useReveal } from '../../hooks/useReveal';

const CAPABILITIES = [
  {
    icon: FileText,
    title: 'Document Vault & OCR',
    description: 'Store RC, insurance, PUC, license, and receipts per car with automatic detail extraction on upload.',
    to: '/documents',
  },
  {
    icon: Bell,
    title: 'Expiry Reminders',
    description: 'Schedule manual or expiry-linked alerts so insurance policies and pollution checks never lapse quietly.',
    to: '/dashboard',
  },
  {
    icon: Wallet,
    title: 'Expense Ledger',
    description: 'Record service invoices, challans, insurance renewals, and road tax with monthly category charts.',
    to: '/payments',
  },
  {
    icon: Car,
    title: 'Car Matcher',
    description: 'Scikit-learn recommendation engine that narrows options by purpose, budget tier, fuel, and seating.',
    to: '/recommend',
  },
  {
    icon: MapPin,
    title: 'RTO & Service Locator',
    description: 'Look up nearby RTO offices, PUC centers, authorized workshops, and car washes by pincode or area.',
    to: '/location',
  },
  {
    icon: MessageSquare,
    title: 'Garage Assistant',
    description: 'Ask automotive, compliance, and maintenance questions in one saved conversation thread.',
    to: '/chatbot',
  },
  {
    icon: Users,
    title: 'Owner Forum',
    description: 'Trade troubleshooting notes, claim experiences, and renewal steps with real-time thread replies.',
    to: '/forum',
  },
];

const Ecosystem = () => {
  const [sectionRef, visible] = useReveal();

  return (
    <section id="features" ref={sectionRef} className="bg-paper py-20 lg:py-24 border-b border-line">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className={`lg:col-span-4 lg:sticky lg:top-24 h-fit reveal ${visible ? 'is-visible' : ''}`}>
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Seven tools, one binder.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            Everything needed to own, insure, maintain, and replace a vehicle—organized like a workshop manual instead of scattered spreadsheets.
          </p>
          <Link to="/register" className="btn-primary mt-7">
            Create workspace
          </Link>
        </div>

        <div className="lg:col-span-8 divide-y divide-line border-y border-line">
          {CAPABILITIES.map((item, idx) => {
            const ItemIcon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                style={{ '--delay': `${idx * 45}ms` }}
                className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-6 px-2 transition-colors hover:bg-canvas/70 reveal ${visible ? 'is-visible' : ''}`}
              >
                <div className="flex items-start gap-4 max-w-xl">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas text-racing transition-colors group-hover:bg-racing group-hover:text-white group-hover:border-racing">
                    <ItemIcon size={18} />
                  </span>
                  <div>
                    <h3 className="font-heading text-lg font-bold text-ink">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{item.description}</p>
                  </div>
                </div>
                <ArrowUpRight
                  size={18}
                  className="hidden sm:block shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-racing"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Ecosystem;
