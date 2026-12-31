import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-racing-deep text-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/15">
          <div className="sm:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 15.5V12l2.2-5.2A2 2 0 0 1 8.05 5.5h7.9a2 2 0 0 1 1.85 1.3L20 12v3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M3 15.5h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="7.5" cy="17.5" r="2" fill="currentColor" />
                  <circle cx="16.5" cy="17.5" r="2" fill="currentColor" />
                </svg>
              </span>
              <span className="font-heading text-lg font-bold tracking-tight text-white">Techcar</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
              Daylight garage workspace for vehicle documents, expiry alerts, service costs, and car recommendations.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-white mb-3">Sections</h3>
            <ul className="space-y-2 text-sm text-white/65">
              <li><a href="/#features" className="hover:text-white transition-colors">Capabilities</a></li>
              <li><a href="/#workflow" className="hover:text-white transition-colors">How it works</a></li>
              <li><a href="/#advisor" className="hover:text-white transition-colors">Car matcher</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-white mb-3">Workspace</h3>
            <ul className="space-y-2 text-sm text-white/65">
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Overview</Link></li>
              <li><Link to="/documents" className="hover:text-white transition-colors">Document Vault</Link></li>
              <li><Link to="/payments" className="hover:text-white transition-colors">Expense Ledger</Link></li>
              <li><Link to="/forum" className="hover:text-white transition-colors">Owner Forum</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Techcar. All rights reserved.</p>
          <p>Vehicle Ownership Workspace</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
