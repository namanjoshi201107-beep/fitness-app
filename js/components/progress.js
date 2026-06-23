function ChartCanvas({ type, data, options, height = 220 }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();
    chartRef.current = new Chart(canvasRef.current, { type, data, options });
    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, [JSON.stringify(data), type]);

  return <div style={{ height }}><canvas ref={canvasRef} /></div>;
}

function isDarkMode() {
  return document.documentElement.classList.contains('dark');
}

function chartTextColor() {
  return isDarkMode() ? '#d1d5db' : '#374151';
}
function chartGridColor() {
  return isDarkMode() ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
}

function baseLineOptions(suggestedMax) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: chartTextColor() } } },
    scales: {
      x: { ticks: { color: chartTextColor() }, grid: { color: chartGridColor() } },
      y: { ticks: { color: chartTextColor() }, grid: { color: chartGridColor() }, suggestedMax }
    }
  };
}

function Progress({ state }) {
  const [range, setRange] = useState('week');
  const dateKey = todayKey();

  const rangeDays = { day: 7, week: 7, month: 30, year: 365 };
  const days = rangeDays[range];
  const keys = dateKeysInRange(range === 'year' ? 365 : days);

  // For year view, aggregate by month
  let labels, weightSeries, calorieSeries, waterSeries, sleepSeries, workoutCountSeries;

  if (range === 'year') {
    const months = [];
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ label: d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' }), year: d.getFullYear(), month: d.getMonth() });
    }
    labels = months.map(m => m.label);
    weightSeries = months.map(m => {
      const vals = Object.entries(state.logs.weight || {}).filter(([k]) => {
        const d = new Date(k + 'T00:00:00');
        return d.getFullYear() === m.year && d.getMonth() === m.month;
      }).map(([, v]) => v);
      return vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : null;
    });
    calorieSeries = months.map(m => {
      const vals = Object.entries(state.logs.food || {}).filter(([k]) => {
        const d = new Date(k + 'T00:00:00');
        return d.getFullYear() === m.year && d.getMonth() === m.month;
      }).map(([, arr]) => arr.reduce((s, f) => s + f.calories, 0));
      return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
    });
    workoutCountSeries = months.map(m => {
      return Object.entries(state.logs.workouts || {}).filter(([k, w]) => {
        const d = new Date(k + 'T00:00:00');
        return d.getFullYear() === m.year && d.getMonth() === m.month && w.completed && !w.isRestDay;
      }).length;
    });
    sleepSeries = months.map(m => {
      const vals = Object.entries(state.logs.sleep || {}).filter(([k]) => {
        const d = new Date(k + 'T00:00:00');
        return d.getFullYear() === m.year && d.getMonth() === m.month;
      }).map(([, v]) => v);
      return vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : null;
    });
  } else {
    labels = keys.map(formatDateLabel);
    weightSeries = keys.map(k => state.logs.weight?.[k] ?? null);
    calorieSeries = keys.map(k => (state.logs.food?.[k] || []).reduce((s, f) => s + f.calories, 0));
    waterSeries = keys.map(k => state.logs.water?.[k] || 0);
    sleepSeries = keys.map(k => state.logs.sleep?.[k] ?? null);
    workoutCountSeries = keys.map(k => state.logs.workouts?.[k]?.completed && !state.logs.workouts?.[k]?.isRestDay ? 1 : 0);
  }

  const targets = state.plans.dietPlan?.targets;
  const todayFoods = state.logs.food?.[dateKey] || [];
  const todayTotals = todayFoods.reduce((acc, f) => ({
    protein: acc.protein + f.protein, carbs: acc.carbs + f.carbs, fats: acc.fats + f.fats
  }), { protein: 0, carbs: 0, fats: 0 });

  const totalWorkoutsCompleted = Object.values(state.logs.workouts || {}).filter(w => w.completed && !w.isRestDay).length;
  const heightEntries = Object.entries(state.logs.height || {}).sort((a, b) => a[0].localeCompare(b[0]));
  const firstHeight = heightEntries[0]?.[1] ?? state.profile.heightCm;
  const lastHeight = heightEntries[heightEntries.length - 1]?.[1] ?? state.profile.heightCm;

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-xl font-bold">Progress</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Track your trends over time.</p>
      </div>

      <Tabs tabs={[{ id: 'day', label: 'Daily' }, { id: 'week', label: 'Weekly' }, { id: 'month', label: 'Monthly' }, { id: 'year', label: 'Yearly' }]} active={range} onChange={setRange} />

      <div className="grid grid-cols-3 gap-3">
        <Card><StatBox label="Workouts done" value={totalWorkoutsCompleted} /></Card>
        <Card><StatBox label="Best streak" value={`${state.gamification.streak} 🔥`} /></Card>
        <Card><StatBox label="Height change" value={`${(lastHeight - firstHeight).toFixed(1)}cm`} /></Card>
      </div>

      {range === 'day' ? (
        <Card>
          <SectionTitle>Today's Macro Split</SectionTitle>
          {targets && (todayTotals.protein + todayTotals.carbs + todayTotals.fats > 0) ? (
            <ChartCanvas
              type="doughnut"
              data={{
                labels: ['Protein', 'Carbs', 'Fats'],
                datasets: [{ data: [todayTotals.protein, todayTotals.carbs, todayTotals.fats], backgroundColor: ['#22c06a', '#6366f1', '#f59e0b'] }]
              }}
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: chartTextColor() } } } }}
              height={240}
            />
          ) : <EmptyState title="No food logged today yet" subtitle="Log meals to see your macro split." />}
        </Card>
      ) : (
        <>
          <Card>
            <SectionTitle>Weight (kg)</SectionTitle>
            <ChartCanvas type="line" data={{ labels, datasets: [{ label: 'Weight (kg)', data: weightSeries, borderColor: '#22c06a', backgroundColor: 'rgba(34,192,106,0.15)', spanGaps: true, tension: 0.3 }] }} options={baseLineOptions()} />
          </Card>
          <Card>
            <SectionTitle>Calories Consumed</SectionTitle>
            <ChartCanvas type="bar" data={{ labels, datasets: [
              { label: 'Calories', data: calorieSeries, backgroundColor: '#6366f1' },
              ...(targets ? [{ label: 'Target', data: labels.map(() => targets.calorieTarget), type: 'line', borderColor: '#f59e0b', borderDash: [5, 5], pointRadius: 0 }] : [])
            ] }} options={baseLineOptions()} />
          </Card>
          {range !== 'year' && (
            <Card>
              <SectionTitle>Water Intake (cups)</SectionTitle>
              <ChartCanvas type="bar" data={{ labels, datasets: [{ label: 'Cups', data: waterSeries, backgroundColor: '#38bdf8' }] }} options={baseLineOptions()} />
            </Card>
          )}
          <Card>
            <SectionTitle>Sleep (hours)</SectionTitle>
            <ChartCanvas type="line" data={{ labels, datasets: [{ label: 'Sleep (h)', data: sleepSeries, borderColor: '#a78bfa', backgroundColor: 'rgba(167,139,250,0.15)', spanGaps: true, tension: 0.3 }] }} options={baseLineOptions(12)} />
          </Card>
          <Card>
            <SectionTitle>Workouts Completed</SectionTitle>
            <ChartCanvas type="bar" data={{ labels, datasets: [{ label: 'Workouts', data: workoutCountSeries, backgroundColor: '#22c06a' }] }} options={baseLineOptions(2)} />
          </Card>
        </>
      )}

      <Card>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          📈 Tip: Real progress in fitness is often non-linear — body weight can fluctuate day to day due to water, food timing, and hormones, especially during puberty. Look at trends over weeks, not single days.
        </div>
      </Card>
    </div>
  );
}
