import { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  ReferenceLine,
  Area,
  ComposedChart,
} from 'recharts';

const fmt = (v) => {
  if (Math.abs(v) >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  if (Math.abs(v) >= 1e3) return `$${(v / 1e3).toFixed(0)}k`;
  return `$${v}`;
};

const tooltipFmt = (v) => `$${Number(v).toLocaleString()}`;

export function SavingsChart({ projection, downPayment }) {
  const data = projection.filter((_, i) => i % 3 === 0);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">
        Deterministic Savings Projection
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="year"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            label={{ value: 'Years', position: 'insideBottom', offset: -5, fill: '#94a3b8', fontSize: 11 }}
          />
          <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: '#94a3b8' }} />
          <Tooltip
            formatter={(v, name) => [tooltipFmt(v), name]}
            contentStyle={{
              borderRadius: 8,
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
              fontSize: 12,
            }}
          />
          <ReferenceLine
            y={downPayment}
            stroke="#ef4444"
            strokeDasharray="6 4"
            label={{
              value: `Down Payment: ${fmt(downPayment)}`,
              fill: '#ef4444',
              fontSize: 11,
              position: 'right',
            }}
          />
          <Area
            type="monotone"
            dataKey="savings"
            fill="#e0e7ff"
            stroke="#6366f1"
            strokeWidth={2}
            name="Savings"
          />
          <Line
            type="monotone"
            dataKey="income"
            stroke="#10b981"
            strokeWidth={1.5}
            dot={false}
            name="Income"
          />
          <Line
            type="monotone"
            dataKey="expenses"
            stroke="#f59e0b"
            strokeWidth={1.5}
            dot={false}
            name="Expenses"
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonteCarloChart({ histogram, goalHistogram, samplePaths }) {
  const pathData = useMemo(() => {
    if (!samplePaths || samplePaths.length === 0) return [];
    const maxMonth = Math.max(
      ...samplePaths.flatMap((p) => p.map((d) => d.month))
    );
    const data = [];
    for (let m = 0; m <= maxMonth; m += 3) {
      const point = { month: m };
      samplePaths.forEach((path, i) => {
        const dp = path.find((d) => d.month === m);
        if (dp) point[`s${i}`] = dp.savings;
      });
      data.push(point);
    }
    return data;
  }, [samplePaths]);

  const pathColors = [
    '#6366f1', '#8b5cf6', '#a78bfa', '#c084fc', '#818cf8',
    '#7c3aed', '#6d28d9', '#5b21b6', '#4f46e5', '#4338ca',
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">
            Final Savings Distribution
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={histogram}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="range"
                tick={{ fontSize: 9, fill: '#94a3b8' }}
                interval="preserveStartEnd"
              />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Bar dataKey="count" fill="#818cf8" radius={[3, 3, 0, 0]} name="Simulations" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">
            Time to Goal Distribution
          </h3>
          {goalHistogram.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={goalHistogram}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="range"
                  tick={{ fontSize: 9, fill: '#94a3b8' }}
                  interval="preserveStartEnd"
                />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" fill="#34d399" radius={[3, 3, 0, 0]} name="Simulations" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[260px] flex items-center justify-center text-slate-400 text-sm">
              No successful simulations in this configuration
            </div>
          )}
        </div>
      </div>

      {pathData.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-1">
            Sample Simulation Paths
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            10 individual Monte Carlo runs showing savings trajectory uncertainty
          </p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={pathData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                label={{
                  value: 'Months',
                  position: 'insideBottom',
                  offset: -5,
                  fill: '#94a3b8',
                  fontSize: 11,
                }}
              />
              <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip formatter={(v) => [tooltipFmt(v), '']} />
              {samplePaths.map((_, i) => (
                <Line
                  key={i}
                  dataKey={`s${i}`}
                  stroke={pathColors[i]}
                  dot={false}
                  strokeWidth={1.5}
                  strokeOpacity={0.6}
                  name={`Sim ${i + 1}`}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function SensitivityChart({ sensitivity }) {
  const colors = ['#6366f1', '#ef4444', '#10b981', '#f59e0b'];

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-1">
        Sensitivity Analysis
      </h3>
      <p className="text-xs text-slate-400 mb-4">
        How each factor affects your probability of success when varied by -20% to +20%
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={sensitivity.data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            dataKey="variation"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            label={{
              value: 'Parameter Change',
              position: 'insideBottom',
              offset: -5,
              fill: '#94a3b8',
              fontSize: 11,
            }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            domain={[0, 100]}
            label={{
              value: 'Success %',
              angle: -90,
              position: 'insideLeft',
              fill: '#94a3b8',
              fontSize: 11,
            }}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 8,
              border: '1px solid #e2e8f0',
              fontSize: 12,
            }}
            formatter={(v, name) => [`${v}%`, name]}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {sensitivity.factors.map((f, i) => (
            <Line
              key={f}
              type="monotone"
              dataKey={f}
              stroke={colors[i]}
              strokeWidth={2.5}
              dot={{ r: 4, fill: colors[i] }}
              activeDot={{ r: 6 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
