import { Link } from 'react-router-dom';
import { ChevronRight, ShieldCheck, FileText, Bell } from 'lucide-react';
import carImage from '../../assets/car.png';

const Hero = () => {
  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center bg-surface-lowest border-b border-outline-variant/10 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_65%_45%,rgba(96,182,245,0.10),transparent_70%)]"
      />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12 px-5 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="lg:col-span-5">
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.08] tracking-[-0.03em] text-ink">
            Every car document, expense, and renewal in one place.
          </h1>
          <p className="mt-5 max-w-lg text-base sm:text-lg leading-relaxed text-secondary">
            Track your vehicles, scan RC, insurance, and PUC certificates with OCR, get expiry reminders, find nearby RTOs, and compare car matches with IntelliCar.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <Link to="/register" className="btn-primary px-6 py-3">
              Create free account
              <ChevronRight size={16} />
            </Link>
            <Link to="/login" className="btn-secondary px-6 py-3">
              Sign in
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <FileText size={14} className="text-primary" />
              OCR document scanning
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Bell size={14} className="text-primary" />
              Automated expiry alerts
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-primary" />
              Free for personal fleets
            </span>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-outline-variant/20 bg-surface-container shadow-panel">
            <img
              src={carImage}
              alt="Coupe parked under cool overhead lights inside a dark garage"
              className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface-lowest/50 via-transparent to-transparent"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
