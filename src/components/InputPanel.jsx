function SliderInput({ label, value, onChange, min, max, step, prefix = '', suffix = '' }) {
  return (
    <div className="mb-5">
      <div className="flex justify-between items-center mb-1.5">
        <label className="text-sm font-medium text-slate-600">{label}</label>
        <span className="text-sm font-semibold text-slate-800 tabular-nums">
          {prefix}
          {typeof value === 'number' ? value.toLocaleString() : value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer"
      />
      <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
        <span>
          {prefix}
          {min.toLocaleString()}
          {suffix}
        </span>
        <span>
          {prefix}
          {max.toLocaleString()}
          {suffix}
        </span>
      </div>
    </div>
  );
}

export default function InputPanel({ inputs, onChange }) {
  const update = (key) => (value) => onChange({ ...inputs, [key]: value });

  return (
    <div className="w-80 min-w-[320px] bg-white border-r border-slate-200 flex flex-col h-screen">
      <div className="p-5 border-b border-slate-100">
        <h2 className="text-base font-bold text-slate-800">Parameters</h2>
        <p className="text-xs text-slate-400 mt-0.5">Adjust to model your future</p>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-1">
        <div className="mb-2">
          <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Income & Expenses
          </h3>
          <SliderInput
            label="Monthly Income"
            value={inputs.monthlyIncome}
            onChange={update('monthlyIncome')}
            min={1000}
            max={30000}
            step={100}
            prefix="$"
          />
          <SliderInput
            label="Monthly Expenses"
            value={inputs.monthlyExpenses}
            onChange={update('monthlyExpenses')}
            min={500}
            max={20000}
            step={100}
            prefix="$"
          />
          <SliderInput
            label="Income Growth"
            value={inputs.annualIncomeGrowth}
            onChange={update('annualIncomeGrowth')}
            min={0}
            max={15}
            step={0.5}
            suffix="%/yr"
          />
        </div>

        <div className="mb-2">
          <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Savings & Goals
          </h3>
          <SliderInput
            label="Current Savings"
            value={inputs.currentSavings}
            onChange={update('currentSavings')}
            min={0}
            max={500000}
            step={1000}
            prefix="$"
          />
          <SliderInput
            label="Target Home Price"
            value={inputs.targetHousePrice}
            onChange={update('targetHousePrice')}
            min={100000}
            max={2000000}
            step={10000}
            prefix="$"
          />
          <SliderInput
            label="Down Payment"
            value={inputs.downPaymentPercent}
            onChange={update('downPaymentPercent')}
            min={5}
            max={30}
            step={1}
            suffix="%"
          />
        </div>

        <div className="mb-2">
          <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Market & Risk
          </h3>
          <SliderInput
            label="Interest Rate"
            value={inputs.annualInterestRate}
            onChange={update('annualInterestRate')}
            min={2}
            max={12}
            step={0.25}
            suffix="%"
          />
          <SliderInput
            label="Inflation Rate"
            value={inputs.annualInflation}
            onChange={update('annualInflation')}
            min={0}
            max={10}
            step={0.25}
            suffix="%"
          />
          <SliderInput
            label="Projection Years"
            value={inputs.projectionYears}
            onChange={update('projectionYears')}
            min={5}
            max={30}
            step={1}
            suffix=" yr"
          />

          <div className="mt-1">
            <label className="text-sm font-medium text-slate-600 mb-2 block">
              Risk Level
            </label>
            <div className="flex gap-2">
              {['low', 'medium', 'high'].map((level) => (
                <button
                  key={level}
                  onClick={() => update('riskLevel')(level)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium capitalize transition-all duration-200 ${
                    inputs.riskLevel === level
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
