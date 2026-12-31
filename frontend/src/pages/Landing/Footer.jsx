import { Link } from 'react-router-dom';
import { Car } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-surface-lowest border-t border-outline-variant/15">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-outline-variant/15">
          <div className="sm:col-span-2 lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10 text-primary">
                <Car size={16} />
              </div>
              <span className="font-heading text-lg font-bold tracking-tight text-ink">
                Intelli<span className="text-primary">Car</span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-secondary">
              Vehicle document vault, renewal reminders, expense tracking, and AI recommendations built for everyday drivers.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-ink mb-3">Platform</h3>
            <ul className="space-y-2.5 text-sm text-secondary">
              <li><a href="/#features" className="hover:text-ink transition-colors">Features</a></li>
              <li><a href="/#workflow" className="hover:text-ink transition-colors">How it works</a></li>
              <li><a href="/#advisor" className="hover:text-ink transition-colors">AI Advisor</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-ink mb-3">Workspace</h3>
            <ul className="space-y-2.5 text-sm text-secondary">
              <li><Link to="/dashboard" className="hover:text-ink transition-colors">Dashboard</Link></li>
              <li><Link to="/recommend" className="hover:text-ink transition-colors">AI Match</Link></li>
              <li><Link to="/documents" className="hover:text-ink transition-colors">Document Vault</Link></li>
              <li><Link to="/forum" className="hover:text-ink transition-colors">Community Forum</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted">
          <p>© {new Date().getFullYear()} IntelliCar. All rights reserved.</p>
          <p>React · Node.js · FastAPI</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
