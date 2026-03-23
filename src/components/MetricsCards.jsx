const colorStyles = {
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  amber: 'bg-amber-50 text-amber-700 border-amber-100',
  red: 'bg-red-50 text-red-700 border-red-100',
  violet: 'bg-violet-50 text-violet-700 border-violet-100',
};

export default function MetricsCards({ mcResult, emergencyFund, inputs }) {
  const surplus = inputs.monthlyIncome - inputs.monthlyExpenses;
  const savingsRate = ((surplus / inputs.monthlyIncome) * 100).toFixed(1);

  const cards = [
    {
      label: 'Time to Home',
      value: mcResult.medianYearsToGoal ? `${mcResult.medianYearsToGoal} yr` : 'N/A',
      sub: 'Median timeline',
      color: 'indigo',
    },
    {
      label: 'Success Probability',
      value: `${(mcResult.probability * 100).toFixed(0)}%`,
      sub: `${mcResult.totalSimulations.toLocaleString()} simulations`,
      color:
        mcResult.probability > 0.7
          ? 'emerald'
          : mcResult.probability > 0.4
          ? 'amber'
          : 'red',
    },
    {
      label: 'Emergency Fund',
      value: `$${(emergencyFund.recommended / 1000).toFixed(0)}k`,
      sub: `${emergencyFund.monthsRange[0]}-${emergencyFund.monthsRange[1]} months recommended`,
      color: 'violet',
    },
    {
      label: 'Monthly Surplus',
      value: `$${surplus.toLocaleString()}`,
      sub: `${savingsRate}% savings rate`,
      color: surplus > 0 ? 'emerald' : 'red',
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-4 mb-6">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-xl border p-4 transition-all duration-300 hover:shadow-md ${colorStyles[card.color]}`}
        >
          <p className="text-xs font-medium opacity-70 mb-1">{card.label}</p>
          <p className="text-2xl font-bold tabular-nums">{card.value}</p>
          <p className="text-[11px] opacity-50 mt-1">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
