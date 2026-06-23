// AI Coach. Two modes:
//  • Built-in guide (default, free, offline): answers from the vetted, teen-safe
//    knowledge base in knowledgeBase.js.
//  • Live AI + web search (optional): if the user has saved their own Anthropic
//    API key in Settings, questions are answered by a live Claude model that can
//    search the web. The key lives only in this browser and is sent directly to
//    Anthropic's API — never to us.

async function callLiveAI(history, profile, ai) {
  const goalIds = (profile.goals && profile.goals.length) ? profile.goals : (profile.goal ? [profile.goal] : []);
  const goalLabels = goalIds.map(id => (GOALS.find(g => g.id === id) || {}).label).filter(Boolean);

  const system =
    "You are PeakTeen, a friendly, encouraging fitness and nutrition coach talking directly to a " +
    (profile.age || 15) + "-year-old teenager" + (profile.name ? " named " + profile.name : "") + ". " +
    (goalLabels.length ? ("Their current goals: " + goalLabels.join(', ') + ". ") : "") +
    "SAFETY RULES you must always follow: give only general, evidence-based, age-appropriate guidance; " +
    "never recommend extreme dieting, very-low-calorie plans, skipping meals, unsafe or performance-enhancing supplements, " +
    "anabolic steroids, fat burners, or overtraining; never promote unhealthy body-image or weight expectations; " +
    "encourage good sleep, recovery, and a healthy relationship with food. For medical, mental-health, or disordered-eating " +
    "concerns, gently suggest talking to a parent/guardian, doctor, or registered dietitian. Keep answers concise, warm, and " +
    "practical (short paragraphs or bullet points). When you search the web, prefer reputable sources and mention them. " +
    "If asked something outside fitness/nutrition/wellbeing you may still help briefly, keeping it appropriate for a teen.";

  const apiMessages = history
    .filter(m => m.role === 'user' || m.role === 'coach')
    .slice(-12)
    .map(m => ({ role: m.role === 'coach' ? 'assistant' : 'user', content: m.text }));
  while (apiMessages.length && apiMessages[0].role !== 'user') apiMessages.shift();

  const body = {
    model: ai.model || 'claude-opus-4-8',
    max_tokens: 1024,
    system,
    messages: apiMessages
  };
  if (ai.webSearch !== false) {
    body.tools = [{ type: 'web_search_20250305', name: 'web_search', max_uses: 3 }];
  }

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': ai.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    let detail = 'HTTP ' + res.status;
    try { const j = await res.json(); if (j.error && j.error.message) detail = j.error.message; } catch (e) {}
    throw new Error(detail);
  }

  const data = await res.json();
  let text = '';
  const sources = [];
  const seen = new Set();
  for (const block of (data.content || [])) {
    if (block.type === 'text') {
      text += block.text;
      for (const c of (block.citations || [])) {
        if (c.url && !seen.has(c.url)) { seen.add(c.url); sources.push({ url: c.url, title: c.title || c.url }); }
      }
    }
  }
  return { text: text.trim(), sources };
}

function AICoach({ state }) {
  const ai = state.settings.ai || {};
  const liveMode = !!(ai.apiKey && ai.apiKey.trim());

  const [messages, setMessages] = useState([
    { role: 'coach', text: `Hi ${state.profile.name || 'there'}! 👋 I'm your fitness & nutrition coach. Ask me anything about workouts, food, recovery, sleep, or motivation — I'll keep it safe and evidence-based for teens.` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const ruleBasedReply = (msg) => {
    const topic = findCoachResponse(msg);
    let response = topic.response;
    if (topic.id === 'default') {
      const goalIds = (state.profile.goals && state.profile.goals.length)
        ? state.profile.goals
        : (state.profile.goal ? [state.profile.goal] : []);
      const goalLabels = goalIds.map(id => GOALS.find(g => g.id === id)?.label).filter(Boolean);
      if (goalLabels.length) {
        const goalText = goalLabels.length === 1
          ? `"${goalLabels[0]}"`
          : goalLabels.slice(0, -1).map(l => `"${l}"`).join(', ') + ` and "${goalLabels[goalLabels.length - 1]}"`;
        const verb = goalLabels.length === 1 ? 'goal is' : 'goals are';
        response += `\n\nSince your current ${verb} ${goalText}, check out your Workout and Nutrition tabs for a plan tailored to that — and feel free to ask me to explain anything in there!`;
      }
    }
    return { role: 'coach', text: response, title: topic.title };
  };

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    const newHistory = [...messages, { role: 'user', text: msg }];
    setMessages(newHistory);
    setInput('');

    if (liveMode) {
      setLoading(true);
      try {
        const { text: answer, sources } = await callLiveAI(newHistory, state.profile, ai);
        setMessages(m => [...m, { role: 'coach', text: answer || '(No answer returned.)', sources, live: true }]);
      } catch (e) {
        const fb = ruleBasedReply(msg);
        setMessages(m => [...m, {
          role: 'coach',
          title: 'Built-in answer (live AI unavailable)',
          text: `⚠️ I couldn't reach the live AI: ${e.message}. Here's vetted guidance from my built-in library instead:\n\n${fb.text}`
        }]);
      } finally {
        setLoading(false);
      }
    } else {
      setTimeout(() => setMessages(m => [...m, ruleBasedReply(msg)]), 350);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] sm:h-[calc(100vh-7rem)]">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          AI Coach
          {liveMode
            ? <span className="text-[10px] font-semibold uppercase tracking-wide bg-brand-600 text-white rounded-full px-2 py-0.5">Live AI{ai.webSearch !== false ? ' · web' : ''}</span>
            : <span className="text-[10px] font-semibold uppercase tracking-wide bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full px-2 py-0.5">Built-in guide</span>}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Evidence-informed answers to your fitness & nutrition questions.</p>
      </div>

      <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 text-xs rounded-xl p-3 my-2">
        {liveMode ? (
          <>🤖 <strong>Live AI mode:</strong> answers come from a Claude model{ai.webSearch !== false ? ' that can search the web' : ''}, using your own API key on this device. It still follows teen-safety guidelines. For personal medical or nutrition concerns, talk to a doctor, dietitian, or trusted adult.</>
        ) : (
          <>ℹ️ This coach uses a built-in library of vetted, evidence-based guidance (free & offline). Want it to answer <em>anything</em> and search the web? Add your own AI key under <strong>Profile → AI Coach</strong>. For personal medical concerns, talk to a doctor or trusted adult.</>
        )}
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 py-2">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-line ${m.role === 'user' ? 'bg-brand-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'}`}>
              {m.title && <div className="font-semibold mb-1">{m.title}</div>}
              {m.text}
              {m.sources && m.sources.length > 0 && (
                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 mb-1">Sources</div>
                  <ul className="space-y-0.5">
                    {m.sources.map((s, si) => (
                      <li key={si} className="text-[11px] truncate">
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-brand-700 dark:text-brand-400 underline">{s.title}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-2.5 text-sm text-gray-500 dark:text-gray-400 animate-pulse">
              {ai.webSearch !== false ? 'Thinking & searching the web…' : 'Thinking…'}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 mb-2">
        {COACH_SUGGESTIONS.slice(0, 4).map(s => (
          <button key={s} onClick={() => send(s)} disabled={loading} className="text-xs bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full px-3 py-1.5 scale-tap disabled:opacity-50">{s}</button>
        ))}
      </div>

      <div className="flex gap-2 pb-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about workouts, food, sleep..."
          className="flex-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl px-3 py-2.5 text-sm"
        />
        <Button onClick={() => send()} disabled={loading}>{loading ? '…' : 'Send'}</Button>
      </div>
    </div>
  );
}
