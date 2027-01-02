import { Link } from 'react-router-dom';
import BrandMark from '../../components/BrandMark';

const Footer = () => {
  return (
    <footer className="bg-racing-deep text-white">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/15">
          <div className="sm:col-span-2">
            <Link to="/">
              <BrandMark light />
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
