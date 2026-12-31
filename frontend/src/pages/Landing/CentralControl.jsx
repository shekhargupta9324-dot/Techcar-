import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Shield, FileCheck2, BellRing } from 'lucide-react';

const CentralControl = () => {
  return (
    <section className="bg-surface py-20 lg:py-24 border-b border-outline-variant/10">
      <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-2 items-center gap-12 lg:gap-16 px-5 sm:px-6 lg:px-8">
        <div className="order-2 lg:order-1">
          <div className="rounded-2xl border border-outline-variant/20 bg-surface-container p-6 sm:p-7 shadow-panel">
            <div className="flex items-start justify-between gap-4 border-b border-outline-variant/15 pb-4 mb-5">
              <div>
                <p className="font-heading text-base font-semibold text-ink">Sample Garage Snapshot</p>
                <p className="text-xs text-muted mt-1 font-mono tracking-wide">MH01AB4821 · 2024</p>
              </div>
              <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                Active
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-5">
              <div className="rounded-xl border border-outline-variant/15 bg-surface-container-low p-4">
                <p className="text-xs font-medium text-muted">Insurance validity</p>
                <p className="mt-2 font-heading text-2xl font-bold text-ink tabular-nums">80%</p>
                <div className="mt-3 h-1.5 w-full rounded-full bg-surface-container-highest overflow-hidden">
                  <div className="h-full w-4/5 rounded-full bg-primary" />
                </div>
                <p className="mt-2 text-xs text-secondary">Valid through Oct 2027</p>
              </div>

              <div className="rounded-xl border border-outline-variant/15 bg-surface-container-low p-4">
                <p className="text-xs font-medium text-muted">PUC renewal</p>
                <p className="mt-2 font-heading text-2xl font-bold text-amber-400 tabular-nums">18 days</p>
                <div className="mt-3 h-1.5 w-full rounded-full bg-surface-container-highest overflow-hidden">
                  <div className="h-full w-1/3 rounded-full bg-amber-500" />
                </div>
                <p className="mt-2 text-xs text-secondary">Reminder scheduled</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-lg border border-outline-variant/10 bg-surface-container-low px-4 py-3 text-sm">
                <span className="flex items-center gap-2.5 text-ink">
                  <FileCheck2 size={16} className="text-primary" />
                  Registration Certificate
                </span>
                <span className="text-xs font-medium text-emerald-300">Verified</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-outline-variant/10 bg-surface-container-low px-4 py-3 text-sm">
                <span className="flex items-center gap-2.5 text-ink">
                  <BellRing size={16} className="text-amber-400" />
                  Annual service reminder
                </span>
                <span className="text-xs font-medium text-secondary tabular-nums">1,200 km left</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-outline-variant/10 bg-surface-container-low px-4 py-3 text-sm">
                <span className="flex items-center gap-2.5 text-ink">
                  <Shield size={16} className="text-primary" />
                  Stored documents
                </span>
                <span className="text-xs font-medium text-secondary tabular-nums">4 files</span>
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold leading-tight tracking-tight text-ink">
            One dashboard for compliance and upkeep.
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-secondary">
            See document health, profile completion, and overdue alerts immediately after signing in—without hopping across spreadsheets or folders.
          </p>

          <ul className="mt-7 space-y-4">
            <li className="flex items-start gap-3">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-ink">Document health breakdown</p>
                <p className="text-sm text-secondary mt-0.5">
                  Spot valid, expiring soon, and expired records across every car in your garage.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-ink">Weighted readiness score</p>
                <p className="text-sm text-secondary mt-0.5">
                  Guided next steps show which missing document or profile detail to complete next.
                </p>
              </div>
            </li>
          </ul>

          <div className="mt-8">
            <Link to="/dashboard" className="btn-primary px-6 py-3">
              Open dashboard
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CentralControl;
