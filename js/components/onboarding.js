function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({
    name: '',
    age: 15,
    sex: 'prefer_not_to_say',
    heightCm: 165,
    weightKg: 55,
    fitnessLevel: 'beginner',
    goal: '',
    goals: [],
    muscleFocus: [],
    dietType: 'omnivore',
    cuisine: 'american',
    location: 'home',
    equipment: ['none'],
    dumbbells: [4, 8],
    daysPerWeek: 4
  });
  const [newDumbbell, setNewDumbbell] = useState('');

  const addDumbbell = () => {
    const w = parseFloat(newDumbbell);
    if (!w || w <= 0) return;
    setProfile(p => ({ ...p, dumbbells: Array.from(new Set([...(p.dumbbells || []), w])).sort((a, b) => a - b) }));
    setNewDumbbell('');
  };
  const removeDumbbell = (w) => setProfile(p => ({ ...p, dumbbells: (p.dumbbells || []).filter(x => x !== w) }));

  const update = (patch) => setProfile(p => ({ ...p, ...patch }));
  const toggleArrayValue = (key, value) => {
    setProfile(p => {
      const arr = p[key].includes(value) ? p[key].filter(v => v !== value) : [...p[key], value];
      return { ...p, [key]: arr };
    });
  };
  // Goals are multi-select. The first chosen goal is the "primary" one and is
  // mirrored into profile.goal, which drives calorie direction & rep scheme.
  const toggleGoal = (value) => {
    setProfile(p => {
      const goals = p.goals.includes(value) ? p.goals.filter(v => v !== value) : [...p.goals, value];
      return { ...p, goals, goal: goals[0] || '' };
    });
  };

  const steps = [
    'welcome', 'about', 'goal', 'focus', 'level', 'location', 'frequency', 'diet', 'review'
  ];
  const stepId = steps[step];

  const canNext = () => {
    switch (stepId) {
      case 'about': return profile.name.trim().length > 0 && profile.age >= 13 && profile.age <= 17;
      case 'goal': return profile.goals.length > 0;
      case 'location': return profile.equipment.length > 0;
      default: return true;
    }
  };

  const next = () => setStep(s => Math.min(s + 1, steps.length - 1));
  const back = () => setStep(s => Math.max(s - 1, 0));

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-gradient-to-b from-brand-50 to-white dark:from-gray-950 dark:to-gray-950">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🏃‍♀️</div>
          <h1 className="text-2xl font-bold text-brand-700 dark:text-brand-400">PeakTeen Fitness</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">A safe, age-appropriate fitness & nutrition companion built for teens.</p>
        </div>

        {/* progress dots */}
        <div className="flex items-center justify-center gap-1.5 mb-6">
          {steps.map((s, i) => (
            <div key={s} className={`h-1.5 rounded-full transition-all ${i === step ? 'w-6 bg-brand-600' : i < step ? 'w-2.5 bg-brand-300' : 'w-2.5 bg-gray-200 dark:bg-gray-700'}`} />
          ))}
        </div>

        <Card className="fade-in">
          {stepId === 'welcome' && (
            <div className="text-center py-4">
              <div className="text-5xl mb-3">👋</div>
              <h2 className="text-xl font-bold mb-2">Welcome!</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Let's set up your personalized profile. We'll ask a few quick questions about you,
                your goals, and your preferences so we can build a workout and nutrition plan that's
                right for <span className="font-semibold">you</span>.
              </p>
              <div className="bg-brand-50 dark:bg-brand-900/20 rounded-xl p-3 text-xs text-brand-800 dark:text-brand-300 text-left">
                <strong>A quick note on safety:</strong> Because you're a teenager, everything in this app —
                workouts, calorie targets, and advice — is designed with safe, evidence-based guidelines for
                healthy teen development. This app is educational and does not replace advice from a doctor,
                parent/guardian, or registered dietitian.
              </div>
            </div>
          )}

          {stepId === 'about' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Tell us about you</h2>
              <div>
                <label className="text-sm font-medium block mb-1">What's your name?</label>
                <input value={profile.name} onChange={e => update({ name: e.target.value })}
                  placeholder="Your name"
                  className="w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Age (13-17)</label>
                <NumberInput value={profile.age} onChange={v => update({ age: Math.min(17, Math.max(13, v)) })} min={13} max={17} suffix="years" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Sex (used only for nutrition calculations)</label>
                <div className="grid grid-cols-3 gap-2">
                  {[['male', 'Male'], ['female', 'Female'], ['prefer_not_to_say', 'Prefer not to say']].map(([v, l]) => (
                    <button key={v} onClick={() => update({ sex: v })}
                      className={`py-2 rounded-xl text-sm border scale-tap ${profile.sex === v ? 'bg-brand-600 text-white border-brand-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'}`}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium block mb-1">Height (cm)</label>
                  <NumberInput value={profile.heightCm} onChange={v => update({ heightCm: Math.max(100, v) })} min={100} max={220} step={1} suffix="cm" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Weight (kg)</label>
                  <NumberInput value={profile.weightKg} onChange={v => update({ weightKg: Math.max(25, v) })} min={25} max={150} step={0.5} suffix="kg" />
                </div>
              </div>
            </div>
          )}

          {stepId === 'goal' && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold">What are your fitness goals?</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Pick one or more. Your <span className="font-semibold">first choice is your primary goal</span> — it sets the direction of your calorie target, while every pick shapes your workout. You can change these anytime.</p>
              <div className="grid grid-cols-1 gap-2">
                {GOALS.map(g => {
                  const selected = profile.goals.includes(g.id);
                  const isPrimary = profile.goals[0] === g.id;
                  return (
                    <button key={g.id} onClick={() => toggleGoal(g.id)}
                      className={`text-left p-3 rounded-xl border flex items-start gap-3 scale-tap ${selected ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                      <span className="text-2xl">{g.emoji}</span>
                      <div className="flex-1">
                        <div className="font-medium text-sm flex items-center gap-2">
                          {g.label}
                          {isPrimary && <span className="text-[10px] font-semibold uppercase tracking-wide bg-brand-600 text-white rounded-full px-1.5 py-0.5">Primary</span>}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{g.desc}</div>
                      </div>
                      <span className={`mt-0.5 text-lg ${selected ? 'text-brand-600 dark:text-brand-400' : 'text-gray-300 dark:text-gray-600'}`}>{selected ? '☑' : '☐'}</span>
                    </button>
                  );
                })}
              </div>
              {profile.goals.includes('weight_loss') && profile.goals.includes('weight_gain') && (
                <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-xs rounded-xl p-3">
                  ⚠️ Losing and gaining weight pull in opposite directions, so we'll follow your <span className="font-semibold">primary goal</span> ({GOALS.find(g => g.id === profile.goals[0])?.label}) for your calorie target. Tip: pairing “losing weight” with “building muscle” is a great recomposition combo.
                </div>
              )}
            </div>
          )}

          {stepId === 'focus' && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold">Any muscle groups you'd like to focus on?</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">Optional — leave blank for a balanced, full-body plan tailored to your goal.</p>
              <div className="grid grid-cols-2 gap-2">
                {MUSCLE_GROUPS.filter(m => m.id !== 'mobility').map(m => (
                  <button key={m.id} onClick={() => toggleArrayValue('muscleFocus', m.id)}
                    className={`p-3 rounded-xl border flex items-center gap-2 scale-tap ${profile.muscleFocus.includes(m.id) ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                    <span className="text-xl">{m.emoji}</span>
                    <span className="text-sm font-medium">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {stepId === 'level' && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold">What's your fitness experience?</h2>
              <div className="space-y-2">
                <button onClick={() => update({ fitnessLevel: 'beginner' })}
                  className={`w-full text-left p-3 rounded-xl border scale-tap ${profile.fitnessLevel === 'beginner' ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                  <div className="font-medium text-sm">🌱 Beginner</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">New to structured exercise, or getting back into it.</div>
                </button>
                <button onClick={() => update({ fitnessLevel: 'intermediate' })}
                  className={`w-full text-left p-3 rounded-xl border scale-tap ${profile.fitnessLevel === 'intermediate' ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                  <div className="font-medium text-sm">🚀 Intermediate</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Exercise regularly (3+ months) and comfortable with basic movements.</div>
                </button>
              </div>
            </div>
          )}

          {stepId === 'location' && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold">Where will you work out?</h2>
              <div className="grid grid-cols-3 gap-2">
                {LOCATIONS.map(l => (
                  <button key={l.id} onClick={() => update({ location: l.id })}
                    className={`py-2 rounded-xl text-sm border scale-tap ${profile.location === l.id ? 'bg-brand-600 text-white border-brand-600' : 'border-gray-200 dark:border-gray-700'}`}>
                    {l.label}
                  </button>
                ))}
              </div>
              <h3 className="text-sm font-semibold mt-3">What equipment do you have access to?</h3>
              <div className="grid grid-cols-1 gap-2">
                {EQUIPMENT_OPTIONS.map(eq => (
                  <button key={eq.id} onClick={() => toggleArrayValue('equipment', eq.id)}
                    className={`text-left p-2.5 rounded-xl border text-sm scale-tap ${profile.equipment.includes(eq.id) ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                    {profile.equipment.includes(eq.id) ? '✅ ' : '⬜ '}{eq.label}
                  </button>
                ))}
              </div>

              {profile.equipment.includes('dumbbells') && (
                <div className="mt-1">
                  <h3 className="text-sm font-semibold">Which dumbbell weights do you have? (kg)</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">We'll use these to suggest how much to lift on each exercise.</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {(profile.dumbbells || []).map(w => (
                      <span key={w} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800">
                        {w} kg
                        <button onClick={() => removeDumbbell(w)} className="text-gray-400 hover:text-red-500" aria-label={`Remove ${w} kg`}>×</button>
                      </span>
                    ))}
                    {(profile.dumbbells || []).length === 0 && <span className="text-xs text-gray-400">None added yet.</span>}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <input type="number" inputMode="decimal" step="0.5" min="0" value={newDumbbell}
                      onChange={e => setNewDumbbell(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addDumbbell())}
                      placeholder="e.g. 4"
                      className="w-24 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm" />
                    <Button variant="secondary" onClick={addDumbbell}>Add</Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {stepId === 'frequency' && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold">How many days a week can you train?</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">For teens, 3-5 days with rest/recovery days is a great, sustainable target.</p>
              <NumberInput value={profile.daysPerWeek} onChange={v => update({ daysPerWeek: Math.min(6, Math.max(2, v)) })} min={2} max={6} suffix="days/week" />
            </div>
          )}

          {stepId === 'diet' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Food preferences</h2>
              <div>
                <label className="text-sm font-medium block mb-2">Dietary preference</label>
                <div className="grid grid-cols-1 gap-2">
                  {DIET_TYPES.map(d => (
                    <button key={d.id} onClick={() => update({ dietType: d.id })}
                      className={`text-left p-2.5 rounded-xl border text-sm scale-tap ${profile.dietType === d.id ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium block mb-2">Cuisine preference</label>
                <div className="grid grid-cols-2 gap-2">
                  {CUISINES.map(c => (
                    <button key={c.id} onClick={() => update({ cuisine: c.id })}
                      className={`p-2.5 rounded-xl border text-sm scale-tap ${profile.cuisine === c.id ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {stepId === 'review' && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold">All set, {profile.name || 'there'}! 🎉</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">Here's a quick summary. Tap "Create my plan" to generate your personalized workout & nutrition plans — you can tweak everything later in Profile settings.</p>
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-sm space-y-1.5">
                <div className="flex justify-between gap-3"><span className="text-gray-500">Goals</span><span className="font-medium text-right">{profile.goals.map(id => GOALS.find(g => g.id === id)?.label).join(', ')}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Level</span><span className="font-medium capitalize">{profile.fitnessLevel}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Focus</span><span className="font-medium">{profile.muscleFocus.length ? profile.muscleFocus.map(m => MUSCLE_GROUPS.find(g => g.id === m)?.label).join(', ') : 'Balanced / full body'}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Location</span><span className="font-medium capitalize">{profile.location}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Days/week</span><span className="font-medium">{profile.daysPerWeek}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Diet</span><span className="font-medium">{DIET_TYPES.find(d => d.id === profile.dietType)?.label}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Cuisine</span><span className="font-medium">{CUISINES.find(c => c.id === profile.cuisine)?.label}</span></div>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-6">
            {step > 0 ? <Button variant="secondary" onClick={back}>Back</Button> : <div />}
            {stepId === 'review' ? (
              <Button onClick={() => onComplete(profile)}>Create my plan 🚀</Button>
            ) : (
              <Button onClick={next} disabled={!canNext()}>Continue</Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
