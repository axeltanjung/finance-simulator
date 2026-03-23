import { useState } from 'react';
import { runMonteCarlo } from '../engine';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const presets = [
  { name: 'Current Lifestyle', modifier: {} },
  {
    name: 'Aggressive Saving',
    modifier: (inputs) => ({ monthlyExpenses: Math.round(inputs.monthlyExpenses * 0.7) }),
  },
  {
    name: 'High-Risk Growth',
    modifier: () => ({ annualIncomeGrowth: 10, riskLevel: 'high' }),
  },
  {
    name: 'Conservative',
    modifier: () => ({ riskLevel: 'low', annualIncomeGrowth: 2, annualInflation: 3.5 }),
  },
];

export default function ScenarioPanel({
  currentInputs,
  scenarios,
  onAddScenario,
  onRemoveScenario,
}) {
  const [customName, setCustomName] = useState('');

  const addPreset = (preset) => {
    const mods = typeof preset.modifier === 'function'
      ? preset.modifier(currentInputs)
      : preset.modifier;
    const inputs = { ...currentInputs, ...mods };
    const result = runMonteCarlo(inputs);
    onAddScenario({ name: preset.name, inputs, result });
  };

  const addCustom = () => {
    if (!customName.trim()) return;
    const result = runMonteCarlo(currentInputs);
    onAddScenario({
      name: customName.trim(),
      inputs: { ...currentInputs },
      result,
    });
    setCustomName('');
  };

  const comparisonData = scenarios.map((s) => ({
    name: s.name,
    'Success %': Math.round(s.result.probability * 100),
    'Years to Goal': s.result.medianYearsToGoal
      ? parseFloat(s.result.medianYearsToGoal)
      : 0,
  }));

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">
          Add Scenario
        </h3>
        <div className="flex gap-2 flex-wrap mb-4">
          {presets.map((p) => (
            <button
              key={p.name}
              onClick={() => addPreset(p)}
              className="px-3 py-2 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 text-sm rounded-lg border border-slate-200 transition-all duration-200"
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCustom()}
            placeholder="Custom scenario name..."
            className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <button
            onClick={addCustom}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
          >
            Save Current
          </button>
        </div>
      </div>

      {scenarios.length > 0 && (
        <>
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">
              Scenario Comparison
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={comparisonData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="Success %"
                  fill="#6366f1"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="Years to Goal"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left py-3 px-5 text-slate-500 font-medium">
                    Scenario
                  </th>
                  <th className="text-right py-3 px-4 text-slate-500 font-medium">
                    Success
                  </th>
                  <th className="text-right py-3 px-4 text-slate-500 font-medium">
                    Years
                  </th>
                  <th className="text-right py-3 px-4 text-slate-500 font-medium">
                    P50 Savings
                  </th>
                  <th className="text-right py-3 px-4 text-slate-500 font-medium">
                    Income
                  </th>
                  <th className="text-right py-3 px-4 text-slate-500 font-medium">
                    Expenses
                  </th>
                  <th className="py-3 px-3"></th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((s, i) => (
                  <tr
                    key={i}
                    className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    <td className="py-3 px-5 font-medium text-slate-700">
                      {s.name}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                          s.result.probability > 0.7
                            ? 'bg-emerald-100 text-emerald-700'
                            : s.result.probability > 0.4
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {(s.result.probability * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-slate-600">
                      {s.result.medianYearsToGoal || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-slate-600">
                      ${(s.result.percentiles.p50 / 1000).toFixed(0)}k
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-slate-600">
                      ${s.inputs.monthlyIncome.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-slate-600">
                      ${s.inputs.monthlyExpenses.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onRemoveScenario(i)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-1"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {scenarios.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
          <div className="text-slate-300 mb-3">
            <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
          </div>
          <p className="text-slate-400 text-sm">
            Add scenarios above to compare different financial strategies
          </p>
        </div>
      )}
    </div>
  );
}
