function ExerciseDetailModal({ exercise, onClose }) {
  if (!exercise) return null;
  return (
    <Modal open={true} onClose={onClose} title={exercise.name} wide>
      <div className="space-y-4">
        <ExerciseAnimation type={exercise.animation} className="w-40 h-36" />
        <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-xs rounded-xl p-3">
          🎥 Animated form demo shown above illustrates the general movement pattern. Always prioritize the written cues, and consider asking a coach, PE teacher, or trusted adult to check your form when learning a new exercise.
        </div>

        <div>
          <h4 className="font-semibold text-sm mb-1">Muscles worked</h4>
          <div className="flex flex-wrap gap-1.5">
            {exercise.muscles.map(m => <Pill key={m}>{m}</Pill>)}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-sm mb-1">How to do it</h4>
          <ol className="text-sm text-gray-600 dark:text-gray-300 space-y-1 list-decimal pl-5">
            {exercise.instructions.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </div>

        <div>
          <h4 className="font-semibold text-sm mb-1 text-red-700 dark:text-red-400">⚠️ Common mistakes</h4>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1 list-disc pl-5">
            {exercise.commonMistakes.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-sm mb-1 text-brand-700 dark:text-brand-400">🛡️ Safety tips</h4>
          <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1 list-disc pl-5">
            {exercise.safetyTips.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
            <h4 className="font-semibold text-sm mb-1">Easier modification</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">{exercise.modifications.easier}</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
            <h4 className="font-semibold text-sm mb-1">Harder progression</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300">{exercise.modifications.harder}</p>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-sm mb-1">Progressive overload guidance</h4>
          <p className="text-sm text-gray-600 dark:text-gray-300">{exercise.progression}</p>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-gray-100 dark:border-gray-800">
          <Pill color="gray">Level: {exercise.level}</Pill>
          <Pill color="gray">Equipment: {exercise.equipment.join(', ')}</Pill>
          <Pill color="gray">Category: {MUSCLE_GROUPS.find(m => m.id === exercise.category)?.label}</Pill>
        </div>
      </div>
    </Modal>
  );
}

function ExerciseLibrary({ state }) {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [equipmentOnly, setEquipmentOnly] = useState(false);
  const [detail, setDetail] = useState(null);

  const userEquipment = state.profile.equipment || ['none'];

  const filtered = EXERCISES.filter(e => {
    if (category !== 'all' && e.category !== category) return false;
    if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (equipmentOnly && !e.equipment.every(eq => eq === 'none' || userEquipment.includes(eq))) return false;
    return true;
  });

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-xl font-bold">Exercise Library</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Browse exercises with form demos, safety tips, and progressions — backed by general exercise science guidelines.</p>
      </div>

      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Search exercises..."
        className="w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl px-3 py-2 text-sm"
      />

      <Tabs
        tabs={[{ id: 'all', label: 'All' }, ...MUSCLE_GROUPS.map(m => ({ id: m.id, label: `${m.emoji} ${m.label}` }))]}
        active={category}
        onChange={setCategory}
      />

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={equipmentOnly} onChange={e => setEquipmentOnly(e.target.checked)} />
        Only show exercises I can do with my equipment
      </label>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {filtered.map(ex => (
          <Card key={ex.id} onClick={() => setDetail(ex)} className="text-center">
            <ExerciseAnimation type={ex.animation} className="w-full h-20" />
            <div className="text-sm font-medium mt-1">{ex.name}</div>
            <div className="text-[11px] text-gray-500 dark:text-gray-400">{ex.level}</div>
          </Card>
        ))}
        {filtered.length === 0 && <div className="col-span-full"><EmptyState title="No exercises found" subtitle="Try a different search or filter." /></div>}
      </div>

      {detail && <ExerciseDetailModal exercise={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}
