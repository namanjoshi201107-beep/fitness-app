// Exercise library — evidence-informed cues based on general guidance from
// ACSM (American College of Sports Medicine), NSCA youth resistance training
// position statements, and NHS/CDC youth physical activity guidelines.
// Animations are CSS-based illustrations (no external video dependency).

const EXERCISES = [
  // ---------------- LEGS ----------------
  {
    id: 'bodyweight-squat',
    name: 'Bodyweight Squat',
    category: 'legs',
    equipment: ['none'],
    level: 'beginner',
    animation: 'squat',
    muscles: ['Quadriceps', 'Glutes', 'Hamstrings', 'Core'],
    instructions: [
      'Stand with feet shoulder-width apart, toes slightly turned out.',
      'Keep your chest up and core braced.',
      'Push your hips back and bend your knees as if sitting into a chair.',
      'Lower until thighs are roughly parallel to the floor (or as far as comfortable).',
      'Drive through your heels to stand back up, squeezing your glutes at the top.'
    ],
    commonMistakes: [
      'Letting the knees cave inward',
      'Heels lifting off the ground',
      'Rounding the lower back',
      'Looking down instead of forward'
    ],
    safetyTips: [
      'Master bodyweight form before adding any extra load.',
      'Stop if you feel sharp knee or back pain — mild muscle fatigue is normal, joint pain is not.',
      'Warm up with 5 minutes of light cardio and leg swings first.'
    ],
    modifications: {
      easier: 'Box/Chair Squat — squat down and lightly tap a chair seat before standing back up to build confidence with depth.',
      harder: 'Goblet Squat — hold a light dumbbell or water jug close to your chest for added resistance.'
    },
    progression: 'Once 3 sets of 12-15 feel easy with great form, add a light weight (dumbbell/backpack) before increasing reps further.'
  },
  {
    id: 'lunge',
    name: 'Forward Lunge',
    category: 'legs',
    equipment: ['none'],
    level: 'beginner',
    animation: 'lunge',
    muscles: ['Quadriceps', 'Glutes', 'Hamstrings', 'Calves'],
    instructions: [
      'Stand tall with feet hip-width apart.',
      'Step forward with one leg and lower your hips until both knees are bent ~90°.',
      'Keep your front knee aligned over your ankle, not past your toes.',
      'Push back through the front heel to return to standing.',
      'Alternate legs each rep.'
    ],
    commonMistakes: [
      'Letting the front knee travel too far past the toes',
      'Taking too short a step, causing knee strain',
      'Leaning the torso too far forward'
    ],
    safetyTips: [
      'Hold onto a wall or chair for balance while learning the movement.',
      'Keep movements controlled — avoid bouncing at the bottom.'
    ],
    modifications: {
      easier: 'Reverse Lunge — step backward instead of forward; gentler on the front knee.',
      harder: 'Walking Lunges or add light dumbbells in each hand.'
    },
    progression: 'Increase reps before adding load. Add light dumbbells only once form is consistent for 3x10 per leg.'
  },
  {
    id: 'glute-bridge',
    name: 'Glute Bridge',
    category: 'legs',
    equipment: ['none'],
    level: 'beginner',
    animation: 'plank',
    muscles: ['Glutes', 'Hamstrings', 'Lower back', 'Core'],
    instructions: [
      'Lie on your back with knees bent, feet flat on the floor, hip-width apart.',
      'Press through your heels and squeeze your glutes to lift your hips toward the ceiling.',
      'Pause at the top, forming a straight line from shoulders to knees.',
      'Lower with control back to the start.'
    ],
    commonMistakes: [
      'Overarching the lower back instead of squeezing glutes',
      'Pushing through toes rather than heels'
    ],
    safetyTips: ['Gentle on joints — a great warm-up or beginner posterior-chain exercise.'],
    modifications: {
      easier: 'Reduce range of motion (lift hips just a few inches).',
      harder: 'Single-Leg Glute Bridge — extend one leg straight while bridging with the other.'
    },
    progression: 'Progress to single-leg bridges, then add a light weight on the hips.'
  },
  {
    id: 'calf-raise',
    name: 'Standing Calf Raise',
    category: 'legs',
    equipment: ['none'],
    level: 'beginner',
    animation: 'squat',
    muscles: ['Calves'],
    instructions: [
      'Stand tall, feet hip-width apart (use a wall for balance if needed).',
      'Rise up onto the balls of your feet as high as possible.',
      'Pause briefly, then lower slowly back down.'
    ],
    commonMistakes: ['Rushing the movement', 'Not using a full range of motion'],
    safetyTips: ['Perform near a wall or rail for balance.'],
    modifications: {
      easier: 'Perform seated.',
      harder: 'Single-leg calf raises or do them on a step for greater range of motion.'
    },
    progression: 'Add reps first, then try single-leg variation.'
  },

  // ---------------- CHEST ----------------
  {
    id: 'pushup',
    name: 'Push-Up',
    category: 'chest',
    equipment: ['none'],
    level: 'beginner',
    animation: 'pushup',
    muscles: ['Chest', 'Shoulders', 'Triceps', 'Core'],
    instructions: [
      'Start in a high plank with hands slightly wider than shoulders.',
      'Keep your body in a straight line from head to heels.',
      'Lower your chest toward the floor by bending the elbows ~45° from your body.',
      'Push back up to the starting position without locking elbows aggressively.'
    ],
    commonMistakes: [
      'Sagging hips or raised hips ("piking")',
      'Flaring elbows straight out to the sides',
      'Only completing a partial range of motion'
    ],
    safetyTips: [
      'Build up with knee push-ups or incline push-ups first — there is no rush to do full push-ups.',
      'Keep neck neutral; don\'t crane your head forward.'
    ],
    modifications: {
      easier: 'Incline Push-Up (hands on a table/bench) or Knee Push-Up.',
      harder: 'Decline Push-Up (feet elevated) or slow-tempo push-ups (3-sec lowering).'
    },
    progression: 'Move from incline → knee → full push-up → decline as strength builds, focusing on full range of motion at each stage.'
  },
  {
    id: 'incline-pushup',
    name: 'Incline Push-Up',
    category: 'chest',
    equipment: ['none'],
    level: 'beginner',
    animation: 'pushup',
    muscles: ['Chest', 'Shoulders', 'Triceps'],
    instructions: [
      'Place both hands on a sturdy table, bench, or wall at chest height.',
      'Walk feet back so your body forms a straight line.',
      'Lower your chest toward the surface, then push back up.'
    ],
    commonMistakes: ['Sagging hips', 'Using an unstable surface'],
    safetyTips: ['Great starting point for beginners — choose a higher surface for an easier version.'],
    modifications: {
      easier: 'Use a higher surface (counter or wall).',
      harder: 'Use a lower surface (chair, bench) to progress toward a standard push-up.'
    },
    progression: 'Gradually lower the surface height over weeks until ready for floor push-ups.'
  },
  {
    id: 'chest-press-band',
    name: 'Resistance Band Chest Press',
    category: 'chest',
    equipment: ['bands'],
    level: 'beginner',
    animation: 'pushup',
    muscles: ['Chest', 'Shoulders', 'Triceps'],
    instructions: [
      'Anchor a resistance band behind you at chest height (e.g., around a pole or door anchor).',
      'Hold one handle in each hand, step forward to create tension.',
      'Press both hands forward until arms are extended, then return with control.'
    ],
    commonMistakes: ['Using momentum/jerking', 'Shrugging shoulders up toward ears'],
    safetyTips: ['Check the band for tears before use.', 'Keep a slight bend in the elbows at full extension.'],
    modifications: {
      easier: 'Use a lighter band or stand closer to the anchor.',
      harder: 'Use a heavier band or perform one arm at a time.'
    },
    progression: 'Increase band resistance gradually once 3x12-15 feels comfortable.'
  },
  {
    id: 'dumbbell-bench-press',
    name: 'Dumbbell Bench Press',
    category: 'chest',
    equipment: ['dumbbells', 'bench'],
    level: 'intermediate',
    animation: 'pushup',
    muscles: ['Chest', 'Shoulders', 'Triceps'],
    instructions: [
      'Lie on a flat bench holding a light dumbbell in each hand at chest level.',
      'Press the dumbbells up until your arms are extended (not locked).',
      'Lower with control back to chest level.'
    ],
    commonMistakes: ['Using weight that is too heavy for controlled reps', 'Arching the back excessively', 'Letting dumbbells drift unevenly'],
    safetyTips: [
      'Always have a spotter or training partner when learning, especially with free weights.',
      'Start very light — focus on smooth, controlled motion before adding weight.'
    ],
    modifications: {
      easier: 'Use resistance bands or just bodyweight push-ups instead.',
      harder: 'Increase weight slightly only after 3x10-12 feels easy with perfect form.'
    },
    progression: 'Increase load in small increments (1-2 kg) only when all sets are completed with good form.'
  },

  // ---------------- BACK ----------------
  {
    id: 'superman',
    name: 'Superman Hold',
    category: 'back',
    equipment: ['none'],
    level: 'beginner',
    animation: 'plank',
    muscles: ['Lower back', 'Glutes', 'Shoulders'],
    instructions: [
      'Lie face down with arms extended overhead.',
      'Simultaneously lift your arms, chest, and legs a few inches off the floor.',
      'Hold briefly, squeezing your glutes and back muscles.',
      'Lower with control.'
    ],
    commonMistakes: ['Jerking up too fast', 'Overextending the neck'],
    safetyTips: ['Move slowly and with control — this is a small range-of-motion exercise.'],
    modifications: {
      easier: 'Lift only the upper body or only the legs at a time.',
      harder: 'Hold for longer (up to 20-30 sec) or add small arm circles while holding.'
    },
    progression: 'Increase hold time gradually from 5-10 sec up to 20-30 sec.'
  },
  {
    id: 'bent-over-row-band',
    name: 'Resistance Band Row',
    category: 'back',
    equipment: ['bands'],
    level: 'beginner',
    animation: 'curl',
    muscles: ['Upper back', 'Lats', 'Biceps', 'Rear shoulders'],
    instructions: [
      'Anchor a band at chest height or step on it with both feet.',
      'Hinge slightly forward at the hips with a flat back.',
      'Pull the band toward your torso, squeezing shoulder blades together.',
      'Slowly return to the start with control.'
    ],
    commonMistakes: ['Rounding the back', 'Using arms only without engaging back muscles'],
    safetyTips: ['Keep core tight to protect the lower back.'],
    modifications: {
      easier: 'Perform seated with the band anchored to a sturdy point.',
      harder: 'Use a heavier band or slow the tempo (3 sec pull, 3 sec release).'
    },
    progression: 'Increase band tension once 3x12-15 is easy with good posture.'
  },
  {
    id: 'pullup',
    name: 'Pull-Up (Assisted/Negative)',
    category: 'back',
    equipment: ['pull-up bar'],
    level: 'intermediate',
    animation: 'pullup',
    muscles: ['Lats', 'Upper back', 'Biceps'],
    instructions: [
      'Grip the bar slightly wider than shoulder-width, palms facing away.',
      'Pull your shoulder blades down and back, then pull your chin toward the bar.',
      'Lower yourself slowly and with control.'
    ],
    commonMistakes: ['Using momentum/kipping when not appropriate for a beginner', 'Not using full range of motion'],
    safetyTips: [
      'Most teens cannot yet do a strict pull-up — that\'s completely normal and not a problem.',
      'Use a resistance band looped over the bar for assistance, or a chair to assist the push-off.'
    ],
    modifications: {
      easier: 'Negative pull-ups (jump/step to the top, lower very slowly) or banded assisted pull-ups, or lat pulldowns with a band.',
      harder: 'Add a slow 3-5 second lowering phase, or a small amount of added weight once strict pull-ups are easy.'
    },
    progression: 'Assisted/negative reps → unassisted singles → sets of 3-5 strict pull-ups over weeks to months.'
  },
  {
    id: 'lat-pulldown-band',
    name: 'Band Lat Pulldown',
    category: 'back',
    equipment: ['bands'],
    level: 'beginner',
    animation: 'pullup',
    muscles: ['Lats', 'Upper back', 'Biceps'],
    instructions: [
      'Anchor a band to a high point (door anchor, pull-up bar).',
      'Kneel or sit, grasp the band with both hands overhead.',
      'Pull the band down toward your chest, leading with your elbows.',
      'Slowly return to the start.'
    ],
    commonMistakes: ['Leaning back excessively', 'Using the arms only, not the back'],
    safetyTips: ['Check anchor point is secure before pulling.'],
    modifications: {
      easier: 'Use a lighter band.',
      harder: 'Use a heavier band or single-arm variation.'
    },
    progression: 'Work toward assisted pull-ups once band pulldowns feel strong for 3x12.'
  },

  // ---------------- SHOULDERS ----------------
  {
    id: 'pike-pushup',
    name: 'Pike Push-Up',
    category: 'shoulders',
    equipment: ['none'],
    level: 'intermediate',
    animation: 'pushup',
    muscles: ['Shoulders', 'Triceps', 'Upper back'],
    instructions: [
      'Start in a downward-dog position with hips lifted high, forming an inverted V.',
      'Bend your elbows to lower the top of your head toward the floor.',
      'Push back up to the starting position.'
    ],
    commonMistakes: ['Letting elbows flare too wide', 'Not keeping hips lifted'],
    safetyTips: ['Go slowly — this places more load on the shoulders than a regular push-up.'],
    modifications: {
      easier: 'Reduce range of motion or perform with hands elevated on a step.',
      harder: 'Elevate feet on a low platform to increase the angle.'
    },
    progression: 'Increase range of motion and reps gradually before progressing to feet-elevated versions.'
  },
  {
    id: 'lateral-raise-band',
    name: 'Band Lateral Raise',
    category: 'shoulders',
    equipment: ['bands'],
    level: 'beginner',
    animation: 'curl',
    muscles: ['Shoulders (lateral deltoid)'],
    instructions: [
      'Stand on the middle of a light resistance band, holding one end in each hand.',
      'With a slight bend in the elbows, raise your arms out to the sides until roughly shoulder height.',
      'Lower with control.'
    ],
    commonMistakes: ['Shrugging the shoulders up', 'Raising arms above shoulder height', 'Using a band that\'s too heavy'],
    safetyTips: ['Use light resistance — this is a small, isolation movement.'],
    modifications: {
      easier: 'Raise to a lower height or use a lighter band.',
      harder: 'Use a heavier band or slow the tempo.'
    },
    progression: 'Increase band tension only once 3x12-15 feels light with controlled form.'
  },
  {
    id: 'shoulder-press-band',
    name: 'Band Overhead Press',
    category: 'shoulders',
    equipment: ['bands'],
    level: 'beginner',
    animation: 'curl',
    muscles: ['Shoulders', 'Triceps', 'Upper chest'],
    instructions: [
      'Stand on the band, holding handles at shoulder height, palms facing forward.',
      'Press both hands overhead until arms are extended (not locked).',
      'Lower with control back to shoulder height.'
    ],
    commonMistakes: ['Arching the lower back excessively', 'Pressing unevenly'],
    safetyTips: ['Brace your core to protect your lower back during the press.'],
    modifications: {
      easier: 'Press one arm at a time or use a lighter band.',
      harder: 'Use a heavier band.'
    },
    progression: 'Increase resistance gradually; prioritize a stable core over heavier bands.'
  },

  // ---------------- ARMS ----------------
  {
    id: 'bicep-curl-dumbbell',
    name: 'Dumbbell Bicep Curl',
    category: 'arms',
    equipment: ['dumbbells'],
    level: 'beginner',
    animation: 'curl',
    muscles: ['Biceps', 'Forearms'],
    instructions: [
      'Stand tall holding a light dumbbell in each hand, arms extended, palms facing forward.',
      'Keeping elbows close to your sides, curl the weights toward your shoulders.',
      'Squeeze at the top, then lower slowly.'
    ],
    commonMistakes: ['Swinging the body to lift the weight', 'Moving the elbows forward/back', 'Using weight that is too heavy'],
    safetyTips: ['Choose a weight you can lift with smooth control for all reps.'],
    modifications: {
      easier: 'Use a resistance band or lighter dumbbells.',
      harder: 'Slow the lowering phase to 3 seconds for extra control challenge.'
    },
    progression: 'Increase weight in small steps (~1 kg) only once 3x12-15 is comfortable with strict form.'
  },
  {
    id: 'tricep-dip-bench',
    name: 'Bench Tricep Dip',
    category: 'arms',
    equipment: ['bench'],
    level: 'beginner',
    animation: 'pushup',
    muscles: ['Triceps', 'Shoulders', 'Chest'],
    instructions: [
      'Sit on the edge of a sturdy bench/chair, hands gripping the edge beside your hips.',
      'Walk your feet forward and slide your hips off the bench.',
      'Bend your elbows to lower your body, then press back up.'
    ],
    commonMistakes: ['Lowering too far, causing shoulder strain', 'Letting shoulders shrug toward ears'],
    safetyTips: ['Keep elbows pointing backward, not flared out.', 'Limit depth to where elbows reach about 90°.'],
    modifications: {
      easier: 'Keep knees bent and feet close to the bench to reduce load.',
      harder: 'Straighten legs further out or elevate feet on another surface.'
    },
    progression: 'Increase reps before increasing range of motion or elevating feet.'
  },
  {
    id: 'plank-shoulder-tap',
    name: 'Plank Shoulder Taps',
    category: 'arms',
    equipment: ['none'],
    level: 'beginner',
    animation: 'plank',
    muscles: ['Core', 'Shoulders', 'Arms'],
    instructions: [
      'Start in a high plank position with hands under shoulders.',
      'Without rotating your hips, lift one hand to tap the opposite shoulder.',
      'Return it to the floor and repeat on the other side.'
    ],
    commonMistakes: ['Hips swaying side to side', 'Holding breath'],
    safetyTips: ['Widen your feet stance for more stability if needed.'],
    modifications: {
      easier: 'Perform from a kneeling plank position.',
      harder: 'Slow the tempo or add a small push-up between taps.'
    },
    progression: 'Increase total taps per set or slow the movement for more core control.'
  },

  // ---------------- CORE ----------------
  {
    id: 'plank',
    name: 'Forearm Plank',
    category: 'core',
    equipment: ['none'],
    level: 'beginner',
    animation: 'plank',
    muscles: ['Core (abs, obliques)', 'Shoulders', 'Glutes'],
    instructions: [
      'Place forearms on the floor, elbows under shoulders.',
      'Extend legs back, balancing on toes, forming a straight line head-to-heels.',
      'Brace your core and squeeze your glutes. Breathe normally.',
      'Hold for the prescribed time.'
    ],
    commonMistakes: ['Hips sagging toward the floor', 'Hips raised too high', 'Holding breath'],
    safetyTips: ['Quality over duration — a 20-second perfect plank beats a 60-second sagging one.'],
    modifications: {
      easier: 'Perform on knees instead of toes.',
      harder: 'Lift one foot slightly off the floor, alternating sides.'
    },
    progression: 'Add 5-10 seconds to your hold time each week as it becomes manageable.'
  },
  {
    id: 'dead-bug',
    name: 'Dead Bug',
    category: 'core',
    equipment: ['none'],
    level: 'beginner',
    animation: 'plank',
    muscles: ['Core (deep abdominals)'],
    instructions: [
      'Lie on your back with arms reaching toward the ceiling and knees bent at 90° (tabletop position).',
      'Slowly lower one arm and the opposite leg toward the floor while keeping your lower back flat.',
      'Return to the start and repeat on the other side.'
    ],
    commonMistakes: ['Lower back arching off the floor', 'Moving too fast'],
    safetyTips: ['Keep movements slow and controlled — this is about core control, not speed.'],
    modifications: {
      easier: 'Move only the arms or only the legs at first.',
      harder: 'Slow the tempo further or hold a light object between the hands.'
    },
    progression: 'Increase reps/slow tempo before adding any resistance.'
  },
  {
    id: 'bicycle-crunch',
    name: 'Bicycle Crunch',
    category: 'core',
    equipment: ['none'],
    level: 'beginner',
    animation: 'plank',
    muscles: ['Core (abs, obliques)'],
    instructions: [
      'Lie on your back, hands lightly behind your head, knees bent.',
      'Lift shoulder blades off the floor and bring one knee toward the opposite elbow.',
      'Alternate sides in a smooth, controlled pedaling motion.'
    ],
    commonMistakes: ['Pulling on the neck with the hands', 'Moving too fast with poor control'],
    safetyTips: ['Keep the motion slow and controlled rather than fast and jerky.'],
    modifications: {
      easier: 'Perform fewer reps with feet staying closer to the floor.',
      harder: 'Slow the tempo significantly (3 sec per side).'
    },
    progression: 'Increase reps gradually, prioritizing control over speed.'
  },
  {
    id: 'side-plank',
    name: 'Side Plank',
    category: 'core',
    equipment: ['none'],
    level: 'beginner',
    animation: 'plank',
    muscles: ['Obliques', 'Shoulders', 'Glutes'],
    instructions: [
      'Lie on your side, propped up on one forearm, elbow under shoulder.',
      'Stack your feet and lift your hips so your body forms a straight line.',
      'Hold, keeping hips lifted and core braced. Repeat on the other side.'
    ],
    commonMistakes: ['Hips dropping toward the floor', 'Shoulder collapsing toward the ear'],
    safetyTips: ['Start with shorter holds and build up gradually.'],
    modifications: {
      easier: 'Bend the bottom knee and rest it on the floor for support.',
      harder: 'Lift the top leg slightly while holding.'
    },
    progression: 'Add 5 seconds to your hold time each week per side.'
  },

  // ---------------- FULL BODY / CARDIO / ENDURANCE ----------------
  {
    id: 'jumping-jacks',
    name: 'Jumping Jacks',
    category: 'cardio',
    equipment: ['none'],
    level: 'beginner',
    animation: 'jumpingjack',
    muscles: ['Full body', 'Cardiovascular system'],
    instructions: [
      'Stand with feet together, arms at your sides.',
      'Jump while spreading your feet shoulder-width apart and raising your arms overhead.',
      'Jump back to the starting position.',
      'Repeat at a steady, sustainable pace.'
    ],
    commonMistakes: ['Landing flat-footed/hard on the knees', 'Going too fast and losing form'],
    safetyTips: ['Land softly through the balls of your feet.'],
    modifications: {
      easier: 'Step side-to-side instead of jumping (low-impact version).',
      harder: 'Increase pace or duration.'
    },
    progression: 'Increase duration from 30 sec up to 60+ sec as fitness improves.'
  },
  {
    id: 'high-knees',
    name: 'High Knees',
    category: 'cardio',
    equipment: ['none'],
    level: 'beginner',
    animation: 'jumpingjack',
    muscles: ['Legs', 'Core', 'Cardiovascular system'],
    instructions: [
      'Stand tall and jog in place, driving your knees up toward hip height.',
      'Pump your arms naturally and stay light on your feet.'
    ],
    commonMistakes: ['Leaning too far back', 'Knees not reaching hip height'],
    safetyTips: ['Maintain a steady, sustainable pace — this should feel challenging but controlled.'],
    modifications: {
      easier: 'March in place at a slower pace.',
      harder: 'Increase speed or add small arm movements.'
    },
    progression: 'Increase duration gradually (e.g., 20s → 45s intervals).'
  },
  {
    id: 'mountain-climbers',
    name: 'Mountain Climbers',
    category: 'cardio',
    equipment: ['none'],
    level: 'beginner',
    animation: 'plank',
    muscles: ['Core', 'Shoulders', 'Legs', 'Cardiovascular system'],
    instructions: [
      'Start in a high plank position.',
      'Drive one knee toward your chest, then quickly switch legs in a running motion.',
      'Keep your hips low and core engaged throughout.'
    ],
    commonMistakes: ['Hips piking up too high', 'Hands positioned too far forward'],
    safetyTips: ['Slow the pace down if form starts to break.'],
    modifications: {
      easier: 'Step the knees in slowly instead of running.',
      harder: 'Increase speed for a cardio challenge.'
    },
    progression: 'Increase duration of work intervals over time (e.g., 20s → 40s).'
  },
  {
    id: 'walking-jogging',
    name: 'Brisk Walk / Light Jog',
    category: 'cardio',
    equipment: ['none'],
    level: 'beginner',
    animation: 'jumpingjack',
    muscles: ['Cardiovascular system', 'Legs'],
    instructions: [
      'Walk or jog at a pace where you can still talk in short sentences (moderate intensity).',
      'Maintain good posture, relaxed shoulders, and a natural arm swing.',
      'Gradually build up duration over weeks.'
    ],
    commonMistakes: ['Starting too fast and burning out', 'Skipping a warm-up/cool-down'],
    safetyTips: ['Wear proper supportive shoes.', 'Stay hydrated, especially in warm weather.'],
    modifications: {
      easier: 'Shorter duration brisk walks.',
      harder: 'Add short jogging intervals within a longer walk.'
    },
    progression: 'Increase total time by ~10% per week (e.g., 20 min → 22 min) rather than big jumps.'
  },
  {
    id: 'cat-cow-stretch',
    name: 'Cat-Cow Stretch',
    category: 'mobility',
    equipment: ['none'],
    level: 'beginner',
    animation: 'plank',
    muscles: ['Spine mobility', 'Core'],
    instructions: [
      'Start on hands and knees (tabletop position).',
      'Inhale, drop your belly and lift your chest and tailbone (Cow).',
      'Exhale, round your spine toward the ceiling, tucking chin and tailbone (Cat).',
      'Flow slowly between the two positions.'
    ],
    commonMistakes: ['Moving too fast', 'Forcing the range of motion'],
    safetyTips: ['Move within a comfortable range — this is a gentle mobility drill.'],
    modifications: { easier: 'Smaller range of motion.', harder: 'Hold each position for a few breaths.' },
    progression: 'Use as a daily mobility/warm-up routine; increase hold time at end ranges.'
  },
  {
    id: 'childs-pose-stretch',
    name: "Child's Pose / Hip Flexor Stretch",
    category: 'mobility',
    equipment: ['none'],
    level: 'beginner',
    animation: 'plank',
    muscles: ['Hips', 'Lower back', 'Shoulders'],
    instructions: [
      'Kneel on the floor, big toes touching, knees spread wide.',
      'Sit hips back toward heels and reach arms forward, lowering chest toward the floor.',
      'Hold and breathe deeply, relaxing into the stretch.'
    ],
    commonMistakes: ['Bouncing in the stretch', 'Holding breath'],
    safetyTips: ['Stretching should feel like gentle tension, never pain.'],
    modifications: { easier: 'Place a cushion under hips/knees.', harder: 'Walk hands further to one side for a side stretch.' },
    progression: 'Hold for 20-30 seconds, gradually working up to 60 seconds.'
  },
  {
    id: 'shoulder-rolls-posture',
    name: 'Shoulder Rolls & Wall Angels',
    category: 'mobility',
    equipment: ['none'],
    level: 'beginner',
    animation: 'curl',
    muscles: ['Upper back', 'Shoulders', 'Posture muscles'],
    instructions: [
      'Stand or sit tall. Roll shoulders backward in slow circles 10 times.',
      'For wall angels: stand with back against a wall, arms in a goalpost position, slide arms up and down while keeping contact with the wall.'
    ],
    commonMistakes: ['Arching the lower back away from the wall', 'Rushing the movement'],
    safetyTips: ['Great for counteracting "tech neck" and slouched posture from sitting/screen time.'],
    modifications: { easier: 'Smaller range of motion on wall angels.', harder: 'Slow tempo and more reps.' },
    progression: 'Perform daily as part of a posture routine; increase reps over time.'
  }
];

const MUSCLE_GROUPS = [
  { id: 'legs', label: 'Legs', emoji: '🦵' },
  { id: 'chest', label: 'Chest', emoji: '💪' },
  { id: 'back', label: 'Back', emoji: '🔙' },
  { id: 'shoulders', label: 'Shoulders', emoji: '🤷' },
  { id: 'arms', label: 'Arms', emoji: '💪' },
  { id: 'core', label: 'Core', emoji: '🧘' },
  { id: 'cardio', label: 'Cardio', emoji: '🏃' },
  { id: 'mobility', label: 'Mobility/Posture', emoji: '🤸' }
];

function getExerciseById(id) {
  return EXERCISES.find(e => e.id === id);
}

function getExercisesByCategory(category) {
  return EXERCISES.filter(e => e.category === category);
}

function exercisesForEquipment(equipmentList) {
  // 'none' bodyweight exercises always included
  return EXERCISES.filter(e => e.equipment.every(eq => eq === 'none' || equipmentList.includes(eq)));
}
