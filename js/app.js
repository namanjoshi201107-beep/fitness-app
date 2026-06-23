const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home', icon: '🏠' },
  { id: 'workout', label: 'Workout', icon: '🏋️' },
  { id: 'diet', label: 'Diet', icon: '🥗' },
  { id: 'tracking', label: 'Track', icon: '📝' },
  { id: 'coach', label: 'Coach', icon: '🤖' }
];

const MORE_ITEMS = [
  { id: 'progress', label: 'Progress', icon: '📊' },
  { id: 'library', label: 'Exercise Library', icon: '📚' },
  { id: 'scanner', label: 'Food Scanner', icon: '📷' },
  { id: 'formcheck', label: 'Form Check', icon: '🎥' },
  { id: 'profile', label: 'Profile & Settings', icon: '⚙️' }
];

function getCurrentWeekSeed() {
  return Math.floor(Date.now() / (7 * 86400000));
}

function calcWeeklyChallengeProgress(state, challenge) {
  const weekKeys = dateKeysInRange(7);
  switch (challenge.type) {
    case 'workouts':
      return weekKeys.filter(k => state.logs.workouts?.[k]?.completed && !state.logs.workouts?.[k]?.isRestDay).length;
    case 'water': {
      const goal = state.plans.dietPlan?.targets?.waterCups || 9;
      return weekKeys.filter(k => (state.logs.water?.[k] || 0) >= goal).length;
    }
    case 'foodDays':
      return weekKeys.filter(k => (state.logs.food?.[k] || []).length > 0).length;
    case 'sleep':
      return weekKeys.filter(k => {
        const h = state.logs.sleep?.[k];
        return h !== undefined && h >= 7 && h <= 9;
      }).length;
    case 'exercises': {
      const ids = new Set();
      weekKeys.forEach(k => {
        const w = state.logs.workouts?.[k];
        if (w?.exercises) Object.keys(w.exercises).forEach(id => ids.add(id));
      });
      return ids.size;
    }
    default:
      return 0;
  }
}

function App() {
  const [state, setState] = useState(() => loadState());
  const [page, setPage] = useState('dashboard');
  const [moreOpen, setMoreOpen] = useState(false);

  // Persist on every change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply dark mode class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.settings.darkMode);
  }, [state.settings.darkMode]);

  // Assign / refresh weekly challenge
  useEffect(() => {
    const seed = getCurrentWeekSeed();
    const challenge = pickWeeklyChallenge(seed);
    setState(s => {
      if (s.gamification.weeklyChallengeId === challenge.id && s.gamification._weekSeed === seed) return s;
      return { ...s, gamification: { ...s.gamification, weeklyChallengeId: challenge.id, _weekSeed: seed, weeklyChallengeProgress: calcWeeklyChallengeProgress(s, challenge) } };
    });
  }, [state.logs]);

  const navigate = (p) => { setPage(p); setMoreOpen(false); window.scrollTo({ top: 0 }); };

  const generatePlans = (profile) => {
    const targets = calcNutritionTargets(profile);
    const workoutPlan = generateWorkoutPlan(profile);
    const dietPlan = generateDietPlan(profile, targets);
    setState(s => ({
      ...s,
      onboarded: true,
      profile,
      plans: { workoutPlan, dietPlan, generatedAt: new Date().toISOString() }
    }));
  };

  if (!state.onboarded) {
    return <Onboarding onComplete={generatePlans} />;
  }

  const challenge = WEEKLY_CHALLENGES.find(c => c.id === state.gamification.weeklyChallengeId) || pickWeeklyChallenge(0);
  const displayState = {
    ...state,
    gamification: { ...state.gamification, weeklyChallengeProgress: calcWeeklyChallengeProgress(state, challenge) }
  };

  const pages = {
    dashboard: <Dashboard state={displayState} setState={setState} navigate={navigate} />,
    workout: <WorkoutPlan state={displayState} setState={setState} navigate={navigate} />,
    diet: <DietPlan state={displayState} setState={setState} navigate={navigate} />,
    tracking: <Tracking state={displayState} setState={setState} navigate={navigate} />,
    coach: <AICoach state={displayState} />,
    progress: <Progress state={displayState} />,
    library: <ExerciseLibrary state={displayState} />,
    scanner: <FoodScanner state={displayState} setState={setState} navigate={navigate} />,
    formcheck: <FormCheck />,
    profile: <ProfileSettings state={displayState} setState={setState} onRegeneratePlans={generatePlans} />
  };

  const allNav = [...NAV_ITEMS, ...MORE_ITEMS];
  const activeLabel = allNav.find(n => n.id === page)?.label || '';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-gray-950/80 backdrop-blur border-b border-gray-100 dark:border-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏃‍♀️</span>
          <span className="font-bold text-brand-700 dark:text-brand-400">PeakTeen Fitness</span>
        </div>
        <button onClick={() => setMoreOpen(o => !o)} className="relative px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-sm font-medium scale-tap">
          ⋯ More
        </button>
      </header>

      {/* More menu */}
      {moreOpen && (
        <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setMoreOpen(false)}>
          <div className="absolute top-14 right-4 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 p-2 w-56 fade-in" onClick={e => e.stopPropagation()}>
            {MORE_ITEMS.map(item => (
              <button key={item.id} onClick={() => navigate(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm flex items-center gap-2 scale-tap ${page === item.id ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-400 font-medium' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                <span>{item.icon}</span>{item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-4">
        {!NAV_ITEMS.find(n => n.id === page) && (
          <div className="mb-2">
            <button onClick={() => navigate('dashboard')} className="text-sm text-brand-600 dark:text-brand-400 font-medium">← Back to Home</button>
          </div>
        )}
        {pages[page]}
      </main>

      {/* Bottom nav (mobile) */}
      <nav className="sticky bottom-0 z-30 bg-white/90 dark:bg-gray-950/90 backdrop-blur border-t border-gray-100 dark:border-gray-800 px-2 py-1.5 grid grid-cols-5 gap-1">
        {NAV_ITEMS.map(item => (
          <button key={item.id} onClick={() => navigate(item.id)}
            className={`flex flex-col items-center gap-0.5 py-1.5 rounded-xl text-xs scale-tap ${page === item.id ? 'text-brand-600 dark:text-brand-400 font-semibold' : 'text-gray-500 dark:text-gray-400'}`}>
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
