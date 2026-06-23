const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

function FoodSearchPicker({ onPick }) {
  const [q, setQ] = useState('');
  const [mealType, setMealType] = useState('snack');
  const results = q.length >= 2
    ? FOODS.filter(f => f.name.toLowerCase().includes(q.toLowerCase())).slice(0, 8)
    : [];
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search food database..."
          className="flex-1 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm" />
        <select value={mealType} onChange={e => setMealType(e.target.value)}
          className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-2 py-2 text-sm capitalize">
          {MEAL_TYPES.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      {results.length > 0 && (
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {results.map(f => (
            <button key={f.id} onClick={() => onPick(f, mealType)}
              className="w-full text-left p-2 rounded-lg border border-gray-100 dark:border-gray-800 text-sm scale-tap hover:bg-gray-50 dark:hover:bg-gray-800">
              <div className="font-medium">{f.name}</div>
              <div className="text-xs text-gray-500">{f.calories} kcal · P{f.protein} C{f.carbs} F{f.fats}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CustomFoodForm({ onAdd }) {
  const [form, setForm] = useState({ name: '', mealType: 'snack', calories: '', protein: '', carbs: '', fats: '', fiber: '' });
  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const submit = () => {
    if (!form.name || !form.calories) return;
    onAdd({
      id: `custom-${Date.now()}`,
      name: form.name,
      mealType: form.mealType,
      calories: parseFloat(form.calories) || 0,
      protein: parseFloat(form.protein) || 0,
      carbs: parseFloat(form.carbs) || 0,
      fats: parseFloat(form.fats) || 0,
      fiber: parseFloat(form.fiber) || 0,
      source: 'manual'
    });
    setForm({ name: '', mealType: form.mealType, calories: '', protein: '', carbs: '', fats: '', fiber: '' });
  };
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input value={form.name} onChange={e => update('name', e.target.value)} placeholder="Food name"
          className="flex-1 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm" />
        <select value={form.mealType} onChange={e => update('mealType', e.target.value)}
          className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-2 py-2 text-sm capitalize">
          {MEAL_TYPES.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {['calories', 'protein', 'carbs', 'fats', 'fiber'].map(k => (
          <input key={k} type="number" value={form[k]} onChange={e => update(k, e.target.value)} placeholder={k === 'calories' ? 'kcal' : `${k[0].toUpperCase()}g`}
            className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg px-2 py-1.5 text-sm" />
        ))}
      </div>
      <Button className="w-full" onClick={submit}>+ Add to log</Button>
    </div>
  );
}

function Tracking({ state, setState, initialTab }) {
  const [tab, setTab] = useState(initialTab || 'food');
  const [dateKey, setDateKey] = useState(todayKey());
  const [toast, setToast] = useState(null);
  const isToday = dateKey === todayKey();

  const targets = state.plans.dietPlan?.targets;
  const foods = state.logs.food?.[dateKey] || [];

  const addFoodEntry = (entry) => {
    setState(s => {
      const existing = s.logs.food?.[dateKey] || [];
      let g = updateStreak(s.gamification, todayKey());
      g = addXP(g, 5);
      const newState = {
        ...s,
        logs: { ...s.logs, food: { ...s.logs.food, [dateKey]: [...existing, { ...entry, id: entry.id || `f-${Date.now()}` }] } },
        gamification: g
      };
      const badges = checkNewBadges(newState);
      if (badges.length) newState.gamification = { ...g, badges: [...g.badges, ...badges] };
      return newState;
    });
    setToast(`Added "${entry.name}" +5 XP`);
  };

  const removeFoodEntry = (id) => {
    setState(s => ({
      ...s,
      logs: { ...s.logs, food: { ...s.logs.food, [dateKey]: (s.logs.food?.[dateKey] || []).filter(f => f.id !== id) } }
    }));
  };

  const setLogValue = (category, value) => {
    setState(s => {
      let g = s.gamification;
      if (isToday) g = updateStreak(g, dateKey);
      return { ...s, logs: { ...s.logs, [category]: { ...s.logs[category], [dateKey]: value } }, gamification: g };
    });
  };

  const setMeasurement = (field, value) => {
    setState(s => ({
      ...s,
      logs: {
        ...s.logs,
        measurements: {
          ...s.logs.measurements,
          [dateKey]: { ...(s.logs.measurements?.[dateKey] || {}), [field]: value }
        }
      }
    }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setState(s => ({
        ...s,
        logs: { ...s.logs, photos: { ...s.logs.photos, [dateKey]: [...(s.logs.photos?.[dateKey] || []), reader.result] } }
      }));
    };
    reader.readAsDataURL(file);
  };

  const totals = foods.reduce((acc, f) => ({
    calories: acc.calories + f.calories,
    protein: acc.protein + f.protein,
    carbs: acc.carbs + f.carbs,
    fats: acc.fats + f.fats,
    fiber: acc.fiber + f.fiber
  }), { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 });

  const water = state.logs.water?.[dateKey] || 0;
  const sleep = state.logs.sleep?.[dateKey];
  const steps = state.logs.steps?.[dateKey];
  const heartRate = state.logs.heartRate?.[dateKey];
  const weight = state.logs.weight?.[dateKey];
  const bodyFat = state.logs.bodyFat?.[dateKey];
  const height = state.logs.height?.[dateKey] ?? state.profile.heightCm;
  const measurements = state.logs.measurements?.[dateKey] || {};
  const photos = state.logs.photos?.[dateKey] || [];

  const health = calcHealthScore(state, dateKey);

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Track</h1>
        <input type="date" value={dateKey} max={todayKey()} onChange={e => setDateKey(e.target.value)}
          className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl px-2 py-1.5 text-sm" />
      </div>

      <Tabs tabs={[
        { id: 'food', label: '🍽️ Food' },
        { id: 'vitals', label: '💧 Vitals' },
        { id: 'body', label: '📏 Body' },
        { id: 'summary', label: '📊 Summary' }
      ]} active={tab} onChange={setTab} />

      {tab === 'food' && (
        <>
          {targets && (
            <Card>
              <SectionTitle>Today's Totals</SectionTitle>
              <ProgressBar value={totals.calories} max={targets.calorieTarget} showLabel />
              <div className="grid grid-cols-4 gap-2 mt-2">
                <StatBox label="Protein" value={`${Math.round(totals.protein)}g`} sublabel={`/${targets.proteinG}g`} />
                <StatBox label="Carbs" value={`${Math.round(totals.carbs)}g`} sublabel={`/${targets.carbG}g`} />
                <StatBox label="Fats" value={`${Math.round(totals.fats)}g`} sublabel={`/${targets.fatG}g`} />
                <StatBox label="Fiber" value={`${Math.round(totals.fiber)}g`} sublabel={`/${targets.fiberG}g`} />
              </div>
            </Card>
          )}

          <Card>
            <SectionTitle>Logged Foods</SectionTitle>
            {foods.length === 0 ? <EmptyState emoji="🍽️" title="Nothing logged yet" subtitle="Add foods below or use the food scanner." /> : (
              <div className="space-y-2">
                {MEAL_TYPES.map(mt => {
                  const items = foods.filter(f => f.mealType === mt);
                  if (!items.length) return null;
                  return (
                    <div key={mt}>
                      <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1">{mt}</h3>
                      {items.map(f => (
                        <div key={f.id} className="flex items-center justify-between text-sm border-b border-gray-50 dark:border-gray-800 py-1.5">
                          <div>
                            <div className="font-medium">{f.name}</div>
                            <div className="text-xs text-gray-500">{f.calories} kcal · P{Math.round(f.protein)} C{Math.round(f.carbs)} F{Math.round(f.fats)} · Fiber {Math.round(f.fiber)}g</div>
                          </div>
                          <button onClick={() => removeFoodEntry(f.id)} className="text-gray-400 hover:text-red-500 text-lg px-2">×</button>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <SectionTitle>Search Food Database</SectionTitle>
            <FoodSearchPicker onPick={(f, mealType) => addFoodEntry({ foodId: f.id, name: f.name, mealType, calories: f.calories, protein: f.protein, carbs: f.carbs, fats: f.fats, fiber: f.fiber, source: 'database' })} />
          </Card>

          <Card>
            <SectionTitle>Add Custom Food</SectionTitle>
            <CustomFoodForm onAdd={addFoodEntry} />
          </Card>
        </>
      )}

      {tab === 'vitals' && (
        <div className="space-y-3">
          <Card>
            <SectionTitle>💧 Water Intake</SectionTitle>
            <div className="flex items-center gap-3">
              <NumberInput value={water} onChange={v => setLogValue('water', Math.max(0, v))} min={0} max={20} suffix="cups (~250ml each)" />
            </div>
            {targets && <ProgressBar value={water} max={targets.waterCups} color="indigo" className="mt-2" showLabel />}
          </Card>
          <Card>
            <SectionTitle>😴 Sleep</SectionTitle>
            <NumberInput value={sleep ?? 8} onChange={v => setLogValue('sleep', Math.max(0, Math.min(14, v)))} min={0} max={14} step={0.5} suffix="hours" />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Teens (13-18) should aim for 8-10 hours per night for healthy growth and recovery.</p>
          </Card>
          <Card>
            <SectionTitle>👟 Steps</SectionTitle>
            <NumberInput value={steps ?? 0} onChange={v => setLogValue('steps', Math.max(0, v))} min={0} max={50000} step={500} suffix="steps" />
          </Card>
          <Card>
            <SectionTitle>❤️ Resting Heart Rate</SectionTitle>
            <NumberInput value={heartRate ?? 70} onChange={v => setLogValue('heartRate', Math.max(30, Math.min(200, v)))} min={30} max={200} suffix="bpm" />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Typical resting heart rate for teens is around 60-100 bpm. This is for tracking trends, not diagnosis.</p>
          </Card>
        </div>
      )}

      {tab === 'body' && (
        <div className="space-y-3">
          <Card>
            <SectionTitle>⚖️ Weight</SectionTitle>
            <NumberInput value={weight ?? state.profile.weightKg} onChange={v => setLogValue('weight', Math.max(20, v))} min={20} max={200} step={0.1} suffix="kg" />
          </Card>
          <Card>
            <SectionTitle>📏 Height</SectionTitle>
            <NumberInput value={height} onChange={v => setLogValue('height', Math.max(100, v))} min={100} max={220} step={0.5} suffix="cm" />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Tracking height over time can help see growth trends — a great thing to track during the teen years!</p>
          </Card>
          <Card>
            <SectionTitle>📊 Body Fat % (optional estimate)</SectionTitle>
            <NumberInput value={bodyFat ?? 0} onChange={v => setLogValue('bodyFat', Math.max(0, Math.min(50, v)))} min={0} max={50} step={0.5} suffix="%" />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Body fat % is hard to measure accurately without special equipment (e.g., calipers, DEXA scans). Treat any estimate as a rough trend indicator, not a precise number — and remember healthy ranges vary a lot during puberty.</p>
          </Card>
          <Card>
            <SectionTitle>📐 Body Measurements (cm)</SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              {['chest', 'waist', 'hips', 'arms', 'thighs'].map(field => (
                <div key={field}>
                  <label className="text-xs text-gray-500 capitalize block mb-1">{field}</label>
                  <input type="number" value={measurements[field] ?? ''} onChange={e => setMeasurement(field, parseFloat(e.target.value) || 0)}
                    className="w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg px-2 py-1.5 text-sm" />
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <SectionTitle>📸 Progress Photo</SectionTitle>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-sm" />
            {photos.length > 0 && (
              <div className="flex gap-2 mt-2 overflow-x-auto">
                {photos.map((p, i) => <img key={i} src={p} className="w-20 h-20 object-cover rounded-lg" />)}
              </div>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Photos are stored only on this device. Progress photos can be motivating, but remember that visible changes take weeks — be patient with yourself!</p>
          </Card>
        </div>
      )}

      {tab === 'summary' && (
        <div className="space-y-3">
          <Card className="text-center">
            <CircularProgress value={health.score} max={100} size={120} label={health.score} sublabel="/ 100" />
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">{healthScoreMessage(health.score)}</p>
          </Card>
          <Card>
            <SectionTitle>Score Breakdown</SectionTitle>
            <div className="space-y-3">
              {health.breakdown.map(b => (
                <div key={b.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">{b.label}</span>
                    <span className="text-gray-500">{b.score}/{b.max}</span>
                  </div>
                  <ProgressBar value={b.score} max={b.max} />
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{b.detail}</div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <SectionTitle>What's going well / what to improve</SectionTitle>
            <div className="space-y-2">
              {health.breakdown.map(b => (
                <div key={b.label} className={`text-sm rounded-xl p-2.5 ${b.score / b.max >= 0.75 ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-800 dark:text-brand-300' : 'bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300'}`}>
                  {b.score / b.max >= 0.75 ? '✅ ' : '💡 '}<strong>{b.label}:</strong> {b.detail}
                </div>
              ))}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-3">
              This score is a simple educational guide combining nutrition, hydration, workout completion, sleep, and activity based on general adolescent health guidelines (CDC, Sleep Foundation, National Academies of Medicine). It's meant to highlight habits, not to judge you — every day is a fresh start!
            </div>
          </Card>
        </div>
      )}

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
