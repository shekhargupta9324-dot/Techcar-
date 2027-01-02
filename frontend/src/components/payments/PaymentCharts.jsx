import { TrendingUp, CreditCard } from 'lucide-react';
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

const PaymentCharts = ({ barData, pieData, isDark, formatCurrency }) => {
  const tooltipStyle = {
    background: isDark ? '#161f1c' : '#ffffff',
    border: isDark ? '1px solid #2b3c35' : '1px solid #d7dfdc',
    borderRadius: 8,
    fontSize: 13,
    color: isDark ? '#edf2ef' : '#141918',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-7">
      <div className="sheet p-6 min-w-0">
        <h2 className="font-heading text-base font-bold text-ink mb-4 flex items-center gap-2">
          <TrendingUp size={16} className="text-racing" /> Spending by category
        </h2>
        <div className="w-full min-w-0 h-[220px]">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} barSize={32} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: isDark ? '#b3c2bc' : '#45524e', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: isDark ? '#8a9c95' : '#60706b', fontSize: 11 }}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={tooltipStyle}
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
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [formatCurrency(value), 'Amount']} />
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
  );
};

export default PaymentCharts;
