function randomNormal(mean = 0, std = 1) {
  const u1 = Math.random();
  const u2 = Math.random();
  return mean + std * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function formatCompact(n) {
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(0)}k`;
  return `$${n.toFixed(0)}`;
}

export function projectSavings({
  monthlyIncome,
  monthlyExpenses,
  currentSavings,
  annualIncomeGrowth = 3,
  annualInflation = 2.5,
  projectionYears = 15,
}) {
  const months = projectionYears * 12;
  const mIG = Math.pow(1 + annualIncomeGrowth / 100, 1 / 12) - 1;
  const mInf = Math.pow(1 + annualInflation / 100, 1 / 12) - 1;

  const timeline = [];
  let savings = currentSavings;
  let income = monthlyIncome;
  let expenses = monthlyExpenses;

  for (let m = 0; m <= months; m++) {
    if (m > 0) {
      savings += income - expenses;
      income *= 1 + mIG;
      expenses *= 1 + mInf;
    }
    timeline.push({
      month: m,
      year: +(m / 12).toFixed(1),
      savings: Math.round(savings),
      income: Math.round(income),
      expenses: Math.round(expenses),
      surplus: Math.round(income - expenses),
    });
  }

  return timeline;
}

export function runMonteCarlo(
  {
    monthlyIncome,
    monthlyExpenses,
    currentSavings,
    targetHousePrice,
    downPaymentPercent = 20,
    annualInterestRate = 6.5,
    annualIncomeGrowth = 3,
    annualInflation = 2.5,
    riskLevel = 'medium',
    projectionYears = 15,
  },
  numSims = 1000
) {
  const months = projectionYears * 12;
  const downPayment = (targetHousePrice * downPaymentPercent) / 100;

  const vol = { low: 0.02, medium: 0.05, high: 0.10 }[riskLevel];
  const shockProb = { low: 0.01, medium: 0.03, high: 0.07 }[riskLevel];

  const baseIG = Math.pow(1 + annualIncomeGrowth / 100, 1 / 12) - 1;
  const baseInf = Math.pow(1 + annualInflation / 100, 1 / 12) - 1;

  const allFinal = [];
  const allGoalMonths = [];
  const samplePaths = [];

  for (let s = 0; s < numSims; s++) {
    let savings = currentSavings;
    let income = monthlyIncome;
    let expenses = monthlyExpenses;
    let goalMonth = -1;
    const storePath = s < 10;
    const path = storePath ? [{ month: 0, savings }] : null;

    for (let m = 1; m <= months; m++) {
      const ig = randomNormal(baseIG, vol / Math.sqrt(12));
      const eg = randomNormal(baseInf, vol / Math.sqrt(12));

      income *= 1 + ig;
      expenses *= 1 + eg;

      if (Math.random() < shockProb / 12) {
        expenses *= 1 + 0.1 + Math.random() * 0.3;
      }

      income = Math.max(income, monthlyIncome * 0.3);
      expenses = Math.max(expenses, monthlyExpenses * 0.3);

      savings += income - expenses;
      if (savings < 0) savings = 0;

      if (storePath && m % 3 === 0) {
        path.push({ month: m, savings: Math.round(savings) });
      }

      if (goalMonth === -1 && savings >= downPayment) {
        const loan = targetHousePrice - downPayment;
        const r = annualInterestRate / 100 / 12;
        const n = 360;
        const pmt = loan * ((r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
        if (pmt <= income * 0.28) {
          goalMonth = m;
        }
      }
    }

    allFinal.push(Math.round(savings));
    allGoalMonths.push(goalMonth);
    if (storePath) samplePaths.push(path);
  }

  const succeeded = allGoalMonths.filter((m) => m !== -1);
  const probability = succeeded.length / numSims;

  succeeded.sort((a, b) => a - b);
  const medianMonth =
    succeeded.length > 0
      ? succeeded[Math.floor(succeeded.length / 2)]
      : -1;

  allFinal.sort((a, b) => a - b);

  const min = allFinal[0];
  const max = allFinal[allFinal.length - 1];
  const range = max - min || 1;
  const binCount = 25;
  const binW = range / binCount;

  const histogram = Array.from({ length: binCount }, (_, i) => {
    const lo = min + i * binW;
    return {
      range: `${formatCompact(lo)}`,
      min: lo,
      max: lo + binW,
      count: 0,
    };
  });

  allFinal.forEach((v) => {
    const idx = Math.min(Math.floor((v - min) / binW), binCount - 1);
    histogram[idx].count++;
  });

  let goalHistogram = [];
  if (succeeded.length > 0) {
    const gMin = succeeded[0];
    const gMax = succeeded[succeeded.length - 1];
    const gRange = gMax - gMin || 1;
    const gBinCount = Math.min(20, succeeded.length);
    const gBinW = Math.max(1, Math.ceil(gRange / gBinCount));

    goalHistogram = Array.from({ length: gBinCount }, (_, i) => {
      const lo = gMin + i * gBinW;
      return {
        range: `${(lo / 12).toFixed(1)}yr`,
        months: lo,
        count: 0,
      };
    });

    succeeded.forEach((m) => {
      const idx = Math.min(
        Math.floor((m - gMin) / gBinW),
        gBinCount - 1
      );
      goalHistogram[idx].count++;
    });
  }

  return {
    probability,
    medianMonthToGoal: medianMonth,
    medianYearsToGoal: medianMonth > 0 ? (medianMonth / 12).toFixed(1) : null,
    histogram,
    goalHistogram,
    samplePaths,
    percentiles: {
      p10: allFinal[Math.floor(numSims * 0.1)],
      p25: allFinal[Math.floor(numSims * 0.25)],
      p50: allFinal[Math.floor(numSims * 0.5)],
      p75: allFinal[Math.floor(numSims * 0.75)],
      p90: allFinal[Math.floor(numSims * 0.9)],
    },
    totalSimulations: numSims,
  };
}

export function runSensitivity(baseInputs) {
  const factors = [
    { key: 'monthlyIncome', label: 'Income' },
    { key: 'monthlyExpenses', label: 'Expenses' },
    { key: 'currentSavings', label: 'Savings' },
    { key: 'annualInflation', label: 'Inflation' },
  ];

  const variations = [-20, -10, 0, 10, 20];

  const data = variations.map((v) => {
    const point = { variation: `${v >= 0 ? '+' : ''}${v}%` };
    factors.forEach((f) => {
      const modified = {
        ...baseInputs,
        [f.key]: baseInputs[f.key] * (1 + v / 100),
      };
      const mc = runMonteCarlo(modified, 200);
      point[f.label] = Math.round(mc.probability * 100);
      point[`${f.label}_months`] = mc.medianMonthToGoal;
    });
    return point;
  });

  return { factors: factors.map((f) => f.label), data };
}

export function calculateEmergencyFund(monthlyExpenses, riskLevel) {
  const ranges = { low: [3, 6], medium: [4, 8], high: [6, 12] }[riskLevel];
  return {
    min: monthlyExpenses * ranges[0],
    max: monthlyExpenses * ranges[1],
    recommended: monthlyExpenses * Math.ceil((ranges[0] + ranges[1]) / 2),
    monthsRange: ranges,
  };
}

export function generateInsights(inputs, mc, sensitivity, emergencyFund) {
  const { monthlyIncome, monthlyExpenses, currentSavings } = inputs;
  const surplus = monthlyIncome - monthlyExpenses;
  const savingsRate = (surplus / monthlyIncome) * 100;
  const insights = [];

  if (surplus <= 0) {
    insights.push({
      type: 'danger',
      text: `You're spending $${Math.abs(surplus).toLocaleString()} more than you earn monthly. This is unsustainable.`,
    });
  } else if (savingsRate < 10) {
    insights.push({
      type: 'warning',
      text: `Savings rate is ${savingsRate.toFixed(1)}%. Financial experts recommend at least 20%.`,
    });
  } else if (savingsRate >= 30) {
    insights.push({
      type: 'success',
      text: `Strong savings rate of ${savingsRate.toFixed(0)}%. You're well-positioned for your goals.`,
    });
  } else {
    insights.push({
      type: 'info',
      text: `Savings rate: ${savingsRate.toFixed(1)}% ($${surplus.toLocaleString()}/mo surplus).`,
    });
  }

  if (mc.probability > 0.8) {
    insights.push({
      type: 'success',
      text: `High confidence (${(mc.probability * 100).toFixed(0)}%) of affording your home in ~${mc.medianYearsToGoal} years.`,
    });
  } else if (mc.probability > 0.5) {
    insights.push({
      type: 'info',
      text: `Moderate chance (${(mc.probability * 100).toFixed(0)}%) of home purchase. Median: ${mc.medianYearsToGoal || '15+'} years.`,
    });
  } else if (mc.probability > 0) {
    insights.push({
      type: 'warning',
      text: `Only ${(mc.probability * 100).toFixed(0)}% probability of home purchase. Consider extending timeline or adjusting targets.`,
    });
  } else {
    insights.push({
      type: 'danger',
      text: 'Home purchase appears unlikely under current conditions. Revisit income, expenses, or target price.',
    });
  }

  if (sensitivity && sensitivity.data) {
    const base = sensitivity.data.find((d) => d.variation === '+0%');
    const expReduced = sensitivity.data.find((d) => d.variation === '-10%');
    const incBoosted = sensitivity.data.find((d) => d.variation === '+10%');

    if (base && expReduced) {
      const expDiff = expReduced['Expenses'] - base['Expenses'];
      if (expDiff > 0) {
        insights.push({
          type: 'tip',
          text: `Cutting expenses by 10% ($${Math.round(inputs.monthlyExpenses * 0.1).toLocaleString()}/mo) boosts success probability by ${expDiff} percentage points.`,
        });
      }

      const baseMonths = base['Expenses_months'];
      const reducedMonths = expReduced['Expenses_months'];
      if (baseMonths > 0 && reducedMonths > 0 && baseMonths > reducedMonths) {
        const yearsSaved = ((baseMonths - reducedMonths) / 12).toFixed(1);
        insights.push({
          type: 'tip',
          text: `Your current expense level delays home ownership by ~${yearsSaved} years compared to a 10% reduction.`,
        });
      }
    }

    if (base && incBoosted) {
      const incDiff = incBoosted['Income'] - base['Income'];
      if (incDiff > 0) {
        insights.push({
          type: 'tip',
          text: `A 10% income increase adds ${incDiff} percentage points to your success probability.`,
        });
      }
    }
  }

  const efMonths = currentSavings / monthlyExpenses;
  if (efMonths < emergencyFund.monthsRange[0]) {
    insights.push({
      type: 'warning',
      text: `Current savings cover ${efMonths.toFixed(1)} months of expenses. Aim for ${emergencyFund.monthsRange[0]}-${emergencyFund.monthsRange[1]} months.`,
    });
  }

  const expenseRatio = (monthlyExpenses / monthlyIncome) * 100;
  if (expenseRatio > 80) {
    insights.push({
      type: 'danger',
      text: `Expenses consume ${expenseRatio.toFixed(0)}% of income, leaving little room for savings or emergencies.`,
    });
  }

  return insights;
}
