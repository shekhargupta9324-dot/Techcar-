import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import api from '../api';
import {
  Car,
  FileText,
  Bell,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Shield,
  Target,
  Award,
  ChevronRight,
} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { useTheme } from '../context/ThemeContext';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [stats, setStats] = useState({
    cars: 0,
    vehicles: [],
    totalDocs: 0,
    reminders: [],
    docHealth: { valid: 0, expiring: 0, expired: 0 },
    securityScore: 0,
    securityRank: 'Rookie',
    recommendations: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ringReady, setRingReady] = useState(false);

  useEffect(() => {
    if (loading) return;
    const raf = requestAnimationFrame(() => setRingReady(true));
    return () => cancelAnimationFrame(raf);
  }, [loading]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [carsRes, remRes] = await Promise.all([
          api.get('/cars'),
          api.get('/reminders'),
        ]);

        const cars = carsRes.data.data || [];
        const docsResponses = await Promise.all(
          cars.map((car) => api.get(`/documents/${car._id}`))
        );

        let valid = 0;
        let expiring = 0;
        let expired = 0;
        let totalDocs = 0;
        const docTypesPresent = new Set();

        const vehicles = docsResponses.map((res, index) => {
          const docs = res.data.data || [];
          let carValid = 0;
          let carExpiring = 0;
          let carExpired = 0;
          totalDocs += docs.length;
          docs.forEach((doc) => {
            docTypesPresent.add(doc.docType);
            if (doc.status === 'valid') {
              valid++;
              carValid++;
            } else if (doc.status === 'expiring_soon') {
              expiring++;
              carExpiring++;
            } else if (doc.status === 'expired') {
              expired++;
              carExpired++;
            }
          });
          return {
            car: cars[index],
            docCount: docs.length,
            validCount: carValid,
            expiringCount: carExpiring,
            expiredCount: carExpired,
          };
        });

        const reminders = remRes.data.data || [];

        let score = 10;
        const recommendations = [];

        if (user?.phone) score += 5;
        else recommendations.push({ id: 'p1', points: '+5%', text: 'Add a phone number for renewal alerts', action: 'Update profile', link: '/profile' });

        if (user?.address) score += 5;
        else recommendations.push({ id: 'p2', points: '+5%', text: 'Set your city for local service matching', action: 'Update profile', link: '/profile' });

        if (docTypesPresent.has('License')) score += 20;
        else recommendations.push({ id: 'd2', points: '+20%', text: 'Upload your Driving License', action: 'Upload document', link: '/documents' });

        if (cars.length > 0) {
          score += 10;
          if (docTypesPresent.has('RC')) score += 15;
          else recommendations.push({ id: 'd3', points: '+15%', text: 'Upload your Vehicle RC certificate', action: 'Upload document', link: '/documents' });

          if (docTypesPresent.has('Insurance')) score += 20;
          else recommendations.push({ id: 'd4', points: '+20%', text: 'Add an active insurance policy', action: 'Upload document', link: '/documents' });

          if (docTypesPresent.has('PUC')) score += 15;
          else recommendations.push({ id: 'd5', points: '+15%', text: 'Upload your PUC certificate', action: 'Upload document', link: '/documents' });
        } else {
          recommendations.push({ id: 'c1', points: '+10%', text: 'Register your first vehicle to begin tracking', action: 'Add vehicle', link: '/my-cars' });
        }

        score = Math.min(score, 100);
        let rank = 'Rookie';
        if (score >= 100) rank = 'Fleet Master';
        else if (score >= 75) rank = 'Road Ready';
        else if (score >= 40) rank = 'Protected';

        setStats({
          cars: cars.length,
          vehicles,
          totalDocs,
          reminders,
          docHealth: { valid, expiring, expired },
          securityScore: score,
          securityRank: rank,
          recommendations,
        });
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        setError('Could not load dashboard data. Please check your connection and try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [user?.address, user?.phone]);

  const healthData = [
    { name: 'Valid', value: stats.docHealth.valid, color: isDark ? '#4ade80' : '#0f3d2e' },
    { name: 'Expiring soon', value: stats.docHealth.expiring, color: isDark ? '#f5b041' : '#d98a16' },
    { name: 'Expired', value: stats.docHealth.expired, color: isDark ? '#f87171' : '#b91c1c' },
  ].filter((item) => item.value > 0);

  if (loading) {
    return (
      <div className="page-container space-y-6">
        <div className="h-14 w-64 rounded-xl bg-paper-muted animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-paper border border-line animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-3 h-80 rounded-xl bg-paper border border-line animate-pulse" />
          <div className="lg:col-span-4 h-80 rounded-xl bg-paper border border-line animate-pulse" />
          <div className="lg:col-span-5 h-80 rounded-xl bg-paper border border-line animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container space-y-7">
      <div className="page-header mb-0">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-ink">Overview</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Welcome back, <span className="font-semibold text-ink">{user?.name || 'Driver'}</span>. Here is your garage status.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/my-cars" className="btn-secondary">
            <Car size={16} /> Add vehicle
          </Link>
          <Link to="/documents" className="btn-primary">
            <FileText size={16} /> Upload document
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sheet card-interactive p-5 flex items-start justify-between animate-rise" style={{ '--delay': '0ms' }}>
          <div>
            <p className="text-xs font-medium text-ink-muted">Active vehicles</p>
            <p className="mt-1.5 font-heading text-3xl font-extrabold text-ink tabular-nums">{stats.cars}</p>
            <p className="mt-1 text-xs text-ink-secondary">Registered in your garage</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-racing-soft text-racing">
            <Car size={18} />
          </div>
        </div>

        <div className="sheet card-interactive p-5 flex items-start justify-between animate-rise" style={{ '--delay': '60ms' }}>
          <div>
            <p className="text-xs font-medium text-ink-muted">Stored documents</p>
            <p className="mt-1.5 font-heading text-3xl font-extrabold text-ink tabular-nums">{stats.totalDocs}</p>
            <p className="mt-1 text-xs text-ink-secondary">RC, insurance, PUC &amp; records</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-paper-muted text-ink">
            <FileText size={18} />
          </div>
        </div>

        <div className={`sheet card-interactive p-5 flex items-start justify-between animate-rise ${stats.reminders.length > 0 ? 'border-amber-signal/35 bg-amber-soft/35' : ''}`} style={{ '--delay': '120ms' }}>
          <div>
            <p className="text-xs font-medium text-ink-muted">Active reminders</p>
            <p className="mt-1.5 font-heading text-3xl font-extrabold text-ink tabular-nums">{stats.reminders.length}</p>
            <p className="mt-1 text-xs text-ink-secondary">
              {stats.reminders.length > 0 ? 'Renewals needing attention' : 'All deadlines current'}
            </p>
          </div>
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg ${
              stats.reminders.length > 0 ? 'bg-amber-soft text-amber-signal' : 'bg-ok-soft text-ok'
            }`}
          >
            <Bell size={18} />
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Readiness Score */}
        <div className="sheet p-6 lg:col-span-3 flex flex-col">
          <h2 className="font-heading text-base font-bold text-ink flex items-center gap-2 mb-5">
            <Shield size={17} className="text-racing" /> Readiness score
          </h2>

          <div className="flex flex-col items-center justify-center my-2">
            <div className="relative flex items-center justify-center">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 128 128">
                <circle cx="64" cy="64" r="52" fill="none" stroke={isDark ? '#2b3c35' : '#e3e8e6'} strokeWidth="10" />
                <circle
                  cx="64"
                  cy="64"
                  r="52"
                  fill="none"
                  stroke={
                    stats.securityScore >= 100
                      ? isDark ? '#4ade80' : '#15803d'
                      : stats.securityScore >= 60
                      ? isDark ? '#72d6ab' : '#0f3d2e'
                      : isDark ? '#f5b041' : '#b96f00'
                  }
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - (ringReady ? stats.securityScore || 0 : 0) / 100)}
                  style={{ transition: 'stroke-dashoffset 800ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-heading text-2xl font-extrabold text-ink tabular-nums">
                  {stats.securityScore}%
                </span>
                <span className="text-[11px] text-ink-muted">Complete</span>
              </div>
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-racing-soft px-3 py-1 text-xs font-semibold text-racing">
              {stats.securityRank === 'Fleet Master' ? <Award size={13} /> : <Shield size={13} />}
              {stats.securityRank}
            </div>
          </div>

          <div className="mt-auto pt-5">
            {stats.recommendations.length > 0 ? (
              <div className="rounded-lg border border-line bg-canvas p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-ink-muted font-medium">
                    <Target size={13} className="text-amber-signal" /> Next step
                  </span>
                  <span className="rounded bg-racing text-white px-1.5 py-0.5 font-semibold tabular-nums">
                    {stats.recommendations[0].points}
                  </span>
                </div>
                <p className="text-sm font-medium text-ink leading-snug">{stats.recommendations[0].text}</p>
                <Link to={stats.recommendations[0].link} className="btn-secondary w-full py-2 text-xs">
                  {stats.recommendations[0].action} <ChevronRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="rounded-lg bg-ok-soft p-4 text-center text-sm font-medium text-ok">
                All core records and profile fields are complete.
              </div>
            )}
          </div>
        </div>

        {/* Document Health */}
        <div className="sheet p-6 lg:col-span-4 flex flex-col min-w-0">
          <h2 className="font-heading text-base font-bold text-ink flex items-center gap-2 mb-4">
            <Activity size={17} className="text-racing" /> Document health
          </h2>

          <div className="flex-1 flex items-center justify-center w-full min-h-[260px]">
            {healthData.length > 0 ? (
              <PieChart width={260} height={260}>
                <Pie
                  data={healthData}
                  cx={130}
                  cy={115}
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                  cornerRadius={5}
                  isAnimationActive={false}
                >
                  {healthData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#161f1c' : '#ffffff',
                    borderColor: isDark ? '#2b3c35' : '#d7dfdc',
                    borderRadius: '8px',
                    color: isDark ? '#edf2ef' : '#141918',
                    fontSize: '13px',
                  }}
                  itemStyle={{ color: isDark ? '#edf2ef' : '#141918' }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={32}
                  iconType="circle"
                  formatter={(value) => <span className="text-ink-secondary text-xs font-medium ml-1">{value}</span>}
                />
              </PieChart>
            ) : (
              <div className="text-center py-8">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-paper-muted text-ink-muted">
                  <ShieldAlert size={22} />
                </div>
                <p className="text-sm text-ink-secondary mb-3">No document records yet.</p>
                <Link to="/documents" className="text-sm font-semibold text-racing hover:underline underline-offset-4">
                  Upload your first document
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Reminders */}
        <div className="sheet lg:col-span-5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-line bg-paper-muted/50 px-6 py-4">
            <h2 className="font-heading text-base font-bold text-ink flex items-center gap-2">
              <AlertTriangle size={17} className="text-amber-signal" /> Upcoming reminders
            </h2>
            <span className="rounded-full bg-paper border border-line px-2.5 py-0.5 text-xs font-semibold text-ink-secondary tabular-nums">
              {stats.reminders.length} active
            </span>
          </div>

          <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[340px]">
            {stats.reminders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-ok-soft text-ok">
                  <CheckCircle2 size={24} />
                </div>
                <p className="font-heading text-base font-bold text-ink">All clear</p>
                <p className="mt-1 text-sm text-ink-secondary max-w-xs">
                  No pending renewal alerts or overdue certificates.
                </p>
              </div>
            ) : (
              stats.reminders.map((rem) => {
                const dueDate = new Date(rem.dueDate);
                const isOverdue = dueDate < new Date();
                return (
                  <div
                    key={rem._id}
                    className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isOverdue ? 'border-danger/25 bg-danger-soft/45' : 'border-line bg-canvas/70'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          isOverdue ? 'bg-danger-soft text-danger' : 'bg-amber-soft text-amber-signal'
                        }`}
                      >
                        <Bell size={16} />
                      </div>
                      <div>
                        <h3 className="font-heading text-sm font-bold text-ink">{rem.title}</h3>
                        <p className="mt-0.5 text-xs text-ink-secondary leading-relaxed">{rem.description}</p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pl-12 sm:pl-0 shrink-0">
                      <span
                        className={`text-xs font-semibold tabular-nums ${
                          isOverdue ? 'text-danger' : 'text-amber-signal'
                        }`}
                      >
                        {isOverdue ? 'Overdue · ' : ''}
                        {dueDate.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <Link to="/documents" className="btn-secondary py-1 px-2.5 text-xs">
                        Review
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Vehicle compliance summary */}
      {stats.vehicles.length > 0 && (
        <div className="sheet overflow-hidden">
          <div className="flex items-center justify-between border-b border-line bg-paper-muted/50 px-6 py-4">
            <h2 className="font-heading text-base font-bold text-ink flex items-center gap-2">
              <Car size={17} className="text-racing" /> Your vehicles
            </h2>
            <Link to="/my-cars" className="text-xs font-semibold text-racing hover:underline underline-offset-4">
              Manage garage
            </Link>
          </div>
          <div className="divide-y divide-line">
            {stats.vehicles.map(({ car, docCount, expiringCount, expiredCount }) => {
              const badge =
                docCount === 0
                  ? { label: 'No docs', cls: 'bg-paper-muted text-ink-secondary' }
                  : expiredCount > 0
                  ? { label: `${expiredCount} expired`, cls: 'bg-danger-soft text-danger' }
                  : expiringCount > 0
                  ? { label: `${expiringCount} expiring`, cls: 'bg-amber-soft text-amber-signal' }
                  : { label: 'All valid', cls: 'bg-ok-soft text-ok' };
              return (
                <div
                  key={car._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 hover:bg-canvas/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-racing-soft text-racing">
                      <Car size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-heading text-sm font-bold text-ink truncate">
                        {car.brand || car.make} {car.model}
                        {car.year ? <span className="ml-1.5 font-normal text-ink-muted tabular-nums">{car.year}</span> : null}
                      </p>
                      <p className="text-xs text-ink-secondary flex flex-wrap items-center gap-2 mt-0.5">
                        {car.registrationNumber && <span className="font-mono">{car.registrationNumber}</span>}
                        <span className="text-ink-muted tabular-nums">
                          {docCount} doc{docCount !== 1 ? 's' : ''}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 pl-[52px] sm:pl-0 shrink-0">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <Link to="/documents" className="btn-secondary py-1 px-2.5 text-xs">
                      View docs
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
