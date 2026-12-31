import { useState, useEffect, useMemo } from 'react';
import api from '../api';
import {
  IndianRupee,
  Plus,
  Trash2,
  Filter,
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

const TYPE_META = {
  Service: { icon: Receipt, color: '#60b6f5' },
  Challan: { icon: AlertTriangle, color: '#f59e0b' },
  Insurance: { icon: ShieldCheck, color: '#34d399' },
  RoadTax: { icon: CreditCard, color: '#93c5fd' },
  Other: { icon: IndianRupee, color: '#94a3b8' },
};

const STATUS_STYLE = {
  completed: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300',
  pending: 'border-amber-400/25 bg-amber-500/10 text-amber-300',
  failed: 'border-red-400/25 bg-red-500/10 text-red-300',
};

const TYPES = ['Service', 'Challan', 'Insurance', 'RoadTax', 'Other'];

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const PaymentTracker = () => {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState('');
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
    return list;
  }, [payments, filterType, searchTerm]);

  const pieData = useMemo(() => {
    if (!stats) return [];
    return TYPES.filter((t) => stats.byType[t] > 0).map((t) => ({
      name: t,
      value: stats.byType[t],
      color: TYPE_META[t].color,
    }));
  }, [stats]);

  const barData = useMemo(() => {
    if (!stats) return [];
    return TYPES.map((t) => ({
      name: t,
      amount: stats.byType[t] || 0,
      fill: TYPE_META[t].color,
    }));
  }, [stats]);

  if (loading) {
    return (
      <div className="page-container space-y-6">
        <div className="h-14 w-64 rounded-xl bg-surface-container animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-surface-container animate-pulse" />
          ))}
        </div>
        <div className="h-72 rounded-xl bg-surface-container animate-pulse" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-heading font-bold text-ink">Payment Tracker</h1>
          <p className="mt-1 text-sm text-secondary">
            Log service bills, insurance renewals, challans, and road tax across your fleet.
          </p>
        </div>
        <button type="button" onClick={() => setShowForm(true)} className="btn-primary shrink-0">
          <Plus size={16} /> Add payment
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total spent', value: formatCurrency(stats.totalSpent), icon: TrendingUp },
            { label: 'This month', value: formatCurrency(stats.monthlySpent), icon: Calendar },
            { label: 'Transactions', value: stats.count, icon: CreditCard },
            { label: 'Active categories', value: TYPES.filter((t) => stats.byType[t] > 0).length, icon: Filter },
          ].map((item) => {
            const StatIcon = item.icon;
            return (
              <div key={item.label} className="glass-card p-5 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted">{item.label}</p>
                  <p className="mt-1.5 font-heading text-2xl font-bold text-ink tabular-nums">{item.value}</p>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-outline-variant/20 bg-surface-container-low text-primary">
                  <StatIcon size={17} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {stats && stats.count > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
          <div className="glass-card p-6 min-w-0">
            <h2 className="font-heading text-base font-semibold text-ink mb-4 flex items-center gap-2">
              <TrendingUp size={16} className="text-primary" />
              Spending by category
            </h2>
            <div className="w-full min-w-0 h-[220px]">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} barSize={32} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#a3b3c9', fontSize: 12 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#7c8fa8', fontSize: 11 }}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#101724',
                      border: '1px solid rgba(148,179,219,0.2)',
                      borderRadius: 8,
                      fontSize: 13,
                      color: '#f1f5f9',
                    }}
                    formatter={(value) => [formatCurrency(value), 'Amount']}
                    cursor={{ fill: 'rgba(148,179,219,0.06)' }}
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

          <div className="glass-card p-6 min-w-0">
            <h2 className="font-heading text-base font-semibold text-ink mb-4 flex items-center gap-2">
              <CreditCard size={16} className="text-primary" />
              Distribution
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
                        background: '#101724',
                        border: '1px solid rgba(148,179,219,0.2)',
                        borderRadius: 8,
                        fontSize: 13,
                        color: '#f1f5f9',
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
                    <span className="text-secondary flex-1">{d.name}</span>
                    <span className="font-heading font-semibold text-ink tabular-nums">{formatCurrency(d.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search + filter */}
      <div className="flex flex-col md:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            aria-label="Search payments"
            placeholder="Search note, vehicle, or TXN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            aria-pressed={!filterType}
            onClick={() => setFilterType('')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              !filterType
                ? 'border-primary bg-primary/15 text-primary'
                : 'border-outline-variant/20 bg-surface-container-low text-secondary hover:text-ink'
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
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-outline-variant/20 bg-surface-container-low text-secondary hover:text-ink'
                }`}
              >
                <Icon size={13} />
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive table */}
      <p className="mb-2 text-xs text-muted sm:hidden">Swipe horizontally to view all columns.</p>
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/15 bg-surface-container-low text-xs font-medium text-muted">
                <th className="py-3.5 px-5">Type</th>
                <th className="py-3.5 px-5">Vehicle</th>
                <th className="py-3.5 px-5">Amount</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">Date / TXN</th>
                <th className="py-3.5 px-5">Note</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10 text-sm">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <IndianRupee size={24} className="mx-auto text-muted mb-2" />
                    <p className="text-secondary text-sm mb-3">No payment records match your filter.</p>
                    <button
                      type="button"
                      onClick={() => setShowForm(true)}
                      className="text-sm font-medium text-primary hover:underline underline-offset-4"
                    >
                      Add your first payment
                    </button>
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => {
                  const meta = TYPE_META[payment.paymentType] || TYPE_META.Other;
                  const Icon = meta.icon;
                  const carName = payment.car ? `${payment.car.brand || payment.car.make || ''} ${payment.car.model || ''}`.trim() : '';
                  return (
                    <tr key={payment._id} className="hover:bg-surface-container-high/40 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-container-low border border-outline-variant/15" style={{ color: meta.color }}>
                            <Icon size={15} />
                          </span>
                          <span className="font-heading font-semibold text-ink">{payment.paymentType}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        {payment.car ? (
                          <span className="inline-flex items-center gap-1.5 text-secondary">
                            <Car size={13} className="text-muted shrink-0" />
                            <span className="text-ink">{carName || 'Vehicle'}</span>
                            {payment.car.registrationNumber && (
                              <span className="text-xs text-muted font-mono">({payment.car.registrationNumber})</span>
                            )}
                          </span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 font-heading font-semibold text-ink tabular-nums">
                        {formatCurrency(payment.amount)}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLE[payment.status] || STATUS_STYLE.pending}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="text-ink tabular-nums">
                          {new Date(payment.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                        {payment.transactionId && (
                          <div className="text-[11px] text-muted font-mono mt-0.5">{payment.transactionId}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-secondary max-w-[180px] truncate" title={payment.note}>
                        {payment.note || '—'}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {deleteId === payment._id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              aria-label="Confirm delete payment"
                              onClick={() => handleDelete(payment._id)}
                              className="rounded-md bg-red-500/20 px-2 py-1 text-xs font-medium text-red-200 hover:bg-red-500/30"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              aria-label="Cancel delete"
                              onClick={() => setDeleteId(null)}
                              className="rounded-md p-1 text-muted hover:text-ink"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            aria-label="Delete payment"
                            onClick={() => setDeleteId(payment._id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-500/10 hover:text-red-300 transition-colors"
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
          <div className="flex items-center justify-between border-t border-outline-variant/15 bg-surface-container-low/60 px-5 py-3 text-sm">
            <span className="text-secondary tabular-nums">
              {filteredPayments.length} payment{filteredPayments.length !== 1 ? 's' : ''}
            </span>
            <span className="font-heading font-bold text-ink tabular-nums">
              Total: {formatCurrency(filteredPayments.reduce((s, p) => s + Number(p.amount || 0), 0))}
            </span>
          </div>
        )}
      </div>

      {/* Add Payment Modal */}
      {showForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-payment-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowForm(false)}
        >
          <div
            className="glass-card w-full max-w-lg shadow-panel overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-outline-variant/15 px-6 py-4">
              <div>
                <h2 id="add-payment-title" className="font-heading text-lg font-bold text-ink">New payment</h2>
                <p className="text-xs text-secondary">Record a vehicle expense</p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowForm(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface-container-high hover:text-ink"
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
                    Vehicle <span className="text-muted font-normal">(optional)</span>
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
                  Date <span className="text-muted font-normal">(defaults to today)</span>
                </p>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    value={formData.date ? dayjs(formData.date) : null}
                    onChange={(newValue) => setFormData({ ...formData, date: newValue ? newValue.toDate() : null })}
                    sx={{
                      width: '100%',
                      '& .MuiInputBase-root': {
                        color: '#f1f5f9',
                        fontFamily: 'Manrope, sans-serif',
                        fontSize: '14px',
                        backgroundColor: '#101724',
                        border: '1px solid rgba(110,132,163,0.2)',
                        borderRadius: '8px',
                        '&:hover': { borderColor: 'rgba(110,132,163,0.4)' },
                        '&.Mui-focused': { borderColor: '#60b6f5' },
                      },
                      '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                      '& .MuiInputBase-input': { padding: '10px 14px' },
                      '& .MuiSvgIcon-root': { color: '#a3b3c9' },
                    }}
                  />
                </LocalizationProvider>
              </div>

              <div>
                <label htmlFor="pay-note" className="field-label">
                  Note <span className="text-muted font-normal">(optional)</span>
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

              <div className="flex justify-end gap-3 pt-2">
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
