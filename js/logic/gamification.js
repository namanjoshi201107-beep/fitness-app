// Gamification: XP/levels, streaks, badges, daily goals, weekly challenges,
// and the daily health score calculation.

const XP_PER_LEVEL = 100;

function xpForLevel(level) {
  return level * XP_PER_LEVEL;
}

function addXP(gamification, amount) {
  const g = { ...gamification, xp: gamification.xp + amount };
  while (g.xp >= xpForLevel(g.level)) {
    g.xp -= xpForLevel(g.level);
    g.level += 1;
  }
  return g;
}

function updateStreak(gamification, dateKey) {
  const g = { ...gamification };
  if (g.lastActiveDate === dateKey) return g; // already counted today
  const yesterday = todayKey(new Date(new Date(dateKey + 'T00:00:00').getTime() - 86400000));
  if (g.lastActiveDate === yesterday) {
    g.streak += 1;
  } else {
    g.streak = 1;
  }
  g.lastActiveDate = dateKey;
  return g;
}

const BADGES = [
  { id: 'first_workout', name: 'First Workout', emoji: '🥇', desc: 'Complete your first workout.' },
  { id: 'streak_3', name: '3-Day Streak', emoji: '🔥', desc: 'Stay active 3 days in a row.' },
  { id: 'streak_7', name: 'Week Warrior', emoji: '🏆', desc: 'Stay active 7 days in a row.' },
  { id: 'streak_30', name: 'Month Master', emoji: '🌟', desc: 'Stay active 30 days in a row.' },
  { id: 'hydration_7', name: 'Hydration Hero', emoji: '💧', desc: 'Hit your water goal 7 times.' },
  { id: 'logger_10', name: 'Food Logger', emoji: '📝', desc: 'Log 10 meals or snacks.' },
  { id: 'level_5', name: 'Level 5', emoji: '⭐', desc: 'Reach level 5.' },
  { id: 'level_10', name: 'Level 10', emoji: '🌠', desc: 'Reach level 10.' },
  { id: 'workouts_10', name: '10 Workouts', emoji: '💪', desc: 'Complete 10 workouts.' },
  { id: 'sleep_7', name: 'Well Rested', emoji: '😴', desc: 'Log 7-9 hours of sleep 5 times.' }
];

function countCompletedWorkouts(logs) {
  return Object.values(logs.workouts || {}).filter(w => w.completed).length;
}

function countWaterGoalHits(state) {
  const goal = state.plans.dietPlan?.targets?.waterCups || 9;
  return Object.values(state.logs.water || {}).filter(c => c >= goal).length;
}

function countFoodLogs(logs) {
  return Object.values(logs.food || {}).reduce((sum, arr) => sum + arr.length, 0);
}

function countGoodSleep(logs) {
  return Object.values(logs.sleep || {}).filter(h => h >= 7 && h <= 9).length;
}

function checkNewBadges(state) {
  const { gamification, logs } = state;
  const have = new Set(gamification.badges);
  const newly = [];

  const checks = {
    first_workout: countCompletedWorkouts(logs) >= 1,
    streak_3: gamification.streak >= 3,
    streak_7: gamification.streak >= 7,
    streak_30: gamification.streak >= 30,
    hydration_7: countWaterGoalHits(state) >= 7,
    logger_10: countFoodLogs(logs) >= 10,
    level_5: gamification.level >= 5,
    level_10: gamification.level >= 10,
    workouts_10: countCompletedWorkouts(logs) >= 10,
    sleep_7: countGoodSleep(logs) >= 5
  };

  BADGES.forEach(b => {
    if (checks[b.id] && !have.has(b.id)) newly.push(b.id);
  });

  return newly;
}

const WEEKLY_CHALLENGES = [
  { id: 'complete_3_workouts', label: 'Complete 3 workouts this week', target: 3, type: 'workouts' },
  { id: 'log_water_5days', label: 'Hit your water goal on 5 days this week', target: 5, type: 'water' },
  { id: 'log_food_5days', label: 'Log your meals on 5 days this week', target: 5, type: 'foodDays' },
  { id: 'sleep_5days', label: 'Get 7-9 hours of sleep on 5 nights this week', target: 5, type: 'sleep' },
  { id: 'try_new_exercise', label: 'Try 3 different exercises from the library this week', target: 3, type: 'exercises' }
];

function pickWeeklyChallenge(seed) {
  return WEEKLY_CHALLENGES[seed % WEEKLY_CHALLENGES.length];
}

// ---------------- Daily health score ----------------
// Weighted composite (0-100): Nutrition 30, Hydration 15, Workout 25, Sleep 20, Activity 10
// Based on general adolescent guidelines: ~8-10h sleep (Sleep Foundation),
// hydration ~8-11 cups (NAM), 60 min activity/day (CDC).

function calcHealthScore(state, dateKey) {
  const targets = state.plans.dietPlan?.targets;
  const foods = state.logs.food?.[dateKey] || [];
  const water = state.logs.water?.[dateKey] || 0;
  const sleep = state.logs.sleep?.[dateKey];
  const steps = state.logs.steps?.[dateKey];
  const workout = state.logs.workouts?.[dateKey];

  const breakdown = [];
  let total = 0;

  // Nutrition (30 pts): based on calorie & protein proximity to target
  let nutritionScore = 0;
  if (targets && foods.length > 0) {
    const consumed = foods.reduce((acc, f) => ({
      calories: acc.calories + f.calories,
      protein: acc.protein + f.protein
    }), { calories: 0, protein: 0 });

    const calRatio = consumed.calories / targets.calorieTarget;
    const calScore = calRatio >= 0.85 && calRatio <= 1.15 ? 18 : Math.max(0, 18 - Math.abs(1 - calRatio) * 40);

    const proteinRatio = consumed.protein / targets.proteinG;
    const proteinScore = proteinRatio >= 0.9 ? 12 : Math.max(0, proteinRatio * 12);

    nutritionScore = Math.round(Math.min(calScore + proteinScore, 30));
    breakdown.push({
      label: 'Nutrition',
      score: nutritionScore,
      max: 30,
      detail: `${Math.round(consumed.calories)} / ${targets.calorieTarget} kcal, ${Math.round(consumed.protein)}g / ${targets.proteinG}g protein`
    });
  } else {
    breakdown.push({ label: 'Nutrition', score: 0, max: 30, detail: 'No food logged yet today.' });
  }
  total += nutritionScore;

  // Hydration (15 pts)
  const waterGoal = targets?.waterCups || 9;
  const hydrationScore = Math.round(Math.min(water / waterGoal, 1) * 15);
  breakdown.push({ label: 'Hydration', score: hydrationScore, max: 15, detail: `${water} / ${waterGoal} cups` });
  total += hydrationScore;

  // Workout (25 pts)
  let workoutScore = 0;
  let workoutDetail = 'No workout logged.';
  if (workout?.completed) {
    workoutScore = 25;
    workoutDetail = 'Workout completed — great job!';
  } else if (workout && Object.keys(workout.exercises || {}).length > 0) {
    workoutScore = 12;
    workoutDetail = 'Workout partially completed.';
  } else if (workout?.isRestDay) {
    workoutScore = 20;
    workoutDetail = 'Scheduled rest day — recovery matters too.';
  }
  breakdown.push({ label: 'Workout', score: workoutScore, max: 25, detail: workoutDetail });
  total += workoutScore;

  // Sleep (20 pts) — 8-10h ideal for teens
  let sleepScore = 0;
  let sleepDetail = 'No sleep logged.';
  if (sleep !== undefined) {
    if (sleep >= 8 && sleep <= 10) { sleepScore = 20; sleepDetail = `${sleep}h — within the recommended 8-10h range.`; }
    else if (sleep >= 7 && sleep < 8) { sleepScore = 15; sleepDetail = `${sleep}h — close to the 8-10h recommendation.`; }
    else if (sleep > 10) { sleepScore = 15; sleepDetail = `${sleep}h — quite long; still restful.`; }
    else { sleepScore = Math.max(0, Math.round((sleep / 8) * 15)); sleepDetail = `${sleep}h — try to get closer to 8-10h.`; }
  }
  breakdown.push({ label: 'Sleep', score: sleepScore, max: 20, detail: sleepDetail });
  total += sleepScore;

  // Activity / steps (10 pts) — 10,000 steps as a common reference target
  let activityScore = 0;
  let activityDetail = 'No step count logged.';
  if (steps !== undefined) {
    activityScore = Math.round(Math.min(steps / 10000, 1) * 10);
    activityDetail = `${steps.toLocaleString()} / 10,000 steps`;
  }
  breakdown.push({ label: 'Activity', score: activityScore, max: 10, detail: activityDetail });
  total += activityScore;

  return { score: Math.round(total), breakdown };
}

function healthScoreMessage(score) {
  if (score >= 85) return "Excellent day! You're hitting your nutrition, activity, and recovery goals consistently.";
  if (score >= 70) return "Solid day overall — a couple of small tweaks could make it even better.";
  if (score >= 50) return "A decent start — try to log your meals, water, and sleep to get a fuller picture and more useful tips.";
  return "Looks like today is light on logged data, or a few areas need attention. Small consistent steps make the biggest difference!";
}
