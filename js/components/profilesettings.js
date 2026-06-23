function ProfileSettings({ state, setState, onRegeneratePlans }) {
  // Normalize older single-goal profiles into the multi-select goals array.
  const [profile, setProfile] = useState(() => {
    const p = { ...state.profile };
    if (!p.goals || !p.goals.length) p.goals = p.goal ? [p.goal] : [];
    if (!Array.isArray(p.dumbbells)) p.dumbbells = [];
    return p;
  });
  const [toast, setToast] = useState(null);
  const [newDumbbell, setNewDumbbell] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [notifPermission, setNotifPermission] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported');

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
  // Keep profile.goal (primary) in sync with the first selected goal.
  const toggleGoal = (value) => {
    setProfile(p => {
      const goals = p.goals.includes(value) ? p.goals.filter(v => v !== value) : [...p.goals, value];
      return { ...p, goals, goal: goals[0] || '' };
    });
  };

  const saveProfile = () => {
    setState(s => ({ ...s, profile }));
    setToast('Profile saved!');
  };

  const regenerate = () => {
    setState(s => ({ ...s, profile }));
    onRegeneratePlans(profile);
    setToast('Plans regenerated based on your updated profile!');
  };

  const toggleDarkMode = () => {
    setState(s => ({ ...s, settings: { ...s.settings, darkMode: !s.settings.darkMode } }));
  };

  const aiSettings = state.settings.ai || {};
  const updateAI = (patch) => {
    setState(s => ({ ...s, settings: { ...s.settings, ai: { ...(s.settings.ai || {}), ...patch } } }));
  };

  const updateReminder = (key, value) => {
    setState(s => ({ ...s, settings: { ...s.settings, reminders: { ...s.settings.reminders, [key]: value } } }));
  };

  const requestNotifications = () => {
    if (typeof Notification === 'undefined') return;
    Notification.requestPermission().then(p => setNotifPermission(p));
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `peakteen-fitness-data-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetData = () => {
    const ok = confirm(
      'START OVER FROM THE BEGINNING?\n\n' +
      'This permanently erases EVERYTHING on this device — your profile, age, goals, plans, all logged food/water/sleep/workouts, progress, streaks, badges, and your AI key.\n\n' +
      'You\'ll be taken right back to the very start to set up your age and everything again. This cannot be undone.\n\n' +
      'Tip: use "Export data" first if you want a backup. Continue?'
    );
    if (!ok) return;
    // Second confirm because this is irreversible.
    if (!confirm('Last check — really wipe all data and restart setup?')) return;
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-xl font-bold">Profile & Settings</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Manage your profile, appearance, and reminders.</p>
      </div>

      <Card>
        <SectionTitle>Profile</SectionTitle>
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium block mb-1">Name</label>
            <input value={profile.name} onChange={e => update({ name: e.target.value })}
              className="w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium block mb-1">Age</label>
              <NumberInput value={profile.age} onChange={v => update({ age: Math.min(17, Math.max(13, v)) })} min={13} max={17} suffix="yrs" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Fitness level</label>
              <select value={profile.fitnessLevel} onChange={e => update({ fitnessLevel: e.target.value })}
                className="w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium block mb-1">Height (cm)</label>
              <NumberInput value={profile.heightCm} onChange={v => update({ heightCm: Math.max(100, v) })} min={100} max={220} suffix="cm" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Weight (kg)</label>
              <NumberInput value={profile.weightKg} onChange={v => update({ weightKg: Math.max(25, v) })} min={25} max={150} step={0.5} suffix="kg" />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Goals</label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Pick one or more. Your first pick is the primary goal that sets your calorie direction.</p>
            <div className="grid grid-cols-1 gap-2">
              {GOALS.map(g => {
                const selected = profile.goals.includes(g.id);
                const isPrimary = profile.goals[0] === g.id;
                return (
                  <button key={g.id} onClick={() => toggleGoal(g.id)}
                    className={`text-left p-2.5 rounded-xl border flex items-center gap-2 text-sm scale-tap ${selected ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                    <span>{g.emoji}</span>
                    <span className="flex-1 font-medium">{g.label}</span>
                    {isPrimary && <span className="text-[10px] font-semibold uppercase tracking-wide bg-brand-600 text-white rounded-full px-1.5 py-0.5">Primary</span>}
                    <span className={`text-lg ${selected ? 'text-brand-600 dark:text-brand-400' : 'text-gray-300 dark:text-gray-600'}`}>{selected ? '☑' : '☐'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-2">Muscle focus</label>
            <div className="grid grid-cols-2 gap-2">
              {MUSCLE_GROUPS.filter(m => m.id !== 'mobility').map(m => (
                <button key={m.id} onClick={() => toggleArrayValue('muscleFocus', m.id)}
                  className={`p-2 rounded-xl border flex items-center gap-2 text-sm scale-tap ${profile.muscleFocus.includes(m.id) ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                  <span>{m.emoji}</span>{m.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Days per week</label>
            <NumberInput value={profile.daysPerWeek} onChange={v => update({ daysPerWeek: Math.min(6, Math.max(2, v)) })} min={2} max={6} suffix="days" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium block mb-1">Location</label>
              <select value={profile.location} onChange={e => update({ location: e.target.value })}
                className="w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm">
                {LOCATIONS.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Diet type</label>
              <select value={profile.dietType} onChange={e => update({ dietType: e.target.value })}
                className="w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm">
                {DIET_TYPES.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Equipment</label>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map(eq => (
                <button key={eq.id} onClick={() => toggleArrayValue('equipment', eq.id)}
                  className={`px-3 py-1.5 rounded-full text-xs border scale-tap ${profile.equipment.includes(eq.id) ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
                  {eq.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Your dumbbell weights (kg)</label>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">The weights you own. Your workout page uses these to suggest how much to lift on each exercise.</p>
            <div className="flex flex-wrap items-center gap-2">
              {(profile.dumbbells || []).map(w => (
                <span key={w} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800">
                  {w} kg
                  <button onClick={() => removeDumbbell(w)} className="text-gray-400 hover:text-red-500" aria-label={`Remove ${w} kg`}>×</button>
                </span>
              ))}
              {(profile.dumbbells || []).length === 0 && (
                <span className="text-xs text-gray-400">No dumbbells added yet.</span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <input type="number" inputMode="decimal" step="0.5" min="0" value={newDumbbell}
                onChange={e => setNewDumbbell(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addDumbbell())}
                placeholder="e.g. 4"
                className="w-24 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm" />
              <Button variant="secondary" onClick={addDumbbell}>Add weight</Button>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Cuisine</label>
            <select value={profile.cuisine} onChange={e => update({ cuisine: e.target.value })}
              className="w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm">
              {CUISINES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            <Button variant="secondary" className="flex-1" onClick={saveProfile}>Save profile</Button>
            <Button className="flex-1" onClick={regenerate}>Save & regenerate plans</Button>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>Appearance</SectionTitle>
        <div className="flex items-center justify-between">
          <span className="text-sm">Dark mode</span>
          <button onClick={toggleDarkMode} className={`w-12 h-7 rounded-full transition-colors relative ${state.settings.darkMode ? 'bg-brand-600' : 'bg-gray-300'}`}>
            <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${state.settings.darkMode ? 'translate-x-5' : ''}`} />
          </button>
        </div>
      </Card>

      <Card>
        <SectionTitle>AI Coach</SectionTitle>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          By default the coach answers from a built-in, vetted library (free & offline). To let it answer <strong>any</strong> question and <strong>search the web</strong>, add your own Anthropic API key below — it's stored only on this device and sent straight to Anthropic.
        </p>
        <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-xs rounded-xl p-3 my-3">
          ⚠️ A live AI key is tied to a paid account and each question costs money — <strong>Opus 4.8 is the most capable but also the most expensive</strong> model, so pick Sonnet or Haiku below if you want lower cost. Keep your key private, don't enter it on a shared or public computer, and ask a parent/guardian before setting up paid services. Leave the key blank to keep using the free built-in coach.
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-sm font-medium block mb-1">Anthropic API key</label>
            <div className="flex items-center gap-2">
              <input type={showKey ? 'text' : 'password'} value={aiSettings.apiKey || ''}
                onChange={e => updateAI({ apiKey: e.target.value })}
                placeholder="sk-ant-..."
                autoComplete="off" spellCheck={false}
                className="flex-1 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm" />
              <button onClick={() => setShowKey(v => !v)} className="text-xs text-brand-600 dark:text-brand-400 whitespace-nowrap">{showKey ? 'Hide' : 'Show'}</button>
            </div>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">Get a key at console.anthropic.com → API Keys. Status: {aiSettings.apiKey ? '🟢 Live AI mode is ON' : '⚪ Using free built-in coach'}.</p>
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Model</label>
            <select value={aiSettings.model || 'claude-opus-4-8'} onChange={e => updateAI({ model: e.target.value })}
              className="w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm">
              <option value="claude-opus-4-8">Claude Opus 4.8 — most capable (highest cost)</option>
              <option value="claude-sonnet-4-6">Claude Sonnet 4.6 — smart & balanced</option>
              <option value="claude-haiku-4-5-20251001">Claude Haiku 4.5 — fastest & cheapest</option>
            </select>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Allow web search</span>
            <button onClick={() => updateAI({ webSearch: !(aiSettings.webSearch !== false) })}
              className={`w-11 h-6 rounded-full transition-colors relative ${aiSettings.webSearch !== false ? 'bg-brand-600' : 'bg-gray-300'}`}>
              <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${aiSettings.webSearch !== false ? 'translate-x-5' : ''}`} />
            </button>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>Reminders & Notifications</SectionTitle>
        <div className="space-y-3">
          {[
            ['workout', 'Workout reminder', 'workoutTime'],
            ['meals', 'Meal logging reminder', null],
            ['hydration', 'Hydration reminder', null],
            ['sleep', 'Sleep / bedtime reminder', 'sleepTime']
          ].map(([key, label, timeKey]) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-sm">{label}</span>
              <div className="flex items-center gap-2">
                {timeKey && state.settings.reminders[key] && (
                  <input type="time" value={state.settings.reminders[timeKey]} onChange={e => updateReminder(timeKey, e.target.value)}
                    className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg px-2 py-1 text-xs" />
                )}
                <button onClick={() => updateReminder(key, !state.settings.reminders[key])}
                  className={`w-11 h-6 rounded-full transition-colors relative ${state.settings.reminders[key] ? 'bg-brand-600' : 'bg-gray-300'}`}>
                  <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${state.settings.reminders[key] ? 'translate-x-5' : ''}`} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
          {notifPermission === 'granted'
            ? '✅ Browser notifications enabled.'
            : notifPermission === 'unsupported'
              ? 'Browser notifications are not supported in this environment.'
              : (
                <button onClick={requestNotifications} className="text-brand-600 dark:text-brand-400 underline">Enable browser notifications</button>
              )}
          <div className="mt-1">On a published mobile app, these reminders would use native push notifications, scheduled even when the app is closed.</div>
        </div>
      </Card>

      <Card>
        <SectionTitle>Cloud Sync & Wearables</SectionTitle>
        <p className="text-sm text-gray-600 dark:text-gray-300">
          This demo stores your data locally on this device (browser local storage) so you can use it immediately offline.
          A production version of PeakTeen Fitness would add:
        </p>
        <ul className="text-sm text-gray-600 dark:text-gray-300 list-disc pl-5 mt-2 space-y-1">
          <li>Secure account login (e.g., email/passwordless or OAuth) with encrypted cloud storage</li>
          <li>Automatic sync across phone, tablet, and web</li>
          <li>Smartwatch/wearable integration (Apple Health, Google Fit, Fitbit, Garmin) for steps, heart rate, and sleep</li>
        </ul>
      </Card>

      <Card>
        <SectionTitle>Your Data</SectionTitle>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Download a backup copy of everything saved on this device.</p>
        <Button variant="secondary" className="w-full" onClick={exportData}>Export data (JSON backup)</Button>
      </Card>

      <Card>
        <SectionTitle><span className="text-red-600 dark:text-red-400">Start Over</span></SectionTitle>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
          Wipe everything and go right back to the very beginning — the setup where you enter your age, goals, and preferences from scratch. This erases your profile, plans, all logs, progress, streaks, badges, and your AI key, and <strong>cannot be undone</strong>. Export a backup first if you might want your data later.
        </p>
        <Button
          className="w-full !bg-red-600 hover:!bg-red-700 !text-white"
          onClick={resetData}
        >
          🔄 Reset everything & restart setup
        </Button>
      </Card>

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}
