// Plan generation logic — nutrition targets and workout/diet plan builders.
// Calorie/macro estimates use the Mifflin-St Jeor equation (a widely validated
// BMR formula) with activity multipliers, then apply TEEN SAFETY FLOORS so
// recommendations never drop below levels considered safe for adolescent growth
// (Dietary Guidelines for Americans; Institute of Medicine DRIs).

const GOALS = [
  { id: 'weight_loss', label: 'Losing weight', emoji: '⚖️', desc: 'Gradual, sustainable fat loss while preserving muscle and energy for growth.' },
  { id: 'weight_gain', label: 'Gaining weight', emoji: '📈', desc: 'Healthy weight gain through a modest surplus and resistance training.' },
  { id: 'muscle', label: 'Building muscle', emoji: '💪', desc: 'Build strength and muscle with progressive, technique-first training.' },
  { id: 'strength', label: 'Getting stronger', emoji: '🏋️', desc: 'Improve strength safely with controlled progression.' },
  { id: 'endurance', label: 'Improving endurance/fitness', emoji: '🏃', desc: 'Build cardiovascular fitness and stamina.' },
  { id: 'posture', label: 'Improving posture & flexibility', emoji: '🧘', desc: 'Counteract sitting/screen time with mobility and postural strength.' },
  { id: 'growth', label: 'Supporting healthy growth & development', emoji: '🌱', desc: 'Balanced, well-rounded routine supporting overall teenage development.' }
];

const LOCATIONS = [
  { id: 'home', label: 'Home' },
  { id: 'gym', label: 'Gym' },
  { id: 'both', label: 'Both' }
];

const EQUIPMENT_OPTIONS = [
  { id: 'none', label: 'No equipment (bodyweight only)' },
  { id: 'dumbbells', label: 'Dumbbells' },
  { id: 'bands', label: 'Resistance bands' },
  { id: 'bench', label: 'Bench' },
  { id: 'pull-up bar', label: 'Pull-up bar' }
];

// Normalize the (possibly multi-select) goal field. Older saved profiles and
// any single-goal callers use profile.goal; the onboarding/profile UI now also
// stores profile.goals (an array). The FIRST goal is the "primary" one that
// drives calorie direction; the full list broadens workout focus & protein.
function getGoalsList(profile) {
  if (profile.goals && profile.goals.length) return profile.goals;
  if (profile.goal) return [profile.goal];
  return ['growth'];
}

function getPrimaryGoal(profile) {
  return getGoalsList(profile)[0];
}

// ---------------- Nutrition target calculation ----------------

function calcBMR(profile) {
  const { weightKg, heightCm, age, sex } = profile;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (sex === 'male') return base + 5;
  if (sex === 'female') return base - 161;
  return base - 78; // average offset if not specified
}

function activityMultiplier(profile) {
  // Teens are encouraged to be active daily; use a moderately active baseline,
  // nudged by fitness level / goal.
  if (getGoalsList(profile).includes('endurance')) return 1.65;
  if (profile.fitnessLevel === 'intermediate') return 1.6;
  return 1.5;
}

function calorieFloor(profile) {
  // Conservative floors based on Dietary Guidelines for Americans estimated
  // energy needs for moderately active adolescents — never recommend below this.
  if (profile.sex === 'male') return profile.age <= 13 ? 1800 : 2000;
  if (profile.sex === 'female') return profile.age <= 13 ? 1600 : 1800;
  return 1700;
}

function calcNutritionTargets(profile) {
  const bmr = calcBMR(profile);
  const tdee = bmr * activityMultiplier(profile);
  const floor = calorieFloor(profile);

  const goals = getGoalsList(profile);
  const primaryGoal = goals[0];

  // Calorie direction follows the PRIMARY goal only — you can't be in a surplus
  // and a deficit at once, so the first pick decides whether we add or subtract.
  let calorieTarget;
  switch (primaryGoal) {
    case 'weight_loss':
      calorieTarget = tdee - 400;
      break;
    case 'weight_gain':
    case 'muscle':
      calorieTarget = tdee + 400;
      break;
    case 'strength':
      calorieTarget = tdee + 200;
      break;
    default:
      calorieTarget = tdee;
  }
  calorieTarget = Math.max(calorieTarget, floor);
  calorieTarget = Math.round(calorieTarget / 10) * 10;

  // Protein target (g/kg body weight) — within ranges supported by sports
  // nutrition research for active adolescents (1.0-1.7 g/kg). We honor ANY
  // selected goal: a muscle/strength/gain goal (even as a secondary pick, e.g.
  // weight loss + build muscle = recomposition) warrants higher protein.
  let proteinPerKg;
  if (goals.some(g => g === 'muscle' || g === 'weight_gain' || g === 'strength')) {
    proteinPerKg = 1.6;
  } else if (goals.includes('weight_loss')) {
    proteinPerKg = 1.5; // higher protein helps preserve muscle during a deficit
  } else {
    proteinPerKg = 1.2;
  }
  const proteinG = Math.round(profile.weightKg * proteinPerKg);
  const proteinCal = proteinG * 4;

  // Fat: ~28% of calories (within 25-35% AMDR for adolescents)
  const fatCal = calorieTarget * 0.28;
  const fatG = Math.round(fatCal / 9);

  // Carbs: remainder
  const carbCal = Math.max(calorieTarget - proteinCal - fatCal, 0);
  const carbG = Math.round(carbCal / 4);

  // Fiber: "age + 5" rule of thumb, capped to adult range ~25-34g
  const fiberG = Math.min(Math.max(profile.age + 5, 20), 34);

  // Water: ~ guideline 8-11 cups/day baseline, nudge up slightly for higher activity/larger body
  let waterCups = 9;
  if (profile.weightKg > 65) waterCups += 1;
  if (getGoalsList(profile).includes('endurance') || profile.fitnessLevel === 'intermediate') waterCups += 1;
  waterCups = Math.min(waterCups, 12);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calorieTarget,
    proteinG,
    carbG,
    fatG,
    fiberG,
    waterCups
  };
}

// ---------------- Workout plan generation ----------------

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Sets/reps/rest scheme per goal — kept in teen-safe ranges (higher reps,
// moderate rest, technique-first). NSCA guidance supports supervised,
// progressive resistance training for adolescents using these kinds of ranges.
const GOAL_SCHEMES = {
  weight_loss: { sets: 3, reps: '12-15', rest: 30, cardioMinutes: 15, style: 'Full-body circuit + cardio finisher' },
  weight_gain: { sets: 4, reps: '8-12', rest: 75, cardioMinutes: 5, style: 'Split resistance training, higher volume' },
  muscle: { sets: 4, reps: '8-12', rest: 75, cardioMinutes: 5, style: 'Split resistance training for hypertrophy' },
  strength: { sets: 3, reps: '6-8', rest: 90, cardioMinutes: 5, style: 'Controlled strength-focused training' },
  endurance: { sets: 3, reps: '15-20', rest: 25, cardioMinutes: 20, style: 'Cardio-dominant with light circuits' },
  posture: { sets: 3, reps: '12-15', rest: 30, cardioMinutes: 5, style: 'Mobility, posture & core focus' },
  growth: { sets: 3, reps: '10-12', rest: 45, cardioMinutes: 10, style: 'Balanced full-body routine' }
};

// Default focus categories per goal if user didn't pick muscle groups
const GOAL_DEFAULT_FOCUS = {
  weight_loss: ['legs', 'core', 'chest', 'back', 'cardio'],
  weight_gain: ['legs', 'chest', 'back', 'shoulders', 'arms'],
  muscle: ['legs', 'chest', 'back', 'shoulders', 'arms', 'core'],
  strength: ['legs', 'chest', 'back', 'shoulders'],
  endurance: ['cardio', 'legs', 'core'],
  posture: ['back', 'core', 'mobility', 'shoulders'],
  growth: ['legs', 'chest', 'back', 'shoulders', 'arms', 'core', 'mobility']
};

// Multi-day split templates (lists of focus-category arrays), chosen by daysPerWeek
function buildSplits(daysPerWeek, focusCategories) {
  // Always ensure at least 'cardio' & 'mobility' get periodic coverage
  const cats = focusCategories.length ? focusCategories : ['legs', 'chest', 'back', 'core'];

  if (daysPerWeek <= 2) {
    return [cats, cats]; // full body both days, rest handles the rest
  }
  if (daysPerWeek === 3) {
    return [cats, cats, cats]; // full body 3x
  }
  if (daysPerWeek === 4) {
    const half = Math.ceil(cats.length / 2);
    const a = cats.slice(0, half) || cats;
    const b = cats.slice(half).length ? cats.slice(half) : cats;
    return [a, b, a, b];
  }
  // 5-6 days: rotate single/double categories
  const out = [];
  for (let i = 0; i < daysPerWeek; i++) {
    out.push([cats[i % cats.length], cats[(i + 1) % cats.length]]);
  }
  return out;
}

function seededPick(arr, seed, count) {
  if (!arr.length) return [];
  const out = [];
  const used = new Set();
  let i = seed;
  while (out.length < count && used.size < arr.length) {
    const idx = i % arr.length;
    if (!used.has(idx)) {
      out.push(arr[idx]);
      used.add(idx);
    }
    i++;
  }
  return out;
}

function generateWorkoutPlan(profile) {
  const goals = getGoalsList(profile);
  const primaryGoal = goals[0];
  // Primary goal sets the sets/reps/rest style; the full goal list widens the
  // default muscle coverage so multiple goals each get represented in the split.
  const scheme = GOAL_SCHEMES[primaryGoal] || GOAL_SCHEMES.growth;
  const defaultFocus = Array.from(new Set(goals.flatMap(g => GOAL_DEFAULT_FOCUS[g] || [])));
  const focus = (profile.muscleFocus && profile.muscleFocus.length)
    ? profile.muscleFocus
    : (defaultFocus.length ? defaultFocus : GOAL_DEFAULT_FOCUS.growth);

  const equipment = profile.location === 'gym' || profile.location === 'both'
    ? Array.from(new Set([...profile.equipment, 'dumbbells', 'bench', 'pull-up bar', 'bands']))
    : profile.equipment;

  const availableExercises = exercisesForEquipment(equipment).filter(e =>
    profile.fitnessLevel === 'beginner' ? true : true // both levels can use full list; modifications handle difficulty
  );

  const daysPerWeek = Math.min(Math.max(profile.daysPerWeek || 4, 2), 6);
  const splits = buildSplits(daysPerWeek, focus);

  // Distribute training days across the week, spreading rest days out
  const trainingDayIndices = [];
  const spacing = 7 / daysPerWeek;
  for (let i = 0; i < daysPerWeek; i++) {
    trainingDayIndices.push(Math.round(i * spacing) % 7);
  }
  const uniqueDayIndices = Array.from(new Set(trainingDayIndices)).slice(0, daysPerWeek);
  while (uniqueDayIndices.length < daysPerWeek) {
    for (let d = 0; d < 7 && uniqueDayIndices.length < daysPerWeek; d++) {
      if (!uniqueDayIndices.includes(d)) uniqueDayIndices.push(d);
    }
  }

  const schedule = WEEKDAYS.map((day, idx) => ({
    day, dayIndex: idx, type: 'Rest', focus: [], exercises: [], warmup: [], cooldown: []
  }));

  uniqueDayIndices.sort((a, b) => a - b).forEach((dayIdx, splitIdx) => {
    const cats = splits[splitIdx % splits.length];
    const exercisesForDay = [];
    cats.forEach((cat, catIdx) => {
      const pool = availableExercises.filter(e => e.category === cat);
      const count = cats.length === 1 ? 4 : (catIdx === 0 ? 2 : 2);
      const picks = seededPick(pool, splitIdx + catIdx, Math.min(count, pool.length));
      picks.forEach(ex => {
        exercisesForDay.push({
          exerciseId: ex.id,
          sets: scheme.sets,
          reps: scheme.reps,
          restSeconds: scheme.rest
        });
      });
    });

    // Add a cardio finisher for relevant goals
    if (scheme.cardioMinutes && cats[0] !== 'cardio') {
      const cardioPool = availableExercises.filter(e => e.category === 'cardio');
      const cardioPick = seededPick(cardioPool, splitIdx, 1)[0];
      if (cardioPick) {
        exercisesForDay.push({
          exerciseId: cardioPick.id,
          sets: 1,
          reps: `${scheme.cardioMinutes} min`,
          restSeconds: 0,
          isCardioFinisher: true
        });
      }
    }

    schedule[dayIdx] = {
      day: WEEKDAYS[dayIdx],
      dayIndex: dayIdx,
      type: cats.map(c => MUSCLE_GROUPS.find(m => m.id === c)?.label || c).join(' + '),
      focus: cats,
      exercises: exercisesForDay,
      warmup: ['5 minutes light cardio (jog, jumping jacks, or brisk walk)', 'Dynamic stretches / Cat-Cow for the muscles you\'ll train'],
      cooldown: ['5 minutes walking to bring heart rate down', '5-10 minutes static stretching of worked muscles']
    };
  });

  // Fill rest days with optional light activity / mobility note
  schedule.forEach(d => {
    if (d.type === 'Rest') {
      d.exercises = [];
      d.notes = 'Rest day — light activity (walk, stretch, casual sport) is great, but let your muscles recover from training.';
    }
  });

  return {
    daysPerWeek,
    scheme,
    schedule,
    generalNotes: [
      'Always warm up for 5 minutes before training and cool down with stretching afterward.',
      'Focus on controlled, full range-of-motion reps — quality over quantity, especially as a beginner.',
      'Increase difficulty gradually (progressive overload): add reps first, then sets, then small amounts of weight only once form is consistent.',
      'If something causes joint pain (not muscle fatigue), stop and modify or skip it.'
    ]
  };
}

// ---------------- Diet plan generation ----------------

const INGREDIENT_CATEGORY_MAP = {
  produce: ['vegetable', 'banana', 'berries', 'fruit', 'apple', 'avocado', 'cucumber', 'tomato', 'spinach', 'broccoli', 'pepper', 'salad', 'jicama', 'carrot', 'orange', 'papaya', 'pomegranate', 'bok choy', 'basil'],
  protein: ['chicken', 'fish', 'salmon', 'shrimp', 'egg', 'tofu', 'paneer', 'beef', 'turkey', 'lentil', 'bean', 'chickpea', 'chana', 'rajma', 'edamame', 'yogurt', 'curd', 'cheese', 'ricotta', 'mozzarella', 'labneh'],
  grains: ['rice', 'oats', 'bread', 'pasta', 'roti', 'pita', 'tortilla', 'quinoa', 'orzo', 'granola', 'crackers', 'rice cakes', 'congee', 'poha', 'bun', 'bao'],
  pantry: ['hummus', 'tahini', 'honey', 'peanut butter', 'almonds', 'nuts', 'olive oil', 'dates', 'soy milk', 'almond milk', 'salsa', 'guacamole']
};

function categorizeIngredientWord(name) {
  const lower = name.toLowerCase();
  for (const [cat, words] of Object.entries(INGREDIENT_CATEGORY_MAP)) {
    if (words.some(w => lower.includes(w))) return cat;
  }
  return 'other';
}

function pickClosestByCalories(pool, targetCal, seed) {
  if (!pool.length) return null;
  const sorted = [...pool].sort((a, b) => Math.abs(a.calories - targetCal) - Math.abs(b.calories - targetCal));
  const top = sorted.slice(0, Math.min(3, sorted.length));
  return top[seed % top.length];
}

function generateDietPlan(profile, targets) {
  const { cuisine, dietType } = profile;
  const allocations = { breakfast: 0.25, lunch: 0.32, dinner: 0.32, snack: 0.11 };

  const days = WEEKDAYS.map((day, dayIdx) => {
    const meals = {};
    const totals = { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0 };

    ['breakfast', 'lunch', 'dinner'].forEach(mealType => {
      const pool = foodsFor(cuisine, dietType, mealType);
      const fallbackPool = pool.length ? pool : foodsFor('american', dietType, mealType);
      const target = targets.calorieTarget * allocations[mealType];
      const item = pickClosestByCalories(fallbackPool, target, dayIdx + mealType.length);
      meals[mealType] = item ? [item] : [];
      if (item) {
        totals.calories += item.calories;
        totals.protein += item.protein;
        totals.carbs += item.carbs;
        totals.fats += item.fats;
        totals.fiber += item.fiber;
      }
    });

    // 1-2 snacks depending on remaining calories
    const snackPool = foodsFor(cuisine, dietType, 'snack');
    const fallbackSnackPool = snackPool.length ? snackPool : foodsFor('american', dietType, 'snack');
    const snackTarget = targets.calorieTarget * allocations.snack;
    const snacks = [];
    const snack1 = pickClosestByCalories(fallbackSnackPool, snackTarget, dayIdx);
    if (snack1) snacks.push(snack1);
    const remaining = targets.calorieTarget - (totals.calories + (snack1?.calories || 0));
    if (remaining > 150) {
      const snack2 = pickClosestByCalories(fallbackSnackPool.filter(f => f.id !== snack1?.id), remaining, dayIdx + 3);
      if (snack2) snacks.push(snack2);
    }
    meals.snacks = snacks;
    snacks.forEach(item => {
      totals.calories += item.calories;
      totals.protein += item.protein;
      totals.carbs += item.carbs;
      totals.fats += item.fats;
      totals.fiber += item.fiber;
    });

    return { day, meals, totals };
  });

  // Grocery list: aggregate ingredient keywords across all meals
  const groceryMap = {}; // category -> Set of words
  days.forEach(d => {
    Object.values(d.meals).flat().forEach(item => {
      const words = item.name.toLowerCase()
        .replace(/[(),]/g, '')
        .split(/\s+/);
      const fullName = item.name.toLowerCase();
      Object.entries(INGREDIENT_CATEGORY_MAP).forEach(([cat, keywords]) => {
        keywords.forEach(kw => {
          if (fullName.includes(kw)) {
            groceryMap[cat] = groceryMap[cat] || new Set();
            groceryMap[cat].add(kw.replace(/\b\w/g, c => c.toUpperCase()));
          }
        });
      });
    });
  });
  const groceryList = Object.entries(groceryMap).map(([category, items]) => ({
    category: category.charAt(0).toUpperCase() + category.slice(1),
    items: Array.from(items).sort()
  }));

  return {
    targets,
    days,
    groceryList,
    tips: [
      'Portion sizes are estimates — listen to your hunger and fullness cues rather than eating to an exact number.',
      'Try to eat something containing protein at each meal to help reach your daily target.',
      `Aim for about ${targets.waterCups} cups (~${targets.waterCups * 250}ml) of water spread through the day.`,
      'These meals are suggestions — swapping similar foods (e.g., another fruit, another whole grain) is totally fine.'
    ]
  };
}
