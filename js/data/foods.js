// Food database — approximate macro values based on typical USDA/verified
// nutrition database figures for common preparations. Values are per
// described serving and are estimates for planning purposes, not exact lab
// measurements.
//
// diet ranking (most -> least restrictive): vegan(0) < vegetarian(1) < pescatarian(2) < omnivore(3)
// A food is eligible for a user on diet X if FOOD_DIET_RANK[food.diet] <= FOOD_DIET_RANK[X]

const FOOD_DIET_RANK = { vegan: 0, vegetarian: 1, pescatarian: 2, omnivore: 3 };

const FOODS = [
  // ================= INDIAN =================
  { id: 'in-1', name: 'Vegetable Poha with peanuts', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast'], calories: 280, protein: 7, carbs: 45, fats: 8, fiber: 5, note: 'Flattened rice with turmeric, peas, peanuts — good source of iron from fortified rice.' },
  { id: 'in-2', name: 'Masala oats with vegetables', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast'], calories: 260, protein: 8, carbs: 42, fats: 6, fiber: 7 },
  { id: 'in-3', name: 'Greek-style dahi (curd) with banana & honey', cuisine: 'indian', diet: 'vegetarian', mealType: ['breakfast', 'snack'], calories: 220, protein: 12, carbs: 30, fats: 5, fiber: 2, note: 'Curd provides calcium and protein for bone development.' },
  { id: 'in-4', name: 'Rajma (kidney bean curry) with brown rice', cuisine: 'indian', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 480, protein: 18, carbs: 75, fats: 9, fiber: 14, note: 'Legumes are an excellent plant protein and fiber source.' },
  { id: 'in-5', name: 'Chana masala with whole wheat roti (2)', cuisine: 'indian', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 460, protein: 17, carbs: 70, fats: 10, fiber: 12 },
  { id: 'in-6', name: 'Paneer tikka with mixed vegetables', cuisine: 'indian', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 420, protein: 24, carbs: 18, fats: 26, fiber: 5, note: 'Paneer (cottage cheese) is a strong protein and calcium source.' },
  { id: 'in-7', name: 'Tandoori fish with cucumber salad', cuisine: 'indian', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 380, protein: 34, carbs: 8, fats: 18, fiber: 3, note: 'Fish provides omega-3 fatty acids supporting heart and brain health.' },
  { id: 'in-8', name: 'Chicken curry with brown rice', cuisine: 'indian', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 520, protein: 35, carbs: 60, fats: 14, fiber: 6 },
  { id: 'in-9', name: 'Roasted chana (chickpea) snack', cuisine: 'indian', diet: 'vegan', mealType: ['snack'], calories: 160, protein: 8, carbs: 22, fats: 4, fiber: 6 },
  { id: 'in-10', name: 'Mixed fruit chaat (apple, papaya, pomegranate)', cuisine: 'indian', diet: 'vegan', mealType: ['snack'], calories: 120, protein: 2, carbs: 28, fats: 0, fiber: 5, note: 'Rich in vitamin C and antioxidants.' },
  { id: 'in-11', name: 'Sprouted moong salad', cuisine: 'indian', diet: 'vegan', mealType: ['snack', 'lunch'], calories: 150, protein: 9, carbs: 22, fats: 2, fiber: 7 },
  { id: 'in-12', name: 'Egg bhurji with whole wheat toast', cuisine: 'indian', diet: 'vegetarian', mealType: ['breakfast'], calories: 320, protein: 18, carbs: 28, fats: 14, fiber: 4, note: 'Note: eggs included for "vegetarian" (lacto-ovo) — adjust if strictly egg-free.' },

  // ================= MEXICAN =================
  { id: 'mx-1', name: 'Black bean & veggie breakfast burrito', cuisine: 'mexican', diet: 'vegan', mealType: ['breakfast'], calories: 380, protein: 14, carbs: 58, fats: 10, fiber: 12 },
  { id: 'mx-2', name: 'Scrambled egg & cheese breakfast tacos (2)', cuisine: 'mexican', diet: 'vegetarian', mealType: ['breakfast'], calories: 360, protein: 19, carbs: 30, fats: 18, fiber: 4 },
  { id: 'mx-3', name: 'Veggie & black bean burrito bowl with brown rice', cuisine: 'mexican', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 520, protein: 18, carbs: 80, fats: 12, fiber: 16 },
  { id: 'mx-4', name: 'Grilled chicken fajita bowl with peppers & rice', cuisine: 'mexican', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 540, protein: 38, carbs: 58, fats: 14, fiber: 8 },
  { id: 'mx-5', name: 'Shrimp & avocado salad with lime', cuisine: 'mexican', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 400, protein: 28, carbs: 18, fats: 22, fiber: 7 },
  { id: 'mx-6', name: 'Bean & cheese quesadilla with salsa', cuisine: 'mexican', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 460, protein: 20, carbs: 50, fats: 18, fiber: 9 },
  { id: 'mx-7', name: 'Guacamole with whole-grain tortilla chips', cuisine: 'mexican', diet: 'vegan', mealType: ['snack'], calories: 220, protein: 4, carbs: 24, fats: 13, fiber: 6, note: 'Avocado provides healthy monounsaturated fats and potassium.' },
  { id: 'mx-8', name: 'Jicama & cucumber sticks with lime and chili', cuisine: 'mexican', diet: 'vegan', mealType: ['snack'], calories: 60, protein: 1, carbs: 14, fats: 0, fiber: 5 },
  { id: 'mx-9', name: 'Mexican corn salad (elote-style, light)', cuisine: 'mexican', diet: 'vegetarian', mealType: ['snack', 'lunch'], calories: 180, protein: 5, carbs: 26, fats: 7, fiber: 4 },

  // ================= CHINESE =================
  { id: 'cn-1', name: 'Vegetable congee (rice porridge)', cuisine: 'chinese', diet: 'vegan', mealType: ['breakfast'], calories: 250, protein: 6, carbs: 50, fats: 3, fiber: 3 },
  { id: 'cn-2', name: 'Soy milk with steamed bun (vegetable bao)', cuisine: 'chinese', diet: 'vegan', mealType: ['breakfast'], calories: 320, protein: 11, carbs: 55, fats: 7, fiber: 4 },
  { id: 'cn-3', name: 'Tofu & vegetable stir-fry with brown rice', cuisine: 'chinese', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 480, protein: 22, carbs: 65, fats: 13, fiber: 8, note: 'Tofu is a complete plant protein source.' },
  { id: 'cn-4', name: 'Steamed fish with ginger & scallion, rice, bok choy', cuisine: 'chinese', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 450, protein: 34, carbs: 50, fats: 9, fiber: 4 },
  { id: 'cn-5', name: 'Chicken & broccoli stir-fry with brown rice', cuisine: 'chinese', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 520, protein: 36, carbs: 58, fats: 13, fiber: 6 },
  { id: 'cn-6', name: 'Egg fried rice with mixed vegetables', cuisine: 'chinese', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 460, protein: 16, carbs: 68, fats: 12, fiber: 5 },
  { id: 'cn-7', name: 'Edamame (steamed soybeans)', cuisine: 'chinese', diet: 'vegan', mealType: ['snack'], calories: 150, protein: 13, carbs: 11, fats: 6, fiber: 6, note: 'Great plant protein and fiber snack.' },
  { id: 'cn-8', name: 'Hot & sour soup (vegetable, light)', cuisine: 'chinese', diet: 'vegan', mealType: ['snack', 'lunch'], calories: 120, protein: 5, carbs: 14, fats: 4, fiber: 2 },
  { id: 'cn-9', name: 'Mandarin orange & rice cakes', cuisine: 'chinese', diet: 'vegan', mealType: ['snack'], calories: 140, protein: 2, carbs: 32, fats: 0, fiber: 3 },

  // ================= ITALIAN =================
  { id: 'it-1', name: 'Whole grain toast with ricotta, honey & berries', cuisine: 'italian', diet: 'vegetarian', mealType: ['breakfast'], calories: 320, protein: 13, carbs: 45, fats: 9, fiber: 6 },
  { id: 'it-2', name: 'Overnight oats with almond milk & fresh fruit', cuisine: 'italian', diet: 'vegan', mealType: ['breakfast'], calories: 300, protein: 8, carbs: 50, fats: 8, fiber: 8 },
  { id: 'it-3', name: 'Whole wheat pasta with tomato, basil & white beans', cuisine: 'italian', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 520, protein: 20, carbs: 85, fats: 9, fiber: 14 },
  { id: 'it-4', name: 'Grilled chicken breast with whole wheat pasta & vegetables', cuisine: 'italian', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 540, protein: 40, carbs: 60, fats: 12, fiber: 7 },
  { id: 'it-5', name: 'Baked salmon with whole grain orzo & spinach', cuisine: 'italian', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 520, protein: 36, carbs: 48, fats: 18, fiber: 6, note: 'Salmon is rich in omega-3 fatty acids (EPA/DHA).' },
  { id: 'it-6', name: 'Caprese salad (mozzarella, tomato, basil) with whole grain bread', cuisine: 'italian', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 440, protein: 20, carbs: 38, fats: 22, fiber: 5 },
  { id: 'it-7', name: 'Minestrone soup with whole grain bread', cuisine: 'italian', diet: 'vegan', mealType: ['lunch', 'snack'], calories: 280, protein: 10, carbs: 45, fats: 5, fiber: 9 },
  { id: 'it-8', name: 'Mixed nuts & dried fruit (small portion)', cuisine: 'italian', diet: 'vegan', mealType: ['snack'], calories: 200, protein: 5, carbs: 18, fats: 13, fiber: 3 },
  { id: 'it-9', name: 'Greek yogurt with granola & honey', cuisine: 'italian', diet: 'vegetarian', mealType: ['snack', 'breakfast'], calories: 240, protein: 14, carbs: 32, fats: 6, fiber: 3 },

  // ================= MIDDLE EASTERN =================
  { id: 'me-1', name: 'Hummus & whole wheat pita with veggies', cuisine: 'middleEastern', diet: 'vegan', mealType: ['breakfast', 'snack', 'lunch'], calories: 320, protein: 11, carbs: 42, fats: 12, fiber: 8 },
  { id: 'me-2', name: 'Shakshuka (eggs poached in tomato sauce) with bread', cuisine: 'middleEastern', diet: 'vegetarian', mealType: ['breakfast'], calories: 360, protein: 18, carbs: 35, fats: 16, fiber: 6 },
  { id: 'me-3', name: 'Falafel wrap with tahini sauce & salad', cuisine: 'middleEastern', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 480, protein: 16, carbs: 60, fats: 18, fiber: 11 },
  { id: 'me-4', name: 'Grilled chicken shawarma with rice & salad', cuisine: 'middleEastern', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 540, protein: 38, carbs: 55, fats: 16, fiber: 6 },
  { id: 'me-5', name: 'Grilled fish kebabs with tabbouleh', cuisine: 'middleEastern', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 460, protein: 34, carbs: 35, fats: 16, fiber: 7 },
  { id: 'me-6', name: 'Lentil soup (mujadara-style) with rice', cuisine: 'middleEastern', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 460, protein: 18, carbs: 78, fats: 7, fiber: 14, note: 'Lentils are rich in iron, folate, and plant protein.' },
  { id: 'me-7', name: 'Labneh with cucumber & olive oil drizzle, pita', cuisine: 'middleEastern', diet: 'vegetarian', mealType: ['snack', 'breakfast'], calories: 260, protein: 12, carbs: 26, fats: 11, fiber: 3 },
  { id: 'me-8', name: 'Dates with almonds (small portion)', cuisine: 'middleEastern', diet: 'vegan', mealType: ['snack'], calories: 180, protein: 4, carbs: 28, fats: 7, fiber: 4 },

  // ================= AMERICAN / GENERAL =================
  { id: 'am-1', name: 'Oatmeal with peanut butter & banana', cuisine: 'american', diet: 'vegan', mealType: ['breakfast'], calories: 380, protein: 13, carbs: 55, fats: 13, fiber: 8 },
  { id: 'am-2', name: 'Greek yogurt parfait with berries & granola', cuisine: 'american', diet: 'vegetarian', mealType: ['breakfast', 'snack'], calories: 320, protein: 20, carbs: 42, fats: 7, fiber: 4, note: 'High protein helps with satiety and muscle recovery.' },
  { id: 'am-3', name: 'Scrambled eggs, whole grain toast & fruit', cuisine: 'american', diet: 'vegetarian', mealType: ['breakfast'], calories: 380, protein: 22, carbs: 38, fats: 14, fiber: 5 },
  { id: 'am-4', name: 'Grilled chicken sandwich (whole grain bun) with side salad', cuisine: 'american', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 520, protein: 38, carbs: 50, fats: 15, fiber: 6 },
  { id: 'am-5', name: 'Tuna salad whole wheat wrap with veggies', cuisine: 'american', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 440, protein: 32, carbs: 42, fats: 14, fiber: 6 },
  { id: 'am-6', name: 'Veggie & black bean burger with sweet potato fries (baked)', cuisine: 'american', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 520, protein: 18, carbs: 75, fats: 14, fiber: 14 },
  { id: 'am-7', name: 'Turkey & avocado whole grain sandwich', cuisine: 'american', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 480, protein: 30, carbs: 42, fats: 18, fiber: 7 },
  { id: 'am-8', name: 'Apple slices with peanut butter', cuisine: 'american', diet: 'vegan', mealType: ['snack'], calories: 220, protein: 7, carbs: 24, fats: 12, fiber: 5 },
  { id: 'am-9', name: 'Carrot sticks & hummus', cuisine: 'american', diet: 'vegan', mealType: ['snack'], calories: 150, protein: 5, carbs: 16, fats: 7, fiber: 5 },
  { id: 'am-10', name: 'Cheese stick & whole grain crackers', cuisine: 'american', diet: 'vegetarian', mealType: ['snack'], calories: 200, protein: 9, carbs: 18, fats: 11, fiber: 2 },
  { id: 'am-11', name: 'Protein smoothie (milk, banana, peanut butter, oats)', cuisine: 'american', diet: 'vegetarian', mealType: ['breakfast', 'snack'], calories: 380, protein: 20, carbs: 50, fats: 11, fiber: 6 },
  { id: 'am-12', name: 'Baked salmon, quinoa & roasted vegetables', cuisine: 'american', diet: 'pescatarian', mealType: ['dinner'], calories: 540, protein: 38, carbs: 45, fats: 20, fiber: 7 },
  { id: 'am-13', name: 'Lean beef & vegetable stir-fry with rice', cuisine: 'american', diet: 'omnivore', mealType: ['dinner'], calories: 560, protein: 40, carbs: 55, fats: 17, fiber: 6 },
  { id: 'am-14', name: 'Lentil & vegetable stew with whole grain bread', cuisine: 'american', diet: 'vegan', mealType: ['dinner', 'lunch'], calories: 460, protein: 19, carbs: 70, fats: 8, fiber: 15 },

  // ================= MORE INDIAN =================
  { id: 'in-13', name: 'Idli (2) with sambar', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast'], calories: 290, protein: 10, carbs: 52, fats: 4, fiber: 7, note: 'Fermented & steamed — easy to digest, naturally low-fat.' },
  { id: 'in-14', name: 'Masala dosa with coconut chutney', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast', 'lunch'], calories: 400, protein: 9, carbs: 60, fats: 14, fiber: 5 },
  { id: 'in-15', name: 'Moong dal cheela with mint chutney', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast'], calories: 260, protein: 14, carbs: 30, fats: 8, fiber: 6, note: 'Savory lentil pancake — high plant protein.' },
  { id: 'in-16', name: 'Vegetable upma', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast'], calories: 280, protein: 7, carbs: 45, fats: 8, fiber: 5 },
  { id: 'in-17', name: 'Paneer bhurji with roti (2)', cuisine: 'indian', diet: 'vegetarian', mealType: ['breakfast', 'dinner'], calories: 430, protein: 24, carbs: 40, fats: 18, fiber: 6 },
  { id: 'in-18', name: 'Dal tadka with jeera rice', cuisine: 'indian', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 470, protein: 18, carbs: 72, fats: 10, fiber: 12, note: 'Lentils + rice form a complete protein.' },
  { id: 'in-19', name: 'Palak paneer with roti (2)', cuisine: 'indian', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 460, protein: 22, carbs: 38, fats: 24, fiber: 7, note: 'Spinach adds iron and folate.' },
  { id: 'in-20', name: 'Egg curry with rice', cuisine: 'indian', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 480, protein: 22, carbs: 55, fats: 18, fiber: 5 },
  { id: 'in-21', name: 'Grilled tandoori chicken with kachumber salad', cuisine: 'indian', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 420, protein: 45, carbs: 10, fats: 18, fiber: 3, note: 'High-protein, lower-carb option.' },
  { id: 'in-22', name: 'Vegetable biryani with raita', cuisine: 'indian', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 520, protein: 14, carbs: 80, fats: 16, fiber: 8 },
  { id: 'in-23', name: 'Masala buttermilk (chaas)', cuisine: 'indian', diet: 'vegetarian', mealType: ['snack'], calories: 80, protein: 4, carbs: 8, fats: 3, fiber: 0, note: 'Hydrating, probiotic, light.' },
  { id: 'in-24', name: 'Peanut & jaggery chikki (small)', cuisine: 'indian', diet: 'vegan', mealType: ['snack'], calories: 180, protein: 6, carbs: 18, fats: 10, fiber: 2 },

  // ================= EVEN MORE INDIAN =================
  { id: 'in-25', name: 'Aloo paratha (1) with curd', cuisine: 'indian', diet: 'vegetarian', mealType: ['breakfast'], calories: 380, protein: 12, carbs: 52, fats: 14, fiber: 5 },
  { id: 'in-26', name: 'Besan chilla (chickpea-flour pancake) with veggies', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast'], calories: 270, protein: 14, carbs: 28, fats: 10, fiber: 6, note: 'High plant protein from gram flour.' },
  { id: 'in-27', name: 'Ragi porridge with banana', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast'], calories: 260, protein: 8, carbs: 48, fats: 4, fiber: 6, note: 'Ragi (finger millet) is rich in calcium and iron.' },
  { id: 'in-28', name: 'Semiya (vermicelli) upma with vegetables', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast'], calories: 290, protein: 8, carbs: 48, fats: 8, fiber: 4 },
  { id: 'in-29', name: 'Sprouts & vegetable sandwich (whole wheat)', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast', 'snack'], calories: 300, protein: 13, carbs: 45, fats: 8, fiber: 8 },
  { id: 'in-30', name: 'Misal pav (sprouted bean curry with bun)', cuisine: 'indian', diet: 'vegan', mealType: ['breakfast', 'lunch'], calories: 420, protein: 16, carbs: 58, fats: 14, fiber: 12 },
  { id: 'in-31', name: 'Methi thepla (2) with curd', cuisine: 'indian', diet: 'vegetarian', mealType: ['breakfast'], calories: 340, protein: 11, carbs: 44, fats: 13, fiber: 6 },
  { id: 'in-32', name: 'Chole (chickpea curry) with brown rice', cuisine: 'indian', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 490, protein: 19, carbs: 76, fats: 11, fiber: 14 },
  { id: 'in-33', name: 'Soya chunk (meal-maker) curry with rice', cuisine: 'indian', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 480, protein: 30, carbs: 60, fats: 10, fiber: 9, note: 'Soya chunks are one of the highest plant-protein foods.' },
  { id: 'in-34', name: 'Mixed vegetable sabzi with dal & 2 roti', cuisine: 'indian', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 470, protein: 18, carbs: 68, fats: 12, fiber: 12 },
  { id: 'in-35', name: 'Tofu bhurji with 2 roti', cuisine: 'indian', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 420, protein: 22, carbs: 46, fats: 16, fiber: 8 },
  { id: 'in-36', name: 'Fish curry (Bengali-style) with rice', cuisine: 'indian', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 500, protein: 34, carbs: 55, fats: 14, fiber: 4, note: 'Fish provides omega-3 fatty acids.' },
  { id: 'in-37', name: 'Prawn masala with rice', cuisine: 'indian', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 480, protein: 32, carbs: 56, fats: 12, fiber: 4 },
  { id: 'in-38', name: 'Chicken tikka masala with 2 roti', cuisine: 'indian', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 560, protein: 40, carbs: 45, fats: 22, fiber: 7 },
  { id: 'in-39', name: 'Kadhi chawal (yogurt curry with rice)', cuisine: 'indian', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 440, protein: 14, carbs: 70, fats: 12, fiber: 4 },
  { id: 'in-40', name: 'Vegetable khichdi with curd', cuisine: 'indian', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 420, protein: 16, carbs: 65, fats: 10, fiber: 9, note: 'Light, balanced, and easy to digest.' },
  { id: 'in-41', name: 'Baingan bharta (smoky eggplant) with 2 roti', cuisine: 'indian', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 420, protein: 12, carbs: 58, fats: 14, fiber: 12 },
  { id: 'in-42', name: 'Chicken keema with peas & 2 roti', cuisine: 'indian', diet: 'omnivore', mealType: ['dinner'], calories: 540, protein: 38, carbs: 45, fats: 20, fiber: 8 },
  { id: 'in-43', name: 'Lemon rice with peanuts & a boiled egg', cuisine: 'indian', diet: 'vegetarian', mealType: ['lunch'], calories: 430, protein: 15, carbs: 60, fats: 14, fiber: 4 },
  { id: 'in-44', name: 'Dhokla (steamed gram-flour, 4 pcs)', cuisine: 'indian', diet: 'vegetarian', mealType: ['snack'], calories: 180, protein: 9, carbs: 28, fats: 4, fiber: 3 },
  { id: 'in-45', name: 'Bhel puri (light, puffed rice)', cuisine: 'indian', diet: 'vegan', mealType: ['snack'], calories: 200, protein: 5, carbs: 38, fats: 4, fiber: 4 },
  { id: 'in-46', name: 'Makhana (roasted fox nuts)', cuisine: 'indian', diet: 'vegan', mealType: ['snack'], calories: 130, protein: 4, carbs: 22, fats: 3, fiber: 2, note: 'Light, low-fat, crunchy snack.' },
  { id: 'in-47', name: 'Masala corn cup', cuisine: 'indian', diet: 'vegan', mealType: ['snack'], calories: 160, protein: 5, carbs: 30, fats: 4, fiber: 5 },
  { id: 'in-48', name: 'Fruit & nut shrikhand-style yogurt bowl', cuisine: 'indian', diet: 'vegetarian', mealType: ['snack'], calories: 210, protein: 12, carbs: 26, fats: 7, fiber: 3 },

  // ================= MORE MEXICAN =================
  { id: 'mx-10', name: 'Chia pudding with mango', cuisine: 'mexican', diet: 'vegan', mealType: ['breakfast'], calories: 280, protein: 8, carbs: 40, fats: 10, fiber: 9, note: 'Chia adds omega-3 ALA and fiber.' },
  { id: 'mx-11', name: 'Huevos rancheros (eggs, beans, salsa, tortilla)', cuisine: 'mexican', diet: 'vegetarian', mealType: ['breakfast'], calories: 420, protein: 20, carbs: 45, fats: 16, fiber: 9 },
  { id: 'mx-12', name: 'Chicken & black bean tacos (2, corn)', cuisine: 'mexican', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 480, protein: 34, carbs: 48, fats: 14, fiber: 9 },
  { id: 'mx-13', name: 'Veggie fajita whole wheat wrap', cuisine: 'mexican', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 420, protein: 14, carbs: 62, fats: 12, fiber: 11 },
  { id: 'mx-14', name: 'Fish tacos with cabbage slaw (2)', cuisine: 'mexican', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 460, protein: 30, carbs: 45, fats: 16, fiber: 7 },
  { id: 'mx-15', name: 'Chicken tortilla soup', cuisine: 'mexican', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 380, protein: 30, carbs: 35, fats: 12, fiber: 6 },
  { id: 'mx-16', name: 'Refried bean & cheese tostada', cuisine: 'mexican', diet: 'vegetarian', mealType: ['lunch'], calories: 360, protein: 16, carbs: 44, fats: 13, fiber: 10 },
  { id: 'mx-17', name: 'Mango & chili fruit cup', cuisine: 'mexican', diet: 'vegan', mealType: ['snack'], calories: 110, protein: 1, carbs: 27, fats: 0, fiber: 3 },
  { id: 'mx-18', name: 'Roasted pepitas (pumpkin seeds)', cuisine: 'mexican', diet: 'vegan', mealType: ['snack'], calories: 180, protein: 9, carbs: 8, fats: 14, fiber: 3, note: 'Good source of magnesium and zinc.' },
  { id: 'mx-19', name: 'Black bean salad with corn & lime', cuisine: 'mexican', diet: 'vegan', mealType: ['snack', 'lunch'], calories: 220, protein: 10, carbs: 36, fats: 4, fiber: 10 },
  { id: 'mx-20', name: 'Grilled steak burrito bowl', cuisine: 'mexican', diet: 'omnivore', mealType: ['dinner'], calories: 580, protein: 40, carbs: 58, fats: 18, fiber: 9 },

  // ================= MORE CHINESE =================
  { id: 'cn-10', name: 'Tofu scramble with vegetables & rice', cuisine: 'chinese', diet: 'vegan', mealType: ['breakfast'], calories: 320, protein: 18, carbs: 40, fats: 10, fiber: 5 },
  { id: 'cn-11', name: 'Steamed veggie dumplings (6)', cuisine: 'chinese', diet: 'vegetarian', mealType: ['breakfast', 'lunch', 'snack'], calories: 300, protein: 10, carbs: 48, fats: 8, fiber: 4 },
  { id: 'cn-12', name: 'Mapo tofu (mild) with rice', cuisine: 'chinese', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 460, protein: 20, carbs: 60, fats: 14, fiber: 6 },
  { id: 'cn-13', name: 'Shrimp & vegetable chow mein', cuisine: 'chinese', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 500, protein: 28, carbs: 65, fats: 14, fiber: 6 },
  { id: 'cn-14', name: 'Chicken & cashew stir-fry with rice', cuisine: 'chinese', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 540, protein: 34, carbs: 58, fats: 18, fiber: 5 },
  { id: 'cn-15', name: 'Beef & broccoli with brown rice', cuisine: 'chinese', diet: 'omnivore', mealType: ['dinner'], calories: 560, protein: 38, carbs: 55, fats: 18, fiber: 6 },
  { id: 'cn-16', name: 'Vegetable & egg drop soup', cuisine: 'chinese', diet: 'vegetarian', mealType: ['snack', 'lunch'], calories: 140, protein: 9, carbs: 12, fats: 6, fiber: 2 },
  { id: 'cn-17', name: 'Steamed edamame & seaweed salad', cuisine: 'chinese', diet: 'vegan', mealType: ['snack'], calories: 170, protein: 13, carbs: 14, fats: 7, fiber: 6, note: 'Seaweed provides iodine.' },
  { id: 'cn-18', name: 'Stir-fried bok choy & tofu with garlic', cuisine: 'chinese', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 300, protein: 18, carbs: 22, fats: 14, fiber: 6 },
  { id: 'cn-19', name: 'Fresh fruit with jasmine green tea', cuisine: 'chinese', diet: 'vegan', mealType: ['snack'], calories: 90, protein: 1, carbs: 22, fats: 0, fiber: 3 },
  { id: 'cn-20', name: 'Chicken & egg congee', cuisine: 'chinese', diet: 'omnivore', mealType: ['breakfast'], calories: 330, protein: 22, carbs: 45, fats: 6, fiber: 3 },

  // ================= MORE ITALIAN =================
  { id: 'it-10', name: 'Vegetable frittata', cuisine: 'italian', diet: 'vegetarian', mealType: ['breakfast'], calories: 300, protein: 20, carbs: 10, fats: 20, fiber: 3 },
  { id: 'it-11', name: 'Whole grain bruschetta with white bean mash', cuisine: 'italian', diet: 'vegan', mealType: ['breakfast', 'snack'], calories: 260, protein: 10, carbs: 40, fats: 7, fiber: 9 },
  { id: 'it-12', name: 'Lentil bolognese with whole wheat pasta', cuisine: 'italian', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 520, protein: 22, carbs: 82, fats: 9, fiber: 16, note: 'Hearty plant-based protein and fiber.' },
  { id: 'it-13', name: 'Chicken cacciatore with polenta', cuisine: 'italian', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 540, protein: 38, carbs: 50, fats: 16, fiber: 6 },
  { id: 'it-14', name: 'Tuna & white bean salad', cuisine: 'italian', diet: 'pescatarian', mealType: ['lunch'], calories: 400, protein: 34, carbs: 30, fats: 14, fiber: 8 },
  { id: 'it-15', name: 'Margherita flatbread (whole wheat) with side salad', cuisine: 'italian', diet: 'vegetarian', mealType: ['lunch', 'dinner'], calories: 480, protein: 20, carbs: 58, fats: 18, fiber: 6 },
  { id: 'it-16', name: 'Minestrone with parmesan & beans', cuisine: 'italian', diet: 'vegetarian', mealType: ['lunch'], calories: 320, protein: 14, carbs: 45, fats: 8, fiber: 10 },
  { id: 'it-17', name: 'Caprese skewers (mozzarella, tomato, basil)', cuisine: 'italian', diet: 'vegetarian', mealType: ['snack'], calories: 180, protein: 12, carbs: 8, fats: 12, fiber: 2 },
  { id: 'it-18', name: 'Roasted chickpeas with Italian herbs', cuisine: 'italian', diet: 'vegan', mealType: ['snack'], calories: 170, protein: 8, carbs: 22, fats: 5, fiber: 6 },
  { id: 'it-19', name: 'Ricotta & berry bowl', cuisine: 'italian', diet: 'vegetarian', mealType: ['snack'], calories: 220, protein: 14, carbs: 24, fats: 8, fiber: 3 },
  { id: 'it-20', name: 'Shrimp & zucchini whole wheat pasta', cuisine: 'italian', diet: 'pescatarian', mealType: ['dinner'], calories: 520, protein: 34, carbs: 60, fats: 14, fiber: 7 },

  // ================= MORE MIDDLE EASTERN =================
  { id: 'me-9', name: 'Ful medames (stewed fava beans) with pita', cuisine: 'middleEastern', diet: 'vegan', mealType: ['breakfast'], calories: 360, protein: 16, carbs: 55, fats: 8, fiber: 14, note: 'Classic high-fiber, high-protein breakfast.' },
  { id: 'me-10', name: 'Menemen (eggs with peppers & tomato) with bread', cuisine: 'middleEastern', diet: 'vegetarian', mealType: ['breakfast'], calories: 340, protein: 17, carbs: 30, fats: 16, fiber: 5 },
  { id: 'me-11', name: 'Chicken & rice (kabsa-style) with salad', cuisine: 'middleEastern', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 560, protein: 38, carbs: 60, fats: 16, fiber: 6 },
  { id: 'me-12', name: 'Lentil & bulgur soup with bread', cuisine: 'middleEastern', diet: 'vegan', mealType: ['lunch'], calories: 400, protein: 16, carbs: 65, fats: 7, fiber: 13 },
  { id: 'me-13', name: 'Baked falafel bowl with quinoa & tahini', cuisine: 'middleEastern', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 480, protein: 18, carbs: 58, fats: 19, fiber: 12 },
  { id: 'me-14', name: 'Grilled halloumi & vegetable wrap', cuisine: 'middleEastern', diet: 'vegetarian', mealType: ['lunch'], calories: 420, protein: 20, carbs: 40, fats: 20, fiber: 6 },
  { id: 'me-15', name: 'Baked white fish with freekeh & greens', cuisine: 'middleEastern', diet: 'pescatarian', mealType: ['dinner'], calories: 500, protein: 36, carbs: 45, fats: 16, fiber: 8 },
  { id: 'me-16', name: 'Stuffed grape leaves (dolma, rice)', cuisine: 'middleEastern', diet: 'vegan', mealType: ['snack', 'lunch'], calories: 220, protein: 5, carbs: 35, fats: 8, fiber: 5 },
  { id: 'me-17', name: 'Muhammara (walnut-pepper dip) with veggies', cuisine: 'middleEastern', diet: 'vegan', mealType: ['snack'], calories: 200, protein: 5, carbs: 16, fats: 14, fiber: 4 },
  { id: 'me-18', name: 'Greek salad with feta & olives', cuisine: 'middleEastern', diet: 'vegetarian', mealType: ['snack', 'lunch'], calories: 240, protein: 8, carbs: 14, fats: 18, fiber: 4 },
  { id: 'me-19', name: 'Date & almond energy balls', cuisine: 'middleEastern', diet: 'vegan', mealType: ['snack'], calories: 170, protein: 4, carbs: 24, fats: 7, fiber: 4 },

  // ================= MORE AMERICAN / GENERAL =================
  { id: 'am-15', name: 'Whole grain protein pancakes with berries', cuisine: 'american', diet: 'vegetarian', mealType: ['breakfast'], calories: 380, protein: 24, carbs: 50, fats: 9, fiber: 6 },
  { id: 'am-16', name: 'Tofu & veggie breakfast scramble wrap', cuisine: 'american', diet: 'vegan', mealType: ['breakfast'], calories: 350, protein: 18, carbs: 40, fats: 13, fiber: 8 },
  { id: 'am-17', name: 'Avocado toast with eggs (whole grain)', cuisine: 'american', diet: 'vegetarian', mealType: ['breakfast'], calories: 400, protein: 18, carbs: 38, fats: 20, fiber: 8 },
  { id: 'am-18', name: 'Cottage cheese with pineapple & almonds', cuisine: 'american', diet: 'vegetarian', mealType: ['breakfast', 'snack'], calories: 280, protein: 24, carbs: 22, fats: 10, fiber: 3, note: 'Very high protein for its calories.' },
  { id: 'am-19', name: 'Chicken & quinoa power bowl with veggies', cuisine: 'american', diet: 'omnivore', mealType: ['lunch', 'dinner'], calories: 540, protein: 40, carbs: 50, fats: 16, fiber: 8 },
  { id: 'am-20', name: 'Black bean & sweet potato burrito bowl', cuisine: 'american', diet: 'vegan', mealType: ['lunch', 'dinner'], calories: 500, protein: 18, carbs: 82, fats: 10, fiber: 16 },
  { id: 'am-21', name: 'Grilled shrimp & avocado rice bowl', cuisine: 'american', diet: 'pescatarian', mealType: ['lunch', 'dinner'], calories: 480, protein: 30, carbs: 52, fats: 16, fiber: 7 },
  { id: 'am-22', name: 'Turkey chili with beans', cuisine: 'american', diet: 'omnivore', mealType: ['dinner'], calories: 470, protein: 38, carbs: 45, fats: 12, fiber: 13 },
  { id: 'am-23', name: 'Baked cod with roasted potatoes & green beans', cuisine: 'american', diet: 'pescatarian', mealType: ['dinner'], calories: 460, protein: 36, carbs: 42, fats: 12, fiber: 7 },
  { id: 'am-24', name: 'Tofu stir-fry with brown rice & broccoli', cuisine: 'american', diet: 'vegan', mealType: ['dinner'], calories: 470, protein: 22, carbs: 62, fats: 13, fiber: 9 },
  { id: 'am-25', name: 'Trail mix (nuts, seeds, raisins, small)', cuisine: 'american', diet: 'vegan', mealType: ['snack'], calories: 210, protein: 6, carbs: 20, fats: 13, fiber: 3 },
  { id: 'am-26', name: 'Edamame & whole grain crackers', cuisine: 'american', diet: 'vegan', mealType: ['snack'], calories: 190, protein: 12, carbs: 22, fats: 6, fiber: 6 },
  { id: 'am-27', name: 'Banana & almond butter protein shake', cuisine: 'american', diet: 'vegetarian', mealType: ['snack', 'breakfast'], calories: 360, protein: 22, carbs: 44, fats: 12, fiber: 5 },
  { id: 'am-28', name: 'Hard-boiled eggs (2) with fruit', cuisine: 'american', diet: 'vegetarian', mealType: ['snack'], calories: 220, protein: 13, carbs: 18, fats: 11, fiber: 3 }
];

const CUISINES = [
  { id: 'indian', label: 'Indian' },
  { id: 'mexican', label: 'Mexican' },
  { id: 'chinese', label: 'Chinese' },
  { id: 'italian', label: 'Italian' },
  { id: 'middleEastern', label: 'Middle Eastern' },
  { id: 'american', label: 'American / General' }
];

const DIET_TYPES = [
  { id: 'omnivore', label: 'Meat-eating (no restrictions)' },
  { id: 'pescatarian', label: 'Pescatarian (fish, no other meat)' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' }
];

function foodEligible(food, dietId) {
  return FOOD_DIET_RANK[food.diet] <= FOOD_DIET_RANK[dietId];
}

function foodsFor(cuisineId, dietId, mealType) {
  return FOODS.filter(f =>
    f.cuisine === cuisineId &&
    foodEligible(f, dietId) &&
    f.mealType.includes(mealType)
  );
}
