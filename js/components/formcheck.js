// Mock AI form-check. A production version would run pose-estimation
// (e.g., a model like MoveNet/BlazePose) on the uploaded video to measure
// joint angles and ranges of motion, then compare against reference ranges
// from exercise science research. Here we simulate that analysis using the
// exercise's own common-mistakes list so the full flow can be demonstrated.

function FormCheck() {
  const [exerciseId, setExerciseId] = useState(EXERCISES[0].id);
  const [videoUrl, setVideoUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const fileInputRef = useRef(null);

  const exercise = getExerciseById(exerciseId);

  const handleVideo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setVideoUrl(URL.createObjectURL(file));
    setAnalysis(null);
  };

  const analyze = () => {
    setAnalyzing(true);
    setTimeout(() => {
      // Deterministic-ish "findings" derived from the exercise's known mistakes
      const flagged = exercise.commonMistakes.filter((_, i) => i % 2 === 0);
      const clear = exercise.commonMistakes.filter((_, i) => i % 2 !== 0);
      setAnalysis({ flagged, clear });
      setAnalyzing(false);
    }, 1500);
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-xl font-bold">Form Check</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Upload a video of your exercise to get feedback on posture, range of motion, and common mistakes.</p>
      </div>

      <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-xs rounded-xl p-3">
        ⚠️ <strong>Demo mode:</strong> Real-time movement analysis requires an on-device or cloud pose-estimation AI model (e.g., analyzing joint angles frame-by-frame). This screen simulates that analysis using established form cues for the selected exercise so you can see how the feature would work end-to-end.
      </div>

      <Card>
        <label className="text-sm font-medium block mb-1">Which exercise are you performing?</label>
        <select value={exerciseId} onChange={e => { setExerciseId(e.target.value); setAnalysis(null); }}
          className="w-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 rounded-xl px-3 py-2 text-sm mb-3">
          {EXERCISES.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
        </select>

        <input ref={fileInputRef} type="file" accept="video/*" capture="environment" onChange={handleVideo} className="hidden" id="form-video-input" />
        <div className="text-center py-4">
          <div className="text-5xl mb-2">🎥</div>
          <Button onClick={() => fileInputRef.current?.click()}>Upload a video of your set</Button>
        </div>

        {videoUrl && (
          <div className="space-y-3">
            <video src={videoUrl} controls className="w-full rounded-xl max-h-64 bg-black" />
            <Button className="w-full" onClick={analyze} disabled={analyzing}>{analyzing ? 'Analyzing...' : 'Analyze my form'}</Button>
          </div>
        )}
      </Card>

      {analyzing && (
        <Card>
          <div className="text-center text-sm text-gray-500 dark:text-gray-400 animate-pulse py-4">Reviewing posture, range of motion, and tempo for {exercise.name}...</div>
        </Card>
      )}

      {analysis && (
        <div className="space-y-3 fade-in">
          <Card>
            <SectionTitle>Reference: {exercise.name}</SectionTitle>
            <ExerciseAnimation type={exercise.animation} className="w-32 h-28" />
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">Muscles worked: {exercise.muscles.join(', ')}</div>
          </Card>

          {analysis.flagged.length > 0 && (
            <Card>
              <SectionTitle><span className="text-amber-600 dark:text-amber-400">⚠️ Things to watch for</span></SectionTitle>
              <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1.5 list-disc pl-5">
                {analysis.flagged.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </Card>
          )}

          {analysis.clear.length > 0 && (
            <Card>
              <SectionTitle><span className="text-brand-600 dark:text-brand-400">✅ Looking good</span></SectionTitle>
              <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1.5 list-disc pl-5">
                {analysis.clear.map((m, i) => <li key={i}>No major issue detected with: avoiding "{m.toLowerCase()}"</li>)}
              </ul>
            </Card>
          )}

          <Card>
            <SectionTitle>Safety reminders for this exercise</SectionTitle>
            <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1.5 list-disc pl-5">
              {exercise.safetyTips.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </Card>

          <Card>
            <SectionTitle>Next steps</SectionTitle>
            <p className="text-sm text-gray-600 dark:text-gray-300">{exercise.progression}</p>
          </Card>
        </div>
      )}
    </div>
  );
}
