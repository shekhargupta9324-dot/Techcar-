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
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);

  const [stats, setStats] = useState({
    cars: 0,
    totalDocs: 0,
    reminders: [],
    docHealth: { valid: 0, expiring: 0, expired: 0 },
    securityScore: 0,
    securityRank: 'Rookie',
    recommendations: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

        docsResponses.forEach((res) => {
          const docs = res.data.data || [];
          totalDocs += docs.length;
          docs.forEach((doc) => {
            docTypesPresent.add(doc.docType);
            if (doc.status === 'valid') valid++;
            else if (doc.status === 'expiring_soon') expiring++;
            else if (doc.status === 'expired') expired++;
          });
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
        else if (score >= 75) rank = 'Safe Driver';
        else if (score >= 40) rank = 'Protected';

        setStats({
          cars: cars.length,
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
    { name: 'Valid', value: stats.docHealth.valid, color: '#60b6f5' },
    { name: 'Expiring soon', value: stats.docHealth.expiring, color: '#f59e0b' },
    { name: 'Expired', value: stats.docHealth.expired, color: '#f87171' },
  ].filter((item) => item.value > 0);

  if (loading) {
    return (
      <div className="page-container space-y-6">
        <div className="h-16 w-72 rounded-xl bg-surface-container animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-surface-container animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          <div className="h-80 rounded-xl bg-surface-container animate-pulse" />
          <div className="h-80 rounded-xl bg-surface-container animate-pulse" />
          <div className="lg:col-span-2 h-80 rounded-xl bg-surface-container animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-container space-y-8">
      <div className="page-header mb-0">
        <div>
          <h1 className="text-3xl font-heading font-bold text-ink">Dashboard</h1>
          <p className="mt-1 text-sm text-secondary">
            Welcome back, <span className="text-ink font-medium">{user?.name || 'Driver'}</span>. Here is your current vehicle status.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/my-cars" className="btn-secondary">
            <Car size={16} />
            Add vehicle
          </Link>
          <Link to="/documents" className="btn-primary">
            <FileText size={16} />
            Upload document
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="glass-card p-6 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-muted">Active vehicles</p>
            <p className="mt-2 font-heading text-3xl font-bold text-ink tabular-nums">{stats.cars}</p>
            <p className="mt-1 text-xs text-secondary">Registered in your garage</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
            <Car size={18} />
          </div>
        </div>

        <div className="glass-card p-6 flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-muted">Stored documents</p>
            <p className="mt-2 font-heading text-3xl font-bold text-ink tabular-nums">{stats.totalDocs}</p>
            <p className="mt-1 text-xs text-secondary">RC, insurance, PUC &amp; records</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-outline-variant/25 bg-surface-container-high text-ink">
            <FileText size={18} />
          </div>
        </div>

        <div className={`glass-card p-6 flex items-start justify-between ${stats.reminders.length > 0 ? 'border-amber-400/30' : ''}`}>
          <div>
            <p className="text-xs font-medium text-muted">Active reminders</p>
            <p className="mt-2 font-heading text-3xl font-bold text-ink tabular-nums">{stats.reminders.length}</p>
            <p className="mt-1 text-xs text-secondary">
              {stats.reminders.length > 0 ? 'Renewals needing attention' : 'All deadlines up to date'}
            </p>
          </div>
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg border ${
              stats.reminders.length > 0
                ? 'border-amber-400/30 bg-amber-500/10 text-amber-400'
                : 'border-emerald-400/25 bg-emerald-500/10 text-emerald-400'
            }`}
          >
            <Bell size={18} />
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Readiness Score */}
        <div className="glass-card p-6 lg:col-span-3 flex flex-col">
          <h2 className="font-heading text-base font-semibold text-ink flex items-center gap-2 mb-5">
            <Shield size={17} className="text-primary" />
            Readiness score
          </h2>

          <div className="flex flex-col items-center justify-center my-2">
            <div className="relative flex items-center justify-center">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r="52"
                  fill="none"
                  stroke="#25324d"
                  strokeWidth="10"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="52"
                  fill="none"
                  stroke={stats.securityScore >= 100 ? '#34d399' : stats.securityScore >= 60 ? '#60b6f5' : '#f59e0b'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - (stats.securityScore || 0) / 100)}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-heading text-2xl font-bold text-ink tabular-nums">
                  {stats.securityScore}%
                </span>
                <span className="text-[11px] text-muted">Complete</span>
              </div>
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-outline-variant/25 bg-surface-container-low px-3 py-1 text-xs font-medium text-ink">
              {stats.securityRank === 'Fleet Master' ? (
                <Award size={13} className="text-emerald-400" />
              ) : (
                <Shield size={13} className="text-primary" />
              )}
              {stats.securityRank}
            </div>
          </div>

          <div className="mt-auto pt-5">
            {stats.recommendations.length > 0 ? (
              <div className="rounded-lg bg-surface-container-low p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-muted font-medium">
                    <Target size={13} className="text-amber-400" />
                    Next step
                  </span>
                  <span className="rounded bg-primary/15 px-1.5 py-0.5 font-semibold text-primary tabular-nums">
                    {stats.recommendations[0].points}
                  </span>
                </div>
                <p className="text-sm text-ink leading-snug">{stats.recommendations[0].text}</p>
                <Link to={stats.recommendations[0].link} className="btn-secondary w-full py-2 text-xs">
                  {stats.recommendations[0].action}
                  <ChevronRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="rounded-lg bg-emerald-500/10 p-4 text-center text-sm text-emerald-200">
                All core documents and profile fields are complete.
              </div>
            )}
          </div>
        </div>

        {/* Document Health */}
        <div className="glass-card p-6 lg:col-span-4 flex flex-col">
          <h2 className="font-heading text-base font-semibold text-ink flex items-center gap-2 mb-4">
            <Activity size={17} className="text-primary" />
            Document health
          </h2>

          <div className="flex-1 flex items-center justify-center min-h-[260px]">
            {healthData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={healthData}
                    cx="50%"
                    cy="50%"
                    innerRadius={64}
                    outerRadius={90}
                    paddingAngle={4}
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
                      backgroundColor: '#101724',
                      borderColor: 'rgba(148,179,219,0.2)',
                      borderRadius: '8px',
                      color: '#f1f5f9',
                      fontSize: '13px',
                    }}
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={32}
                    iconType="circle"
                    formatter={(value) => <span className="text-secondary text-xs ml-1">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-8">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-high text-muted">
                  <ShieldAlert size={22} />
                </div>
                <p className="text-sm text-secondary mb-3">No document records yet.</p>
                <Link to="/documents" className="text-sm font-medium text-primary hover:underline underline-offset-4">
                  Upload your first document
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Reminders */}
        <div className="glass-card lg:col-span-5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-outline-variant/15 px-6 py-4">
            <h2 className="font-heading text-base font-semibold text-ink flex items-center gap-2">
              <AlertTriangle size={17} className="text-amber-400" />
              Upcoming reminders
            </h2>
            <span className="rounded-full border border-outline-variant/20 bg-surface-container-low px-2.5 py-0.5 text-xs font-medium text-secondary tabular-nums">
              {stats.reminders.length} active
            </span>
          </div>

          <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[340px]">
            {stats.reminders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                  <CheckCircle2 size={24} />
                </div>
                <p className="font-heading text-base font-semibold text-ink">All clear</p>
                <p className="mt-1 text-sm text-secondary max-w-xs">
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
                      isOverdue
                        ? 'border-red-400/25 bg-red-500/5'
                        : 'border-outline-variant/15 bg-surface-container-low'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          isOverdue ? 'bg-red-500/15 text-red-300' : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        <Bell size={16} />
                      </div>
                      <div>
                        <h3 className="font-heading text-sm font-semibold text-ink">{rem.title}</h3>
                        <p className="mt-0.5 text-xs text-secondary leading-relaxed">{rem.description}</p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pl-12 sm:pl-0 shrink-0">
                      <span
                        className={`text-xs font-medium tabular-nums ${
                          isOverdue ? 'text-red-300' : 'text-amber-300'
                        }`}
                      >
                        {isOverdue ? 'Overdue · ' : ''}
                        {dueDate.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <Link
                        to="/documents"
                        className="rounded-md border border-outline-variant/25 bg-surface-container px-2.5 py-1 text-xs font-medium text-primary hover:border-primary/40 hover:bg-primary/10 transition-colors"
                      >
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
    </div>
  );
};

export default Dashboard;
