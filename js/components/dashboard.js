function getTodayDayIndex() {
  return (new Date().getDay() + 6) % 7; // Monday = 0
}

function Dashboard({ state, setState, navigate }) {
  const dateKey = todayKey();
  const { profile, plans, gamification } = state;
  const dayIndex = getTodayDayIndex();
  const todayPlan = plans.workoutPlan?.schedule?.[dayIndex];
  const targets = plans.dietPlan?.targets;

  const foods = state.logs.food?.[dateKey] || [];
  const consumed = foods.reduce((acc, f) => ({
    calories: acc.calories + f.calories,
    protein: acc.protein + f.protein,
    carbs: acc.carbs + f.carbs,
    fats: acc.fats + f.fats,
    fiber: acc.fiber + f.fiber
  }), { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 });

  const water = state.logs.water?.[dateKey] || 0;
  const workout = state.logs.workouts?.[dateKey];
  const health = calcHealthScore(state, dateKey);

  const challenge = WEEKLY_CHALLENGES.find(c => c.id === gamification.weeklyChallengeId) || pickWeeklyChallenge(0);

  const quickAddWater = () => {
    setState(s => {
      const newWater = (s.logs.water?.[dateKey] || 0) + 1;
      let g = updateStreak(s.gamification, dateKey);
      g = addXP(g, 2);
      const newLogs = { ...s.logs, water: { ...s.logs.water, [dateKey]: newWater } };
      const newState = { ...s, logs: newLogs, gamification: g };
      const badges = checkNewBadges(newState);
      if (badges.length) newState.gamification = { ...g, badges: [...g.badges, ...badges] };
      return newState;
    });
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1 className="text-xl font-bold">Hi {profile.name || 'there'} 👋</h1>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 justify-end">
            <Pill color="amber">🔥 {gamification.streak} day streak</Pill>
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Level {gamification.level} · {gamification.xp}/{xpForLevel(gamification.level)} XP</div>
        </div>
      </div>

      {/* Health score */}
      <Card>
        <div className="flex items-center gap-4">
          <CircularProgress value={health.score} max={100} label={health.score} sublabel="Health Score" color="#22c06a" />
          <div className="flex-1">
            <p className="text-sm text-gray-600 dark:text-gray-300">{healthScoreMessage(health.score)}</p>
            <button onClick={() => navigate('progress')} className="text-xs text-brand-600 dark:text-brand-400 font-medium mt-1">View details →</button>
          </div>
        </div>
      </Card>

      {/* Today's workout */}
      <Card onClick={() => navigate('workout')}>
        <SectionTitle action={<span className="text-xs text-brand-600 dark:text-brand-400">View plan →</span>}>Today's Workout</SectionTitle>
        {todayPlan?.type === 'Rest' || !todayPlan ? (
          <div className="flex items-center gap-3">
            <span className="text-3xl">🛋️</span>
            <div>
              <div className="font-medium">Rest Day</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{todayPlan?.notes || 'Recovery is part of the plan — light activity is great if you feel like it.'}</div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-3xl">🏋️</span>
            <div className="flex-1">
              <div className="font-medium">{todayPlan.type}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{todayPlan.exercises.length} exercises · {plans.workoutPlan.scheme.style}</div>
            </div>
            {workout?.completed ? <Pill color="green">Completed ✓</Pill> : <Pill color="indigo">Not started</Pill>}
          </div>
        )}
      </Card>

      {/* Nutrition snapshot */}
      <Card onClick={() => navigate('diet')}>
        <SectionTitle action={<span className="text-xs text-brand-600 dark:text-brand-400">View plan →</span>}>Nutrition Today</SectionTitle>
        {targets && (
          <>
            <ProgressBar value={consumed.calories} max={targets.calorieTarget} showLabel color="brand" />
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-3">{Math.round(consumed.calories)} / {targets.calorieTarget} kcal</div>
            <div className="grid grid-cols-3 gap-2">
              <StatBox label="Protein" value={`${Math.round(consumed.protein)}g`} sublabel={`/ ${targets.proteinG}g`} />
              <StatBox label="Carbs" value={`${Math.round(consumed.carbs)}g`} sublabel={`/ ${targets.carbG}g`} />
              <StatBox label="Fats" value={`${Math.round(consumed.fats)}g`} sublabel={`/ ${targets.fatG}g`} />
            </div>
          </>
        )}
      </Card>

      {/* Water + quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium">💧 Hydration</span>
            <span className="text-xs text-gray-500">{water} / {targets?.waterCups || 9} cups</span>
          </div>
          <ProgressBar value={water} max={targets?.waterCups || 9} color="indigo" />
          <Button variant="secondary" className="w-full mt-2" onClick={quickAddWater}>+ Add a cup</Button>
        </Card>
        <Card>
          <div className="text-sm font-medium mb-1">🎯 Weekly Challenge</div>
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">{challenge.label}</div>
          <ProgressBar value={gamification.weeklyChallengeProgress} max={challenge.target} color="amber" showLabel />
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" className="w-full" onClick={() => navigate('scanner')}>📷 Scan Food</Button>
        <Button variant="outline" className="w-full" onClick={() => navigate('tracking')}>📝 Log Data</Button>
        <Button variant="outline" className="w-full" onClick={() => navigate('coach')}>🤖 Ask AI Coach</Button>
        <Button variant="outline" className="w-full" onClick={() => navigate('library')}>📚 Exercise Library</Button>
      </div>

      {/* Badges */}
      {gamification.badges.length > 0 && (
        <Card>
          <SectionTitle>Your Badges</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {gamification.badges.map(bid => {
              const b = BADGES.find(x => x.id === bid);
              if (!b) return null;
              return <Pill key={bid} color="green">{b.emoji} {b.name}</Pill>;
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
