import { Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, XCircle, ArrowRight } from 'lucide-react';
import { useReveal } from '../../hooks/useReveal';

const SAMPLE_ROWS = [
  { doc: 'Registration Certificate (RC)', vehicle: 'Hyundai Creta · MH01AB4821', date: 'Dec 31, 2027', status: 'Valid', tone: 'ok' },
  { doc: 'Comprehensive Insurance', vehicle: 'Hyundai Creta · MH01AB4821', date: 'Jan 18, 2027', status: 'Due in 18d', tone: 'warn' },
  { doc: 'PUC Certificate', vehicle: 'Hyundai Creta · MH01AB4821', date: 'Dec 26, 2026', status: 'Expired', tone: 'err' },
  { doc: 'EV Registration Certificate', vehicle: 'Tata Nexon EV · MH02CD9012', date: 'Feb 24, 2028', status: 'Valid', tone: 'ok' },
];

const CentralControl = () => {
  const [sectionRef, visible] = useReveal();

  return (
    <section ref={sectionRef} className="bg-canvas py-20 lg:py-24 border-b border-line">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className={`lg:col-span-5 reveal ${visible ? 'is-visible' : ''}`}>
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
            Built to be scanned in seconds.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            High-contrast daylight tables surface what needs action right now—expired certificates, upcoming policy renewals, and verified records across every car.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-ink-secondary">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={17} className="mt-0.5 text-ok shrink-0" />
              Status badges pair color with plain text labels.
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 size={17} className="mt-0.5 text-ok shrink-0" />
              Weighted readiness score lists your next missing record.
            </li>
          </ul>
          <Link to="/dashboard" className="btn-primary mt-8">
            Open live dashboard
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className={`lg:col-span-7 reveal ${visible ? 'is-visible' : ''}`} style={{ '--delay': '120ms' }}>
          <div className="sheet overflow-hidden">
            <div className="flex items-center justify-between border-b border-line bg-paper-muted/60 px-5 py-3.5">
              <div>
                <p className="font-heading text-sm font-bold text-ink">Sample Compliance Ledger</p>
                <p className="text-xs text-ink-muted">Two registered vehicles</p>
              </div>
              <span className="rounded-md bg-racing px-2.5 py-1 font-heading text-xs font-bold text-white tabular-nums">
                80% ready
              </span>
            </div>

            <div className="divide-y divide-line">
              {SAMPLE_ROWS.map((row) => (
                <div
                  key={row.doc}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">{row.doc}</p>
                    <p className="text-xs text-ink-muted font-mono mt-0.5">{row.vehicle}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-ink-secondary tabular-nums">{row.date}</span>
                    {row.tone === 'ok' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-semibold text-ok">
                        <CheckCircle2 size={12} /> {row.status}
                      </span>
                    )}
                    {row.tone === 'warn' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2.5 py-0.5 text-xs font-semibold text-amber-signal">
                        <AlertTriangle size={12} /> {row.status}
                      </span>
                    )}
                    {row.tone === 'err' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger">
                        <XCircle size={12} /> {row.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CentralControl;
