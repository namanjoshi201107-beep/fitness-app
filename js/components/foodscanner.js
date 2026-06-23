// Mock food-recognition & barcode database. In production, the photo scanner
// would call a vision/nutrition AI service (e.g., a food-recognition model +
// a verified nutrition database such as USDA FoodData Central), and the
// barcode scanner would query a packaged-food database (e.g., Open Food Facts).
// Both are simulated here so the full user flow can be demonstrated end-to-end.

const MOCK_SCAN_RESULTS = [
  { name: 'Grilled chicken breast with rice & vegetables', calories: 480, protein: 38, carbs: 50, fats: 12, fiber: 5, portion: '~1 plate (350g)', vitamins: 'Good source of Vitamin B6, Vitamin C, Iron' },
  { name: 'Mixed green salad with chickpeas', calories: 320, protein: 14, carbs: 35, fats: 12, fiber: 10, portion: '~1 large bowl (300g)', vitamins: 'High in Vitamin A, Vitamin K, Folate' },
  { name: 'Pasta with tomato sauce & vegetables', calories: 520, protein: 16, carbs: 85, fats: 11, fiber: 8, portion: '~1.5 cups (300g)', vitamins: 'Good source of Vitamin C, Lycopene' },
  { name: 'Fruit smoothie bowl with granola', calories: 380, protein: 10, carbs: 65, fats: 9, fiber: 7, portion: '~1 bowl (350ml)', vitamins: 'High in Vitamin C, Potassium' },
  { name: 'Cheeseburger with fries', calories: 780, protein: 32, carbs: 70, fats: 40, fiber: 4, portion: '~1 burger + medium fries', vitamins: 'Lower in fiber and micronutrients — pair with veggies if possible' },
  { name: 'Vegetable stir-fry with tofu & rice', calories: 460, protein: 20, carbs: 60, fats: 12, fiber: 7, portion: '~1 bowl (320g)', vitamins: 'Good source of Iron, Vitamin C, Calcium' }
];

const MOCK_BARCODE_DB = {
  '012345678905': { name: 'Whole Grain Cereal (1 cup)', calories: 180, protein: 5, carbs: 35, fats: 2, fiber: 6 },
  '041220576944': { name: 'Greek Yogurt Cup (170g)', calories: 150, protein: 17, carbs: 9, fats: 4, fiber: 0 },
  '038000138416': { name: 'Granola Bar', calories: 190, protein: 4, carbs: 28, fats: 7, fiber: 3 },
  '999999999999': { name: 'Sparkling Water (1 can)', calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 }
};

function FoodScanner({ state, setState, navigate }) {
  const [mode, setMode] = useState('photo');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [barcode, setBarcode] = useState('');
  const [barcodeResult, setBarcodeResult] = useState(null);
  const [barcodeError, setBarcodeError] = useState('');
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  const targets = state.plans.dietPlan?.targets;

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScanning(true);
    setResult(null);
    // Simulate analysis delay + pick a deterministic-ish mock result based on file size
    setTimeout(() => {
      const idx = file.size % MOCK_SCAN_RESULTS.length;
      setResult(MOCK_SCAN_RESULTS[idx]);
      setScanning(false);
    }, 1200);
  };

  const lookupBarcode = () => {
    setBarcodeError('');
    setBarcodeResult(null);
    const found = MOCK_BARCODE_DB[barcode.trim()];
    if (found) setBarcodeResult(found);
    else setBarcodeError('Product not found in the demo database. Try one of: 012345678905, 041220576944, 038000138416, 999999999999');
  };

  const logResult = (item, mealType) => {
    setState(s => {
      const dateKey = todayKey();
      const entry = {
        id: `scan-${Date.now()}`,
        name: item.name,
        mealType,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fats: item.fats,
        fiber: item.fiber,
        source: mode === 'photo' ? 'photo-scan' : 'barcode'
      };
      const existing = s.logs.food?.[dateKey] || [];
      let g = updateStreak(s.gamification, dateKey);
      g = addXP(g, 8);
      const newState = {
        ...s,
        logs: { ...s.logs, food: { ...s.logs.food, [dateKey]: [...existing, entry] } },
        gamification: g
      };
      const badges = checkNewBadges(newState);
      if (badges.length) newState.gamification = { ...g, badges: [...g.badges, ...badges] };
      return newState;
    });
    setToast(`Logged "${item.name}" +8 XP`);
    setResult(null);
    setBarcodeResult(null);
    setBarcode('');
  };

  const goalFeedback = (item) => {
    if (!targets) return null;
    const mealBudget = targets.calorieTarget * 0.32; // rough single-meal budget
    const proteinShare = item.protein / targets.proteinG;
    const notes = [];
    if (item.calories > mealBudget * 1.4) {
      notes.push("This meal is quite calorie-dense for a single sitting relative to your daily target — totally fine occasionally, but maybe balance later meals to be lighter.");
    } else if (item.calories < mealBudget * 0.5) {
      notes.push("This is a lighter meal/snack relative to your daily target — you may want to add a side or another snack later to meet your energy needs.");
    } else {
      notes.push("This meal fits reasonably well within a typical meal-sized portion of your daily calorie target.");
    }
    if (proteinShare >= 0.25) {
      notes.push(`Good protein contribution (~${Math.round(proteinShare * 100)}% of your daily target) — helpful for muscle repair and growth.`);
    } else if (item.protein < 10) {
      notes.push('This meal is relatively low in protein — pairing with a protein source (egg, yogurt, beans, chicken, tofu) could help you reach your daily target.');
    }
    if (item.fiber < 3) {
      notes.push('Lower in fiber — adding a fruit, vegetable, or whole grain alongside this could help with digestion and fullness.');
    }
    return notes;
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-xl font-bold">Food Scanner</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Scan a meal photo or a packaged food barcode to estimate nutrition and log it.</p>
      </div>

      <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-xs rounded-xl p-3">
        ⚠️ <strong>Demo mode:</strong> This scanner simulates AI photo recognition and barcode lookup using sample data, since real-time image analysis and live nutrition databases require a connected backend service. A production version would integrate a food-recognition AI model and a verified nutrition database (e.g., USDA FoodData Central, Open Food Facts) for accurate, real-time results.
      </div>

      <Tabs tabs={[{ id: 'photo', label: '📷 Photo Scan' }, { id: 'barcode', label: '🔢 Barcode' }]} active={mode} onChange={setMode} />

      {mode === 'photo' && (
        <Card>
          <div className="text-center py-4">
            <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="hidden" id="food-photo-input" />
            <label htmlFor="food-photo-input" className="inline-block cursor-pointer">
              <div className="text-5xl mb-2">📷</div>
              <Button onClick={() => fileInputRef.current?.click()}>Take or upload a photo</Button>
            </label>
          </div>

          {scanning && (
            <div className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">
              <div className="animate-pulse">Analyzing meal photo...</div>
            </div>
          )}

          {result && (
            <div className="space-y-3 fade-in">
              <div className="border border-gray-100 dark:border-gray-800 rounded-xl p-3">
                <div className="font-semibold">{result.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Estimated portion: {result.portion}</div>
                <div className="grid grid-cols-5 gap-2 mt-2 text-center">
                  <StatBox label="kcal" value={result.calories} />
                  <StatBox label="Protein" value={`${result.protein}g`} />
                  <StatBox label="Carbs" value={`${result.carbs}g`} />
                  <StatBox label="Fats" value={`${result.fats}g`} />
                  <StatBox label="Fiber" value={`${result.fiber}g`} />
                </div>
                <div className="text-xs text-brand-700 dark:text-brand-400 mt-2">🧪 {result.vitamins}</div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <h4 className="text-sm font-semibold mb-1">How this fits your goal</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1 list-disc pl-5">
                  {(goalFeedback(result) || []).map((n, i) => <li key={i}>{n}</li>)}
                </ul>
              </div>

              <div className="flex gap-2 flex-wrap">
                {MEAL_TYPES.map(mt => (
                  <Button key={mt} variant="outline" className="capitalize" onClick={() => logResult(result, mt)}>+ Log as {mt}</Button>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {mode === 'barcode' && (
        <Card>
          <div className="flex gap-2">
            <input value={barcode} onChange={e => setBarcode(e.target.value)} placeholder="Enter barcode number..."
              className="flex-1 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm" />
            <Button onClick={lookupBarcode}>Lookup</Button>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Try a demo barcode: 012345678905, 041220576944, 038000138416, or 999999999999</p>

          {barcodeError && <div className="text-sm text-red-600 dark:text-red-400 mt-3">{barcodeError}</div>}

          {barcodeResult && (
            <div className="mt-3 space-y-3 fade-in">
              <div className="border border-gray-100 dark:border-gray-800 rounded-xl p-3">
                <div className="font-semibold">{barcodeResult.name}</div>
                <div className="grid grid-cols-5 gap-2 mt-2 text-center">
                  <StatBox label="kcal" value={barcodeResult.calories} />
                  <StatBox label="Protein" value={`${barcodeResult.protein}g`} />
                  <StatBox label="Carbs" value={`${barcodeResult.carbs}g`} />
                  <StatBox label="Fats" value={`${barcodeResult.fats}g`} />
                  <StatBox label="Fiber" value={`${barcodeResult.fiber}g`} />
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {MEAL_TYPES.map(mt => (
                  <Button key={mt} variant="outline" className="capitalize" onClick={() => logResult(barcodeResult, mt)}>+ Log as {mt}</Button>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
