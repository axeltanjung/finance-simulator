import { useState, useMemo } from 'react';
import InputPanel from './components/InputPanel';
import MetricsCards from './components/MetricsCards';
import { SavingsChart, MonteCarloChart, SensitivityChart } from './components/Charts';
import InsightPanel from './components/InsightPanel';
import ScenarioPanel from './components/ScenarioPanel';
import {
  projectSavings,
  runMonteCarlo,
  runSensitivity,
  calculateEmergencyFund,
  generateInsights,
} from './engine';

const tabs = [
  { id: 'overview', label: 'Overview', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { id: 'simulation', label: 'Simulation', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  { id: 'scenarios', label: 'Scenarios', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
];

export default function App() {
  const [inputs, setInputs] = useState({
    monthlyIncome: 7000,
    monthlyExpenses: 4000,
    currentSavings: 25000,
    targetHousePrice: 400000,
    downPaymentPercent: 20,
    annualInterestRate: 6.5,
    annualIncomeGrowth: 3,
    annualInflation: 2.5,
    riskLevel: 'medium',
    projectionYears: 15,
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [scenarios, setScenarios] = useState([]);

  const projection = useMemo(() => projectSavings(inputs), [inputs]);

  const mcResult = useMemo(() => runMonteCarlo(inputs), [inputs]);

  const sensitivity = useMemo(() => runSensitivity(inputs), [inputs]);

  const emergencyFund = useMemo(
    () => calculateEmergencyFund(inputs.monthlyExpenses, inputs.riskLevel),
    [inputs.monthlyExpenses, inputs.riskLevel]
  );

  const insights = useMemo(
    () => generateInsights(inputs, mcResult, sensitivity, emergencyFund),
    [inputs, mcResult, sensitivity, emergencyFund]
  );

  const downPayment =
    (inputs.targetHousePrice * inputs.downPaymentPercent) / 100;

  return (
    <div className="flex h-screen bg-slate-50">
      <InputPanel inputs={inputs} onChange={setInputs} />

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 max-w-[1200px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-bold text-slate-800">
                Finance Decision Simulator
              </h1>
              <p className="text-sm text-slate-400 mt-0.5">
                Monte Carlo modeling for smarter financial decisions
              </p>
            </div>

            <div className="flex gap-1 bg-white rounded-xl border border-slate-200 p-1 shadow-sm">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                      : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d={tab.icon}
                    />
                  </svg>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <MetricsCards
            mcResult={mcResult}
            emergencyFund={emergencyFund}
            inputs={inputs}
          />

          {activeTab === 'overview' && (
            <div className="space-y-4">
              <SavingsChart projection={projection} downPayment={downPayment} />
              <InsightPanel insights={insights} />
            </div>
          )}

          {activeTab === 'simulation' && (
            <div className="space-y-4">
              <MonteCarloChart
                histogram={mcResult.histogram}
                goalHistogram={mcResult.goalHistogram}
                samplePaths={mcResult.samplePaths}
              />
              <SensitivityChart sensitivity={sensitivity} />
            </div>
          )}

          {activeTab === 'scenarios' && (
            <ScenarioPanel
              currentInputs={inputs}
              scenarios={scenarios}
              onAddScenario={(s) => setScenarios((prev) => [...prev, s])}
              onRemoveScenario={(i) =>
                setScenarios((prev) => prev.filter((_, idx) => idx !== i))
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
