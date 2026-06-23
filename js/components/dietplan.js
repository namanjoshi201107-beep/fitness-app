function MealCard({ item, mealType, onLog }) {
  if (!item) return null;
  return (
    <div className="border border-gray-100 dark:border-gray-800 rounded-xl p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-medium text-sm">{item.name}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {item.calories} kcal · P {item.protein}g · C {item.carbs}g · F {item.fats}g · Fiber {item.fiber}g
          </div>
          {item.note && <div className="text-[11px] text-brand-700 dark:text-brand-400 mt-1">💡 {item.note}</div>}
        </div>
        {onLog && <Button variant="outline" onClick={() => onLog(item, mealType)} className="whitespace-nowrap text-xs px-2.5 py-1.5">+ Log</Button>}
      </div>
    </div>
  );
}

function DietPlan({ state, setState, navigate }) {
  const diet = state.plans.dietPlan;
  const todayIdx = getTodayDayIndex();
  const [selectedDay, setSelectedDay] = useState(todayIdx);
  const [tab, setTab] = useState('plan');
  const [toast, setToast] = useState(null);

  if (!diet) return <EmptyState title="No diet plan yet" subtitle="Complete onboarding to generate your plan." />;

  const day = diet.days[selectedDay];
  const isToday = selectedDay === todayIdx;

  const logMeal = (item, mealType) => {
    setState(s => {
      const dateKey = todayKey();
      const entry = {
        id: `${item.id}-${Date.now()}`,
        foodId: item.id,
        name: item.name,
        mealType,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fats: item.fats,
        fiber: item.fiber,
        source: 'plan'
      };
      const existing = s.logs.food?.[dateKey] || [];
      let g = updateStreak(s.gamification, dateKey);
      g = addXP(g, 5);
      const newState = {
        ...s,
        logs: { ...s.logs, food: { ...s.logs.food, [dateKey]: [...existing, entry] } },
        gamification: g
      };
      const badges = checkNewBadges(newState);
      if (badges.length) newState.gamification = { ...g, badges: [...g.badges, ...badges] };
      return newState;
    });
    setToast(`Logged "${item.name}" +5 XP`);
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-xl font-bold">Nutrition Plan</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Tailored to your goal, {DIET_TYPES.find(d => d.id === state.profile.dietType)?.label.toLowerCase()}, and {CUISINES.find(c => c.id === state.profile.cuisine)?.label} cuisine.</p>
      </div>

      <Card>
        <SectionTitle>Daily Targets</SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <StatBox label="Calories" value={diet.targets.calorieTarget} />
          <StatBox label="Protein" value={`${diet.targets.proteinG}g`} />
          <StatBox label="Carbs" value={`${diet.targets.carbG}g`} />
          <StatBox label="Fats" value={`${diet.targets.fatG}g`} />
          <StatBox label="Fiber" value={`${diet.targets.fiberG}g`} />
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 mt-3">
          💧 Aim for {diet.targets.waterCups} cups of water/day · Estimated maintenance calories: {diet.targets.tdee} kcal
        </div>
      </Card>

      <Tabs tabs={[{ id: 'plan', label: 'Weekly Plan' }, { id: 'grocery', label: 'Grocery List' }, { id: 'tips', label: 'Tips' }]} active={tab} onChange={setTab} />

      {tab === 'plan' && (
        <>
          <Tabs
            tabs={diet.days.map((d, i) => ({ id: i, label: d.day.slice(0, 3) + (i === todayIdx ? ' •' : '') }))}
            active={selectedDay}
            onChange={setSelectedDay}
          />
          <Card>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold text-lg">{day.day}{isToday && <span className="text-brand-600 dark:text-brand-400"> (Today)</span>}</h2>
              <div className="text-xs text-gray-500 dark:text-gray-400">~{Math.round(day.totals.calories)} kcal planned</div>
            </div>
            <div className="space-y-3">
              {['breakfast', 'lunch', 'dinner'].map(mt => (
                <div key={mt}>
                  <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1">{mt}</h3>
                  {day.meals[mt].map((item, i) => <MealCard key={i} item={item} mealType={mt} onLog={isToday ? logMeal : null} />)}
                </div>
              ))}
              {day.meals.snacks?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1">Snacks</h3>
                  {day.meals.snacks.map((item, i) => <MealCard key={i} item={item} mealType="snack" onLog={isToday ? logMeal : null} />)}
                </div>
              )}
            </div>
          </Card>
        </>
      )}

      {tab === 'grocery' && (
        <Card>
          <SectionTitle>This Week's Grocery List</SectionTitle>
          {diet.groceryList.length === 0 ? (
            <EmptyState title="Nothing to show" />
          ) : (
            <div className="space-y-3">
              {diet.groceryList.map(group => (
                <div key={group.category}>
                  <h3 className="text-xs font-semibold uppercase text-gray-400 mb-1">{group.category}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map(item => <Pill key={item}>{item}</Pill>)}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-3">💡 Budget tip: beans, lentils, eggs, oats, frozen vegetables, and seasonal fruit are nutrient-dense and budget-friendly staples across all the meal ideas above.</div>
        </Card>
      )}

      {tab === 'tips' && (
        <Card>
          <SectionTitle>Nutrition Tips</SectionTitle>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-2 list-disc pl-5">
            {diet.tips.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
          <div className="mt-3 bg-brand-50 dark:bg-brand-900/20 rounded-xl p-3 text-xs text-brand-800 dark:text-brand-300">
            These targets are estimates based on the Mifflin-St Jeor equation and general adolescent nutrition guidelines (Dietary Guidelines for Americans, Institute of Medicine DRIs). They are a helpful starting point — not a strict prescription. If you have any health conditions or concerns, check with a doctor or registered dietitian.
          </div>
        </Card>
      )}

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
