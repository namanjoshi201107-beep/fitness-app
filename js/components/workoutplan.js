// Exercises where holding a dumbbell is a safe, natural way to add load,
// tagged by how heavy they generally tolerate (big compound = 'heavy').
const DUMBBELL_LOADABLE = {
  'dumbbell-bench-press': 'heavy',
  'bodyweight-squat': 'heavy',
  'lunge': 'heavy',
  'glute-bridge': 'heavy',
  'calf-raise': 'heavy',
  'bicep-curl-dumbbell': 'light'
};

// Suggest a starting weight from the dumbbells the user actually owns.
function suggestDumbbellLoad(exercise, ex, profile) {
  const weights = (profile.dumbbells || []).map(Number).filter(w => w > 0).sort((a, b) => a - b);
  if (!weights.length) return null;
  const tier = DUMBBELL_LOADABLE[exercise.id];
  if (!tier) return null; // not a dumbbell-loadable move
  const repsLow = parseInt(String(ex.reps), 10) || 12;
  let heavy = tier === 'heavy';
  if (repsLow <= 8) heavy = true;    // low-rep strength work → heavier end
  if (repsLow >= 15) heavy = false;  // high-rep endurance work → lighter end
  const chosen = heavy ? weights[weights.length - 1] : weights[0];
  return { chosen, weights };
}

function getLastWeightUsed(state, exerciseId, beforeDateKey) {
  const entries = Object.entries(state.logs.workouts || {})
    .filter(([d, w]) => d < beforeDateKey && w.exercises && w.exercises[exerciseId])
    .sort((a, b) => b[0].localeCompare(a[0]));
  for (const [, w] of entries) {
    const sets = w.exercises[exerciseId].sets || [];
    const withWeight = sets.filter(s => s.weight > 0);
    if (withWeight.length) return Math.max(...withWeight.map(s => s.weight));
  }
  return null;
}

function WorkoutPlan({ state, setState, navigate }) {
  const plan = state.plans.workoutPlan;
  const dateKey = todayKey();
  const todayIdx = getTodayDayIndex();
  const [selectedDay, setSelectedDay] = useState(todayIdx);
  const [detailExercise, setDetailExercise] = useState(null);
  const [toast, setToast] = useState(null);

  if (!plan) return <EmptyState title="No workout plan yet" subtitle="Complete onboarding to generate your plan." />;

  const day = plan.schedule[selectedDay];
  const isToday = selectedDay === todayIdx;
  const workoutLog = state.logs.workouts?.[dateKey] || { dayIndex: todayIdx, exercises: {}, completed: false };

  const ensureExerciseLog = (exerciseId, setsCount) => {
    if (workoutLog.exercises[exerciseId]) return workoutLog.exercises[exerciseId];
    return { sets: Array.from({ length: setsCount }, () => ({ reps: '', weight: 0, done: false })) };
  };

  const updateSet = (exerciseId, setsCount, setIdx, patch) => {
    setState(s => {
      const log = s.logs.workouts?.[dateKey] || { dayIndex: todayIdx, exercises: {}, completed: false };
      const exLog = log.exercises[exerciseId] || { sets: Array.from({ length: setsCount }, () => ({ reps: '', weight: 0, done: false })) };
      const newSets = exLog.sets.map((set, i) => i === setIdx ? { ...set, ...patch } : set);
      const newLog = { ...log, exercises: { ...log.exercises, [exerciseId]: { ...exLog, sets: newSets } } };
      return { ...s, logs: { ...s.logs, workouts: { ...s.logs.workouts, [dateKey]: newLog } } };
    });
  };

  const completeWorkout = () => {
    setState(s => {
      const log = s.logs.workouts?.[dateKey] || { dayIndex: todayIdx, exercises: {}, completed: false };
      const newLog = { ...log, completed: true, isRestDay: day.type === 'Rest' };
      let g = updateStreak(s.gamification, dateKey);
      g = addXP(g, 50);
      let challengeProgress = s.gamification.weeklyChallengeProgress;
      if (s.gamification.weeklyChallengeId === 'complete_3_workouts') challengeProgress += 1;
      g = { ...g, weeklyChallengeProgress: challengeProgress };
      const newState = {
        ...s,
        logs: { ...s.logs, workouts: { ...s.logs.workouts, [dateKey]: newLog } },
        gamification: g
      };
      const badges = checkNewBadges(newState);
      if (badges.length) newState.gamification = { ...g, badges: [...g.badges, ...badges] };
      return newState;
    });
    setToast('Workout logged! +50 XP 🎉');
  };

  const markRestDone = () => {
    setState(s => {
      const newLog = { dayIndex: todayIdx, exercises: {}, completed: true, isRestDay: true };
      let g = updateStreak(s.gamification, dateKey);
      g = addXP(g, 10);
      return { ...s, logs: { ...s.logs, workouts: { ...s.logs.workouts, [dateKey]: newLog } }, gamification: g };
    });
    setToast('Nice — recovery counted for today! +10 XP');
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-xl font-bold">Workout Plan</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{plan.scheme.style} · {plan.daysPerWeek} days/week</p>
      </div>

      <Tabs
        tabs={plan.schedule.map((d, i) => ({ id: i, label: d.day.slice(0, 3) + (i === todayIdx ? ' •' : '') }))}
        active={selectedDay}
        onChange={setSelectedDay}
      />

      <Card>
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="font-bold text-lg">{day.day}{isToday && <span className="text-brand-600 dark:text-brand-400"> (Today)</span>}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{day.type}</p>
          </div>
          {isToday && (
            workoutLog.completed
              ? <Pill color="green">Completed ✓</Pill>
              : day.type === 'Rest'
                ? <Button onClick={markRestDone}>Mark recovery done</Button>
                : <Button onClick={completeWorkout}>Complete workout</Button>
          )}
        </div>

        {day.type === 'Rest' ? (
          <div className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
            🛋️ {day.notes}
          </div>
        ) : (
          <>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-3 space-y-1">
              <div><strong>Warm-up:</strong> {day.warmup.join('; ')}</div>
            </div>
            <div className="space-y-3">
              {day.exercises.map((ex, idx) => {
                const exercise = getExerciseById(ex.exerciseId);
                if (!exercise) return null;
                const lastWeight = getLastWeightUsed(state, ex.exerciseId, dateKey);
                const dbSuggest = suggestDumbbellLoad(exercise, ex, state.profile);
                const exLog = ensureExerciseLog(ex.exerciseId, ex.sets);
                return (
                  <div key={idx} className="border border-gray-100 dark:border-gray-800 rounded-xl p-3">
                    <div className="flex items-start justify-between gap-2">
                      <button className="text-left flex-1" onClick={() => setDetailExercise(exercise)}>
                        <div className="font-medium text-sm">{exercise.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {ex.isCardioFinisher
                            ? `${ex.reps} (cardio finisher)`
                            : <><strong className="text-gray-700 dark:text-gray-200">{ex.sets} sets × {ex.reps} reps</strong> · rest {ex.restSeconds}s</>}
                        </div>
                      </button>
                      <button onClick={() => setDetailExercise(exercise)} className="text-xs text-brand-600 dark:text-brand-400 whitespace-nowrap">Details →</button>
                    </div>
                    {dbSuggest && (
                      <div className="text-[11px] text-brand-700 dark:text-brand-400 mt-1 bg-brand-50 dark:bg-brand-900/20 rounded-lg px-2 py-1">
                        🏋️ Suggested: <strong>{dbSuggest.chosen} kg</strong> dumbbell{dbSuggest.weights.length > 1 ? ` (from your ${dbSuggest.weights.join(' & ')} kg set)` : ''} — choose the weight that lets you finish all reps with 1–2 left in the tank and clean form.
                      </div>
                    )}
                    {lastWeight !== null && (
                      <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-1">💡 Last time you used ~{lastWeight}kg. If all sets felt easy with great form, try the same or +1-2kg.</div>
                    )}
                    {isToday && !ex.isCardioFinisher && (
                      <div className="mt-2 space-y-1.5">
                        {exLog.sets.map((set, si) => (
                          <div key={si} className="flex items-center gap-2 text-xs">
                            <span className="w-12 text-gray-500">Set {si + 1}</span>
                            <input type="number" placeholder="reps" value={set.reps}
                              onChange={e => updateSet(ex.exerciseId, ex.sets, si, { reps: e.target.value })}
                              className="w-16 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg px-2 py-1" />
                            <input type="number" placeholder={dbSuggest ? `${dbSuggest.chosen}kg` : 'kg'} value={set.weight || ''}
                              onChange={e => updateSet(ex.exerciseId, ex.sets, si, { weight: parseFloat(e.target.value) || 0 })}
                              className="w-16 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg px-2 py-1" />
                            <label className="flex items-center gap-1 ml-auto">
                              <input type="checkbox" checked={set.done} onChange={e => updateSet(ex.exerciseId, ex.sets, si, { done: e.target.checked })} />
                              Done
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-3"><strong>Cool-down:</strong> {day.cooldown.join('; ')}</div>
          </>
        )}
      </Card>

      <Card>
        <SectionTitle>Plan Notes</SectionTitle>
        <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1 list-disc pl-5">
          {plan.generalNotes.map((n, i) => <li key={i}>{n}</li>)}
        </ul>
      </Card>

      {detailExercise && (
        <ExerciseDetailModal exercise={detailExercise} onClose={() => setDetailExercise(null)} />
      )}
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
