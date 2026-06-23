// Knowledge base for the AI Coach — summarized, evidence-informed guidance
// drawn from widely accepted public health sources for teen fitness & nutrition:
// - CDC & WHO Physical Activity Guidelines for children/adolescents (60 min/day,
//   muscle & bone strengthening 3x/week)
// - NSCA Youth Resistance Training Position Statement (supervised, technique-first
//   resistance training is safe and beneficial for adolescents)
// - Dietary Guidelines for Americans / IOM Dietary Reference Intakes (macro ranges,
//   fiber ~ "age + 5" grams/day rule of thumb for children, ~25-31g for teens)
// - Academy of Nutrition and Dietetics guidance on adolescent nutrition
// - Sleep Foundation / AASM teen sleep recommendations (8-10 hours/night)
//
// This is a RULE-BASED knowledge base (no live LLM). Each topic has keywords
// for simple matching plus a body of evidence-based content.

const COACH_TOPICS = [
  {
    id: 'protein',
    keywords: ['protein', 'how much protein', 'muscle growth food'],
    title: 'Protein for teens',
    response:
      "For active teenagers, aiming for roughly 1.2-1.7g of protein per kg of body weight per day supports muscle growth and recovery (Academy of Nutrition and Dietetics). " +
      "Good sources include eggs, dairy, fish, chicken, tofu, beans, lentils, and Greek yogurt. " +
      "Spreading protein across meals (breakfast, lunch, dinner, and a snack) helps your body use it efficiently — you don't need protein powders or supplements to hit these targets at your age."
  },
  {
    id: 'supplements',
    keywords: ['supplement', 'creatine', 'protein powder', 'pre workout', 'steroid', 'fat burner'],
    title: 'Supplements',
    response:
      "Most teens can meet their nutrition needs through whole foods alone, and that's the safest and best-researched approach. " +
      "Pre-workout stimulants, fat burners, and anabolic substances are NOT recommended for teenagers and can be harmful to developing bodies. " +
      "If you're considering any supplement (even something like creatine or protein powder), please talk to a doctor or registered dietitian first — they can check it's appropriate for your age and health needs."
  },
  {
    id: 'overtraining',
    keywords: ['overtrain', 'sore', 'pain', 'hurts', 'injury', 'should i workout everyday', 'train every day'],
    title: 'Rest, soreness & injury',
    response:
      "Muscle soreness 1-2 days after a new exercise (DOMS) is normal, but sharp or joint pain is not — stop and rest if you feel that. " +
      "Growing bodies need MORE recovery, not less. The CDC recommends teens get muscle-strengthening activity at least 3 days a week, with rest or lighter activity on other days. " +
      "Training the same muscles every single day without rest increases injury risk and can actually slow your progress. If pain persists, talk to a parent/guardian and consider seeing a doctor or physical therapist."
  },
  {
    id: 'calorie-deficit',
    keywords: ['lose weight fast', 'starve', 'skip meal', 'extreme diet', 'crash diet', 'not eating', 'fasting'],
    title: 'Healthy weight loss',
    response:
      "Extreme dieting, skipping meals, or very low-calorie diets are not safe for teenagers — your body needs consistent fuel for growth, brain development, and hormone health. " +
      "A modest, sustainable calorie deficit (around 300-500 calories/day below maintenance, never below recommended minimums for your age) combined with regular activity is the evidence-based approach for healthy weight management. " +
      "If you're ever feeling pressure to restrict food severely, please talk to a trusted adult, school counselor, or doctor — that's really important for your health."
  },
  {
    id: 'weight-gain',
    keywords: ['gain weight', 'bulk', 'too skinny', 'underweight'],
    title: 'Healthy weight gain',
    response:
      "Healthy weight gain comes from a modest calorie surplus (roughly 300-500 calories above maintenance) combined with resistance training, so the extra calories go toward building muscle rather than just body fat. " +
      "Focus on nutrient-dense foods — whole grains, healthy fats (nuts, avocado, olive oil), dairy or alternatives, and protein-rich foods at each meal. Gaining about 0.25-0.5kg per week is a realistic, healthy pace."
  },
  {
    id: 'growth',
    keywords: ['height', 'grow taller', 'growth', 'puberty', 'development'],
    title: 'Growth & development',
    response:
      "Your height is mainly determined by genetics, but good nutrition (especially adequate calories, protein, calcium, vitamin D, and zinc), 8-10 hours of sleep per night, and regular physical activity all support healthy growth during puberty (Sleep Foundation, NIH). " +
      "Resistance training does NOT stunt growth — this is a myth. In fact, research (NSCA position statement) shows supervised strength training can be safe and beneficial for bone density and overall development in teens. " +
      "There's no food, pill, or exercise that can make you grow taller beyond your genetic potential — be cautious of anything claiming otherwise."
  },
  {
    id: 'hydration',
    keywords: ['water', 'hydration', 'how much water', 'thirsty'],
    title: 'Hydration',
    response:
      "A general guideline for teens is about 8-11 cups (roughly 1.9-2.6 liters) of total fluids per day, with more needed during exercise or hot weather (National Academies of Medicine). " +
      "A simple check: if your urine is pale yellow, you're well hydrated. Dark yellow means drink more water. Water is the best choice — limit sugary sports drinks and energy drinks, which aren't necessary for typical workouts."
  },
  {
    id: 'sleep',
    keywords: ['sleep', 'tired', 'rest', 'bed time', 'insomnia'],
    title: 'Sleep & recovery',
    response:
      "Teens (13-18) need about 8-10 hours of sleep per night for healthy growth, brain development, mood, and muscle recovery (American Academy of Sleep Medicine). " +
      "Poor sleep can increase appetite for unhealthy foods, slow recovery from workouts, and affect concentration. Try to keep a consistent sleep schedule and limit screens for 30-60 minutes before bed."
  },
  {
    id: 'cardio-frequency',
    keywords: ['cardio', 'how much exercise', 'how often should i workout', 'endurance'],
    title: 'Activity guidelines',
    response:
      "The CDC/WHO recommend that teens get at least 60 minutes of moderate-to-vigorous physical activity every day, including activities that strengthen muscles and bones at least 3 days a week. " +
      "This can be a mix of sports, walking, cycling, bodyweight training, or any activity you enjoy — consistency matters more than intensity at your age."
  },
  {
    id: 'progressive-overload',
    keywords: ['progressive overload', 'increase weight', 'get stronger', 'plateau', 'add more reps'],
    title: 'Progressive overload (safely)',
    response:
      "Progressive overload means gradually increasing the challenge of your workouts over time — through more reps, more sets, slightly more weight, or better technique/range of motion. " +
      "For teens, the safest progression order is: 1) master form with bodyweight or light resistance, 2) increase reps (e.g., 8 → 12-15), 3) add small amounts of weight (1-2kg) only once reps feel easy with great form. " +
      "Avoid jumping to heavy weights or 1-rep max attempts — slow, steady progress over weeks and months is both safer and more effective for long-term development."
  },
  {
    id: 'posture',
    keywords: ['posture', 'slouch', 'rounded shoulders', 'flexibility', 'stretch', 'mobility'],
    title: 'Posture & flexibility',
    response:
      "Hours of sitting and screen time can lead to rounded shoulders and a forward head posture (\"tech neck\"). " +
      "Strengthening the upper back (rows, band pulls) and stretching the chest and hip flexors, plus regular movement breaks, can help. " +
      "Mobility work doesn't need to be intense — even 5-10 minutes of stretching and posture exercises daily can make a noticeable difference over a few weeks."
  },
  {
    id: 'motivation',
    keywords: ['motivat', 'give up', "don't feel like", 'lazy', 'discouraged', 'unmotivated'],
    title: 'Motivation',
    response:
      "Everyone has low-motivation days — that's completely normal! Some tips: focus on showing up rather than performing perfectly, track small wins (even a 10-minute workout counts), and remember that consistency over weeks/months beats intensity on any single day. " +
      "You're building habits for life, not just a quick result. Be proud of the effort you're putting in — that matters more than any single workout."
  },
  {
    id: 'body-image',
    keywords: ['fat', 'ugly', 'hate my body', 'comparison', 'look like', 'six pack', 'abs'],
    title: 'Body image',
    response:
      "It's really common to compare yourself to images online, but remember that bodies online are often edited, filtered, or represent adults with years of training (and sometimes unhealthy methods). " +
      "Visible abs or a specific body shape are not a marker of health, and chasing them too hard as a teen can lead to unhealthy habits. " +
      "Focus on what your body can DO — getting stronger, having more energy, sleeping better — rather than how it looks. If you're struggling with how you feel about your body, talking to a trusted adult or counselor can really help."
  },
  {
    id: 'breakfast-skip',
    keywords: ['skip breakfast', 'no time to eat', 'not hungry morning'],
    title: 'Breakfast & meal timing',
    response:
      "Research links regular breakfast consumption in teens to better concentration and more stable energy throughout the school day. " +
      "If you're not hungry first thing, a smaller, quick option (yogurt, fruit, a smoothie) is better than skipping entirely. Try to keep consistent meal timing to avoid extreme hunger later that can lead to overeating."
  },
  {
    id: 'fiber',
    keywords: ['fiber', 'fibre', 'digestion', 'constipation'],
    title: 'Fiber',
    response:
      "A simple guideline for fiber intake in children and teens is 'age + 5' grams per day, generally landing around 25-31g/day for teenagers (Institute of Medicine). " +
      "Good sources include whole grains, fruits, vegetables, beans, and lentils. Fiber supports digestion, helps you feel full, and is linked to better long-term health outcomes."
  },
  {
    id: 'pre-post-workout',
    keywords: ['before workout', 'after workout', 'pre workout food', 'post workout', 'what to eat before', 'what to eat after', 'eat before exercise', 'eat after exercise', 'meal before gym'],
    title: 'Eating around workouts',
    response:
      "Before a workout (about 1-3 hours ahead), aim for a mix of carbs and some protein for energy — for example oatmeal with fruit, a banana with peanut butter, or yogurt and berries. If you only have 30 minutes, a small carb snack like a banana is enough. " +
      "After training, having protein plus carbs within a couple of hours supports muscle recovery — think Greek yogurt and fruit, a chicken/tofu rice bowl, or a milk-based smoothie. " +
      "You don't need special products — regular meals and snacks work great. Staying hydrated before, during, and after matters just as much."
  },
  {
    id: 'carbs',
    keywords: ['carb', 'carbohydrate', 'are carbs bad', 'too many carbs', 'low carb'],
    title: 'Carbohydrates',
    response:
      "Carbs are your body's and brain's main energy source — they're especially important for active teens and for focus at school. They are NOT something to fear or cut out. " +
      "Choose mostly 'quality' carbs: whole grains (oats, brown rice, whole wheat), fruits, vegetables, beans, and lentils, which also bring fiber and vitamins. Limit (but don't obsess over) added-sugar foods like soda and candy. " +
      "Very low-carb diets aren't recommended for teenagers because they can hurt energy, sports performance, and growth."
  },
  {
    id: 'healthy-fats',
    keywords: ['fat', 'healthy fats', 'is fat bad', 'omega', 'too much fat'],
    title: 'Dietary fats',
    response:
      "Fat is essential — it helps absorb vitamins, supports hormones, and keeps you full. Around 25-35% of your daily calories from fat is a healthy range for teens (Dietary Guidelines). " +
      "Focus on unsaturated fats: nuts, seeds, avocado, olive oil, and fatty fish (omega-3s for brain and heart). Limit fried foods and heavily processed snacks high in saturated/trans fats. " +
      "'Low-fat everything' isn't the goal — the type of fat matters more than avoiding it."
  },
  {
    id: 'sugar-junk',
    keywords: ['sugar', 'junk food', 'candy', 'soda', 'sweets', 'chocolate', 'chips', 'cheat meal', 'fast food'],
    title: 'Sugar & treats',
    response:
      "Treats can absolutely fit into a healthy diet — no single food is 'bad,' and an all-or-nothing mindset usually backfires. A common guideline is to keep added sugars under about 10% of daily calories. " +
      "The simplest approach: build most meals around whole foods (protein, whole grains, fruits, veggies), and enjoy treats in moderate portions without guilt. Sugary drinks and energy drinks are the easiest place to cut back, since they add a lot of sugar without filling you up."
  },
  {
    id: 'vitamins-minerals',
    keywords: ['vitamin', 'mineral', 'iron', 'calcium', 'vitamin d', 'zinc', 'b12', 'micronutrient', 'multivitamin'],
    title: 'Vitamins & minerals',
    response:
      "Key nutrients during the teen years include calcium and vitamin D (bone growth — dairy/fortified plant milks, leafy greens, sunlight), iron (energy and oxygen transport — beans, lentils, lean meat, fortified cereals; pair plant iron with vitamin C to absorb more), and zinc and B12 (growth and energy). " +
      "Most teens can get these from a varied diet of whole foods. Vegans should pay attention to B12, iron, and vitamin D and may need a B12 supplement — a good reason to check in with a doctor or dietitian rather than guessing."
  },
  {
    id: 'plant-protein',
    keywords: ['plant protein', 'vegetarian protein', 'vegan protein', 'protein without meat', 'meat free protein'],
    title: 'Protein without meat',
    response:
      "You can absolutely meet your protein needs on a vegetarian or vegan diet. Great sources include lentils, chickpeas, beans, tofu, tempeh, edamame, Greek yogurt or soy yogurt, milk or soy milk, paneer, eggs (if vegetarian), nuts, seeds, and whole grains like quinoa. " +
      "Eating a variety across the day helps you get all the essential amino acids. Combining foods like beans + rice or hummus + whole wheat pita gives a complete protein profile."
  },
  {
    id: 'caffeine',
    keywords: ['caffeine', 'energy drink', 'coffee', 'pre-workout stimulant', 'monster', 'red bull'],
    title: 'Caffeine & energy drinks',
    response:
      "Energy drinks and high-caffeine pre-workouts aren't recommended for teens — they can cause a racing heart, anxiety, poor sleep, and dehydration, and many have very high caffeine and sugar. " +
      "Health authorities suggest teens keep caffeine low (well under ~100mg/day, and many recommend avoiding energy drinks entirely). Better pre-workout energy comes from good sleep, a carb snack, and water. If you feel you 'need' caffeine to get through the day, that's usually a sign to look at your sleep."
  },
  {
    id: 'warmup-cooldown',
    keywords: ['warm up', 'warmup', 'cool down', 'cooldown', 'stretch before', 'stretch after', 'dynamic stretch'],
    title: 'Warm-up & cool-down',
    response:
      "Warm up for about 5 minutes before training with light cardio (jog, jumping jacks) and dynamic movements (leg swings, arm circles, bodyweight squats) — this raises your heart rate and prepares joints and muscles, lowering injury risk. " +
      "Save static stretching (holding a stretch) for AFTER your workout as part of a cool-down, when muscles are warm. A few minutes of easy walking plus stretching the muscles you trained helps recovery and flexibility."
  },
  {
    id: 'getting-started',
    keywords: ['how do i start', 'getting started', 'beginner', 'just starting', 'new to working out', 'where to begin', 'first workout'],
    title: 'Getting started',
    response:
      "Welcome — starting is the hardest part, so well done! Begin with 2-3 days per week, focus on learning good form with bodyweight movements (squats, push-ups or incline push-ups, glute bridges, planks), and keep sessions short (20-30 min) at first. " +
      "Consistency beats intensity: a routine you can keep up for months matters far more than a brutal workout you do once. Use the app's plan, log your sessions, and increase difficulty gradually as movements start to feel easy."
  },
  {
    id: 'no-equipment',
    keywords: ['no equipment', 'home workout', 'without weights', 'bodyweight', 'no gym', 'work out at home'],
    title: 'Training with no equipment',
    response:
      "You can build real strength and fitness at home with zero equipment. Bodyweight squats, lunges, push-ups (or incline push-ups), glute bridges, planks, and mountain climbers cover most major muscles. " +
      "To keep progressing without weights, make moves harder over time: more reps, slower tempo, pauses, harder variations (e.g., incline → standard → decline push-ups), or less rest. Household items (a backpack with books) can add resistance when you're ready."
  },
  {
    id: 'consistency',
    keywords: ['consistent', 'habit', 'routine', 'stick with it', 'how often', 'how long to see results', 'results'],
    title: 'Consistency & results',
    response:
      "Visible results take time — often 4-8 weeks to notice strength and fitness changes, and longer for bigger changes, which is completely normal. The biggest predictor of progress is consistency over months. " +
      "Tips that help: schedule workouts like appointments, start smaller than you think you should, track your sessions (the app's streaks and logs help), and focus on habits (showing up) rather than perfection. Progress isn't linear — some weeks feel harder, and that's okay."
  },
  {
    id: 'spot-reduction',
    keywords: ['belly fat', 'lose belly', 'spot reduce', 'target fat', 'tone my', 'slim my', 'reduce thigh'],
    title: 'Spot reduction myth',
    response:
      "You can't choose where your body loses fat from — 'spot reduction' (e.g., doing crunches to lose belly fat) is a myth supported by the research. Where you store and lose fat is mostly down to genetics. " +
      "What works is overall healthy habits: a balanced diet, full-body strength training, regular activity, and good sleep. Core exercises strengthen the muscles underneath, but the way to reveal them is reducing overall body fat gradually — and as a teen, health and strength are far better goals than chasing a specific look."
  },
  {
    id: 'cardio-vs-weights',
    keywords: ['cardio or weights', 'cardio vs', 'should i do cardio', 'lifting vs cardio', 'both cardio'],
    title: 'Cardio vs. strength training',
    response:
      "You don't have to choose — both are valuable and the guidelines recommend a mix. Aim for at least 60 minutes of activity most days, including muscle-strengthening work 3 days a week (CDC/WHO). " +
      "Cardio (running, cycling, sports, jump rope) builds heart and lung fitness and endurance; strength training builds muscle, bone density, and metabolism. A simple weekly plan might combine 2-3 strength days with cardio or sport on other days. Pick activities you enjoy so you'll keep doing them."
  },
  {
    id: 'rest-between-sets',
    keywords: ['rest between sets', 'how long rest', 'rest time', 'how many sets', 'how many reps', 'sets and reps'],
    title: 'Sets, reps & rest',
    response:
      "Good general ranges for teens: 2-4 sets of an exercise, with rep ranges depending on your goal — about 12-15+ reps for endurance/toning, 8-12 for muscle building, and 6-8 for strength (with lighter loads and great form at your age). " +
      "Rest about 30-60 seconds between sets for higher-rep work, and up to 90 seconds for heavier strength work. The right weight is one where the last 1-2 reps are challenging but your form stays clean. Your workout plan in the app already sets these for your goal."
  },
  {
    id: 'snacking',
    keywords: ['snack', 'healthy snacks', 'what to snack', 'hungry between meals'],
    title: 'Smart snacking',
    response:
      "Snacks are a normal, useful part of a teen's day — they help with energy and getting enough nutrients. Aim for snacks that combine protein or fiber with carbs so they actually keep you full: fruit with peanut butter, Greek yogurt and berries, hummus and veggies, cheese and whole-grain crackers, edamame, or a handful of nuts and fruit. " +
      "Check the app's Diet plan for snack ideas matched to your cuisine and preferences."
  },
  {
    id: 'stress',
    keywords: ['stress', 'anxious', 'anxiety', 'exam stress', 'overwhelmed', 'mental health'],
    title: 'Stress & wellbeing',
    response:
      "Exercise is one of the best natural tools for managing stress — even a short walk or workout can lift your mood thanks to endorphins. Good sleep, regular meals, time outdoors, and limiting late-night screens also help a lot. " +
      "That said, if you're feeling persistently anxious, down, or overwhelmed, please talk to a parent, school counselor, or doctor — reaching out is a sign of strength, and support really helps. I'm here for fitness and nutrition guidance, but trusted people in your life come first for how you're feeling."
  },
  {
    id: 'cramps',
    keywords: ['cramp', 'muscle cramp', 'stitch', 'dizzy', 'lightheaded during'],
    title: 'Cramps & feeling unwell',
    response:
      "Occasional muscle cramps can come from dehydration, not warming up, or pushing too hard too fast — drink water, ease off, gently stretch the muscle, and make sure you're eating enough (including fruits/veggies for electrolytes like potassium and magnesium). " +
      "If you feel dizzy, lightheaded, very short of breath, or have chest pain or sharp joint pain during exercise, STOP, rest, hydrate, and tell a trusted adult. Anything that keeps happening is worth checking with a doctor."
  },
  {
    id: 'default',
    keywords: [],
    title: "Let's talk fitness & nutrition",
    response:
      "I can help with questions about workouts, nutrition, recovery, hydration, sleep, motivation, and healthy habits for teens. " +
      "Try asking things like \"How much protein do I need?\", \"Is it bad to feel sore after a workout?\", or \"What should I eat before a workout?\". " +
      "Remember: I provide general, evidence-based education — for any medical concerns, please talk to a doctor or trusted adult."
  }
];

function findCoachResponse(message) {
  const text = (message || '').toLowerCase();
  let best = null;
  let bestScore = 0;
  for (const topic of COACH_TOPICS) {
    if (topic.id === 'default') continue;
    let score = 0;
    for (const k of topic.keywords) {
      if (text.includes(k)) {
        // Longer / multi-word keyword matches are stronger signals than short ones.
        score += k.includes(' ') ? 3 : 1;
        if (k.length >= 6) score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }
  return best || COACH_TOPICS.find(t => t.id === 'default');
}

const COACH_SUGGESTIONS = [
  'How much protein do I need?',
  'What should I eat before and after a workout?',
  'Is it normal to feel sore after working out?',
  'How do I get started as a beginner?',
  'Are carbs bad for me?',
  'How can I improve my posture?',
  'How much water should I drink daily?',
  'Can I build muscle with no equipment?',
  'How do I safely increase my workout difficulty?',
  'Are energy drinks ok before a workout?',
  "I don't feel motivated today, any tips?",
  'How do I lose belly fat?'
];
