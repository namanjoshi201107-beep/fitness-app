// Local persistence layer (localStorage). In a production build this would
// be swapped for a cloud database (e.g., Firebase/Supabase) behind the same
// interface — components only call loadState()/saveState().

const STORAGE_KEY = 'peakteen_fitness_state_v1';

function todayKey(date = new Date()) {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function defaultState() {
  return {
    onboarded: false,
    profile: {
      name: '',
      age: 15,
      sex: 'prefer_not_to_say',
      heightCm: 165,
      weightKg: 55,
      fitnessLevel: 'beginner', // beginner | intermediate
      goal: '', // PRIMARY goal (= goals[0]); kept in sync for nutrition/scheme math
      goals: [], // one or more of: weight_loss | weight_gain | muscle | strength | endurance | posture | growth
      muscleFocus: [], // array of MUSCLE_GROUPS ids
      dietType: 'omnivore',
      cuisine: 'american',
      location: 'home', // home | gym | both
      equipment: ['none'],
      dumbbells: [4, 8], // kg weights you own — powers per-exercise load suggestions
      daysPerWeek: 4
    },
    plans: {
      workoutPlan: null,
      dietPlan: null,
      generatedAt: null
    },
    logs: {
      food: {},        // dateKey -> [{id, foodId, name, mealType, calories, protein, carbs, fats, fiber, source}]
      water: {},        // dateKey -> cups (250ml)
      sleep: {},        // dateKey -> hours
      steps: {},        // dateKey -> count
      heartRate: {},    // dateKey -> resting bpm
      weight: {},       // dateKey -> kg
      bodyFat: {},      // dateKey -> percent
      height: {},       // dateKey -> cm
      measurements: {}, // dateKey -> {chest,waist,hips,arms,thighs} cm
      photos: {},       // dateKey -> [dataURLs] (kept small / optional)
      workouts: {}      // dateKey -> { dayIndex, exercises: {exId: {sets:[{reps,weight,done}]}}, completed }
    },
    gamification: {
      xp: 0,
      level: 1,
      streak: 0,
      lastActiveDate: null,
      badges: [],
      weeklyChallengeId: null,
      weeklyChallengeProgress: 0
    },
    settings: {
      darkMode: window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches,
      reminders: {
        workout: true,
        meals: true,
        hydration: true,
        sleep: true,
        workoutTime: '16:00',
        sleepTime: '22:00'
      },
      ai: {
        apiKey: '',                   // your own Anthropic API key (stored only on this device)
        model: 'claude-opus-4-8',     // model used when live mode is on (Opus = most capable)
        webSearch: true               // let the AI look things up on the web
      }
    }
  };
}

function deepMerge(base, override) {
  if (Array.isArray(base)) return override !== undefined ? override : base;
  if (typeof base === 'object' && base !== null) {
    const out = { ...base };
    for (const k of Object.keys(base)) {
      if (override && Object.prototype.hasOwnProperty.call(override, k)) {
        out[k] = deepMerge(base[k], override[k]);
      }
    }
    return out;
  }
  return override !== undefined ? override : base;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return deepMerge(defaultState(), parsed);
  } catch (e) {
    console.warn('Failed to load state, using defaults', e);
    return defaultState();
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save state', e);
  }
}

function getLogValue(state, category, dateKey, fallback) {
  return (state.logs[category] && state.logs[category][dateKey] !== undefined)
    ? state.logs[category][dateKey]
    : fallback;
}

function dateKeysInRange(days) {
  const keys = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    keys.push(todayKey(d));
  }
  return keys;
}

function formatDateLabel(dateKey) {
  const d = new Date(dateKey + 'T00:00:00');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
