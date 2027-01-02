import { useState, useEffect, useMemo } from 'react';
import api from '../api';
import {
  IndianRupee,
  Plus,
  Trash2,
  Download,
  TrendingUp,
  CreditCard,
  ShieldCheck,
  Receipt,
  AlertTriangle,
  X,
  Calendar,
  Car,
  Search,
  Loader2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';
import { useTheme } from '../context/ThemeContext';

const TYPE_META = {
  Service: { icon: Receipt, color: '#0f3d2e' },
  Challan: { icon: AlertTriangle, color: '#b96f00' },
  Insurance: { icon: ShieldCheck, color: '#15803d' },
  RoadTax: { icon: CreditCard, color: '#2b6cb0' },
  Other: { icon: IndianRupee, color: '#60706b' },
};

const STATUS_STYLE = {
  completed: 'bg-ok-soft text-ok',
  pending: 'bg-amber-soft text-amber-signal',
  failed: 'bg-danger-soft text-danger',
};

const TYPES = ['Service', 'Challan', 'Insurance', 'RoadTax', 'Other'];

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const escapeCsvCell = (value) => {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
};

const PaymentTracker = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    carId: '',
    amount: '',
    paymentType: 'Service',
    status: 'completed',
    note: '',
    date: null,
  });
  const [formLoading, setFormLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const fetchData = async () => {
    try {
      const [paymentsRes, statsRes, carsRes] = await Promise.all([
        api.get('/payments'),
        api.get('/payments/stats'),
        api.get('/cars'),
      ]);
      setPayments(paymentsRes.data.data || []);
      setStats(statsRes.data.data || null);
      setCars(carsRes.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load payment records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!showForm) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowForm(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showForm]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.paymentType) return;
    setFormLoading(true);
    try {
      await api.post('/payments', formData);
      setFormData({ carId: '', amount: '', paymentType: 'Service', status: 'completed', note: '', date: null });
      setShowForm(false);
      await fetchData();
      toast.success('Payment added.');
    } catch (err) {
      console.error(err);
      toast.error('Failed to add payment.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/payments/${id}`);
      setDeleteId(null);
      await fetchData();
      toast.success('Payment deleted.');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete payment.');
    }
  };

  const filteredPayments = useMemo(() => {
    let list = payments;
    if (filterType) list = list.filter((p) => p.paymentType === filterType);
    if (statusFilter) list = list.filter((p) => p.status === statusFilter);
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (p) =>
          p.paymentType.toLowerCase().includes(q) ||
          (p.note && p.note.toLowerCase().includes(q)) ||
          (p.transactionId && p.transactionId.toLowerCase().includes(q)) ||
          (p.car && `${p.car.brand || p.car.make || ''} ${p.car.model || ''}`.toLowerCase().includes(q))
      );
    }
    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'highest') return Number(b.amount || 0) - Number(a.amount || 0);
      if (sortBy === 'lowest') return Number(a.amount || 0) - Number(b.amount || 0);
      return new Date(b.date) - new Date(a.date);
    });
    return sorted;
  }, [payments, filterType, statusFilter, searchTerm, sortBy]);

  const hasActiveFilters = Boolean(filterType || statusFilter || searchTerm);

  const handleExportCsv = () => {
    if (filteredPayments.length === 0) {
      toast.info('No payment records to export.');
      return;
    }
    const headers = ['Date', 'Type', 'Vehicle', 'Registration', 'Amount (INR)', 'Status', 'Transaction ID', 'Note'];
    const rows = filteredPayments.map((p) => {
      const carLabel = p.car ? `${p.car.brand || p.car.make || ''} ${p.car.model || ''}`.trim() : '';
      const dateStr = p.date ? new Date(p.date).toISOString().split('T')[0] : '';
      return [
        dateStr,
        p.paymentType || '',
        carLabel,
        p.car?.registrationNumber || '',
        Number(p.amount || 0),
        p.status || '',
        p.transactionId || '',
        p.note || '',
      ]
        .map(escapeCsvCell)
        .join(',');
    });
    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `techcar-expenses-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredPayments.length} payment${filteredPayments.length !== 1 ? 's' : ''} to CSV.`);
  };

  const pieData = useMemo(() => {
    if (!stats) return [];
    const palette = {
      Service: isDark ? '#72d6ab' : '#0f3d2e',
      Challan: isDark ? '#f5b041' : '#b96f00',
      Insurance: isDark ? '#4ade80' : '#15803d',
      RoadTax: isDark ? '#60a5fa' : '#2b6cb0',
      Other: isDark ? '#94a3b8' : '#60706b',
    };
    return TYPES.filter((t) => stats.byType[t] > 0).map((t) => ({
      name: t,
      value: stats.byType[t],
      color: palette[t] || TYPE_META[t].color,
    }));
  }, [stats, isDark]);

  const barData = useMemo(() => {
    if (!stats) return [];
    const palette = {
      Service: isDark ? '#72d6ab' : '#0f3d2e',
      Challan: isDark ? '#f5b041' : '#b96f00',
      Insurance: isDark ? '#4ade80' : '#15803d',
      RoadTax: isDark ? '#60a5fa' : '#2b6cb0',
      Other: isDark ? '#94a3b8' : '#60706b',
    };
    return TYPES.map((t) => ({
      name: t,
      amount: stats.byType[t] || 0,
      fill: palette[t] || TYPE_META[t].color,
    }));
  }, [stats, isDark]);

  if (loading) {
    return (
      <div className="page-container space-y-6">
        <div className="h-14 w-64 rounded-xl bg-paper-muted animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-paper border border-line animate-pulse" />
          ))}
        </div>
        <div className="h-72 rounded-xl bg-paper border border-line animate-pulse" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-heading font-extrabold text-ink">Expense Ledger</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Log service bills, insurance renewals, challans, and road tax across your fleet.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredPayments.length === 0}
            className="btn-secondary disabled:opacity-50"
          >
            <Download size={16} /> Export CSV
          </button>
          <button type="button" onClick={() => setShowForm(true)} className="btn-primary">
            <Plus size={16} /> Add payment
          </button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          {[
            { label: 'Total spent', value: formatCurrency(stats.totalSpent), icon: TrendingUp },
            { label: 'This month', value: formatCurrency(stats.monthlySpent), icon: Calendar },
            { label: 'Transactions', value: stats.count, icon: CreditCard },
            {
              label: 'Avg / transaction',
              value: formatCurrency(stats.count > 0 ? Math.round(stats.totalSpent / stats.count) : 0),
              icon: IndianRupee,
            },
          ].map((item) => {
            const StatIcon = item.icon;
            return (
              <div key={item.label} className="sheet p-5 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-ink-muted">{item.label}</p>
                  <p className="mt-1.5 font-heading text-2xl font-extrabold text-ink tabular-nums">{item.value}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-racing-soft text-racing">
                  <StatIcon size={17} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {stats && stats.count > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-7">
          <div className="sheet p-6 min-w-0">
            <h2 className="font-heading text-base font-bold text-ink mb-4 flex items-center gap-2">
              <TrendingUp size={16} className="text-racing" /> Spending by category
            </h2>
            <div className="w-full min-w-0 h-[220px]">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} barSize={32} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: isDark ? '#b3c2bc' : '#45524e', fontSize: 12 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#8a9c95' : '#60706b', fontSize: 11 }}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: isDark ? '#161f1c' : '#ffffff',
                      border: isDark ? '1px solid #2b3c35' : '1px solid #d7dfdc',
                      borderRadius: 8,
                      fontSize: 13,
                      color: isDark ? '#edf2ef' : '#141918',
                    }}
                    formatter={(value) => [formatCurrency(value), 'Amount']}
                    cursor={{ fill: isDark ? 'rgba(114,214,171,0.08)' : 'rgba(15,61,46,0.06)' }}
                  />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                    {barData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="sheet p-6 min-w-0">
            <h2 className="font-heading text-base font-bold text-ink mb-4 flex items-center gap-2">
              <CreditCard size={16} className="text-racing" /> Distribution
            </h2>
            <div className="flex flex-col sm:flex-row items-center gap-6 min-h-[220px]">
              <div className="w-full sm:w-1/2 min-w-0 h-[200px]">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={52} outerRadius={80} paddingAngle={3} dataKey="value" stroke="none" isAnimationActive={false}>
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: isDark ? '#161f1c' : '#ffffff',
                        border: isDark ? '1px solid #2b3c35' : '1px solid #d7dfdc',
                        borderRadius: 8,
                        fontSize: 13,
                        color: isDark ? '#edf2ef' : '#141918',
                      }}
                      formatter={(value) => [formatCurrency(value), 'Amount']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 w-full space-y-2.5">
                {pieData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2.5 text-sm">
                    <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ backgroundColor: d.color }} />
                    <span className="text-ink-secondary flex-1">{d.name}</span>
                    <span className="font-heading font-bold text-ink tabular-nums">{formatCurrency(d.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search + filter + sort */}
      <div className="space-y-3 mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              aria-label="Search payments"
              placeholder="Search note, vehicle, or TXN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:ml-auto">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-auto py-2 text-xs font-medium"
            >
              <option value="">All statuses</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>

            <select
              aria-label="Sort payments"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field w-auto py-2 text-xs font-medium"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest">Highest amount</option>
              <option value="lowest">Lowest amount</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            aria-pressed={!filterType}
            onClick={() => setFilterType('')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              !filterType
                ? 'border-racing bg-racing text-white'
                : 'border-line bg-paper text-ink-secondary hover:text-ink'
            }`}
          >
            All
          </button>
          {TYPES.map((t) => {
            const Icon = TYPE_META[t].icon;
            const active = filterType === t;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={active}
                onClick={() => setFilterType(active ? '' : t)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-racing bg-racing text-white'
                    : 'border-line bg-paper text-ink-secondary hover:text-ink'
                }`}
              >
                <Icon size={13} />
                {t}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mb-2 text-xs text-ink-muted sm:hidden">Swipe horizontally to view all columns.</p>
      <div className="sheet overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-paper-muted/60 text-xs font-semibold text-ink-muted">
                <th className="py-3.5 px-5">Type</th>
                <th className="py-3.5 px-5">Vehicle</th>
                <th className="py-3.5 px-5">Amount</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">Date / TXN</th>
                <th className="py-3.5 px-5">Note</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <IndianRupee size={24} className="mx-auto text-ink-muted mb-2" />
                    <p className="text-ink-secondary text-sm mb-3">No payment records match your filter.</p>
                    {hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterType('');
                          setStatusFilter('');
                          setSearchTerm('');
                        }}
                        className="text-sm font-semibold text-racing hover:underline underline-offset-4"
                      >
                        Clear filters
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowForm(true)}
                        className="text-sm font-semibold text-racing hover:underline underline-offset-4"
                      >
                        Add your first payment
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => {
                  const meta = TYPE_META[payment.paymentType] || TYPE_META.Other;
                  const Icon = meta.icon;
                  const carName = payment.car ? `${payment.car.brand || payment.car.make || ''} ${payment.car.model || ''}`.trim() : '';
                  return (
                    <tr key={payment._id} className="hover:bg-canvas/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas border border-line"
                            style={{ color: isDark ? '#72d6ab' : meta.color }}
                          >
                            <Icon size={15} />
                          </span>
                          <span className="font-heading font-bold text-ink">{payment.paymentType}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        {payment.car ? (
                          <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                            <Car size={13} className="text-ink-muted shrink-0" />
                            <span className="text-ink font-medium">{carName || 'Vehicle'}</span>
                            {payment.car.registrationNumber && (
                              <span className="text-xs text-ink-muted font-mono">({payment.car.registrationNumber})</span>
                            )}
                          </span>
                        ) : (
                          <span className="text-ink-muted">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 font-heading font-bold text-ink tabular-nums">
                        {formatCurrency(payment.amount)}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[payment.status] || STATUS_STYLE.pending}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="text-ink tabular-nums">
                          {new Date(payment.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                        {payment.transactionId && (
                          <div className="text-[11px] text-ink-muted font-mono mt-0.5">{payment.transactionId}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-ink-secondary max-w-[180px] truncate" title={payment.note}>
                        {payment.note || '—'}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {deleteId === payment._id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              aria-label="Confirm delete payment"
                              onClick={() => handleDelete(payment._id)}
                              className="rounded-md bg-danger px-2 py-1 text-xs font-semibold text-white"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              aria-label="Cancel delete"
                              onClick={() => setDeleteId(null)}
                              className="rounded-md p-1 text-ink-muted hover:text-ink"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label="Delete payment"
                            onClick={() => setDeleteId(payment._id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-danger-soft hover:text-danger transition-colors"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {filteredPayments.length > 0 && (
          <div className="flex items-center justify-between border-t border-line bg-paper-muted/50 px-5 py-3 text-sm">
            <span className="text-ink-secondary tabular-nums">
              {filteredPayments.length} payment{filteredPayments.length !== 1 ? 's' : ''}
            </span>
            <span className="font-heading font-extrabold text-ink tabular-nums">
              Total: {formatCurrency(filteredPayments.reduce((s, p) => s + Number(p.amount || 0), 0))}
            </span>
          </div>
        )}
      </div>

      {showForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-payment-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 backdrop-blur-sm p-4"
          onClick={() => setShowForm(false)}
        >
          <div className="sheet w-full max-w-lg shadow-lift overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-line px-6 py-4 bg-paper-muted/50">
              <div>
                <h2 id="add-payment-title" className="font-heading text-lg font-bold text-ink">New payment</h2>
                <p className="text-xs text-ink-secondary">Record a vehicle expense</p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowForm(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-paper-muted hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pay-type" className="field-label">Type</label>
                  <select
                    id="pay-type"
                    className="input-field"
                    value={formData.paymentType}
                    onChange={(e) => setFormData({ ...formData, paymentType: e.target.value })}
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pay-amount" className="field-label">Amount (₹)</label>
                  <input
                    id="pay-amount"
                    type="number"
                    min="0"
                    className="input-field tabular-nums"
                    placeholder="0"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pay-car" className="field-label">
                    Vehicle <span className="text-ink-muted font-normal">(optional)</span>
                  </label>
                  <select
                    id="pay-car"
                    className="input-field"
                    value={formData.carId}
                    onChange={(e) => setFormData({ ...formData, carId: e.target.value })}
                  >
                    <option value="">No vehicle</option>
                    {cars.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.brand || c.make} {c.model} {c.registrationNumber ? `(${c.registrationNumber})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pay-status" className="field-label">Status</label>
                  <select
                    id="pay-status"
                    className="input-field"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="completed">Completed</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>

              <div>
                <p className="field-label">
                  Date <span className="text-ink-muted font-normal">(defaults to today)</span>
                </p>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    value={formData.date ? dayjs(formData.date) : null}
                    onChange={(newValue) => setFormData({ ...formData, date: newValue ? newValue.toDate() : null })}
                    sx={{
                      width: '100%',
                      '& .MuiInputBase-root': {
                        color: isDark ? '#edf2ef' : '#141918',
                        fontFamily: 'Public Sans, sans-serif',
                        fontSize: '14px',
                        backgroundColor: isDark ? '#161f1c' : '#ffffff',
                        border: isDark ? '1px solid #3e544b' : '1px solid #b8c5c0',
                        borderRadius: '8px',
                        '&:hover': { borderColor: isDark ? '#72d6ab' : '#0f3d2e' },
                        '&.Mui-focused': { borderColor: isDark ? '#72d6ab' : '#0f3d2e' },
                      },
                      '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                      '& .MuiInputBase-input': { padding: '10px 14px' },
                      '& .MuiSvgIcon-root': { color: isDark ? '#8a9c95' : '#60706b' },
                    }}
                  />
                </LocalizationProvider>
              </div>

              <div>
                <label htmlFor="pay-note" className="field-label">
                  Note <span className="text-ink-muted font-normal">(optional)</span>
                </label>
                <input
                  id="pay-note"
                  type="text"
                  className="input-field"
                  placeholder="e.g. Oil change, brake pad service"
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={formLoading || !formData.amount} className="btn-primary">
                  {formLoading ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                  {formLoading ? 'Saving...' : 'Add payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentTracker;
