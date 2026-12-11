const STORAGE_KEY = "fithub-data-v1";
const DEFAULT_GOAL = 150;
const DAY_MS = 24 * 60 * 60 * 1000;

const icons = {
  Running: "↗",
  Walking: "↟",
  Cycling: "⌁",
  "Strength training": "✳",
  Yoga: "☼",
  Swimming: "≈",
  Dance: "♫",
  Other: "✦",
};

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfWeek(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceMonday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - daysSinceMonday);
  return start;
}

const sampleMealPlan = [
  { category: "Breakfast", name: "Honey Pancake", time: "07:00", calories: 160, protein: 5, carbs: 30, fat: 3, icon: "🥞" },
  { category: "Breakfast", name: "Coffee", time: "07:30", calories: 70, protein: 1, carbs: 8, fat: 3, icon: "☕" },
  { category: "Lunch", name: "Chicken Steak", time: "13:00", calories: 330, protein: 26, carbs: 10, fat: 18, icon: "🍗" },
  { category: "Lunch", name: "Milk", time: "13:20", calories: 170, protein: 8, carbs: 12, fat: 8, icon: "🥛" },
  { category: "Snacks", name: "Orange", time: "16:30", calories: 60, protein: 1, carbs: 15, fat: 0, icon: "🍊" },
  { category: "Snacks", name: "Apple Pie", time: "16:40", calories: 80, protein: 1, carbs: 12, fat: 3, icon: "🥧" },
  { category: "Dinner", name: "Salad", time: "19:10", calories: 60, protein: 2, carbs: 8, fat: 2, icon: "🥗" },
  { category: "Dinner", name: "Oatmeal", time: "20:10", calories: 60, protein: 2, carbs: 10, fat: 2, icon: "🥣" },
];

const sampleNotifications = [
  { id: "lunch-reminder", title: "Hey, it’s time for lunch", time: "About 1 minute ago", icon: "🍲", read: false },
  { id: "lowerbody-reminder", title: "Don’t miss your lowerbody workout", time: "About 3 hours ago", icon: "🏃", read: false },
  { id: "meal-reminder", title: "Hey, let’s add some meals for your plan", time: "About 3 hours ago", icon: "🥞", read: false },
  { id: "workout-complete", title: "Congratulations, you have finished a workout!", time: "29 May", icon: "🏃", read: true },
  { id: "old-lunch-reminder", title: "Hey, it’s time for lunch", time: "8 April", icon: "🍲", read: true },
  { id: "missed-workout", title: "Oops, you have missed your lowerbody workout", time: "3 April", icon: "🏃", read: true },
];

function createSampleMeals(date) {
  return sampleMealPlan.map((meal, index) => ({
    ...meal,
    id: `sample-${date}-${index}`,
    date,
  }));
}

function createSampleNotifications() {
  return sampleNotifications.map((notification) => ({ ...notification }));
}

function createDefaultData() {
  return {
    workouts: [],
    scheduledWorkouts: [],
    alarms: [],
    sleepLogs: [],
    photos: [],
    photoReminderDismissed: false,
    fitnessGoal: "lose-fat",
    water: {},
    steps: {},
    weeklyGoal: DEFAULT_GOAL,
    meals: createSampleMeals(localDateKey(new Date())),
    notifications: createSampleNotifications(),
    favoritePrograms: [],
    favoriteRecipes: [],
    exerciseRepetitions: {},
    profile: {
      firstName: "Alex",
      lastName: "Morgan",
      email: "",
      gender: "",
      dateOfBirth: "",
      profileCompleted: false,
      height: 180,
      weight: 65,
      age: 22,
      notifications: true,
    },
  };
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return createDefaultData();
    const parsed = JSON.parse(saved);
    const savedProfile = parsed.profile && typeof parsed.profile === "object" ? parsed.profile : {};
    return {
      workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
      scheduledWorkouts: Array.isArray(parsed.scheduledWorkouts) ? parsed.scheduledWorkouts : [],
      alarms: Array.isArray(parsed.alarms) ? parsed.alarms : [],
      meals: Array.isArray(parsed.meals)
        ? parsed.meals.filter((meal) => meal
          && typeof meal.id === "string"
          && typeof meal.date === "string"
          && typeof meal.category === "string"
          && typeof meal.name === "string"
          && typeof meal.time === "string"
          && Number.isFinite(meal.calories)
          && Number.isFinite(meal.protein)
          && Number.isFinite(meal.carbs)
          && Number.isFinite(meal.fat))
        : createSampleMeals(localDateKey(new Date())),
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications.filter((notification) => notification
          && typeof notification.id === "string"
          && typeof notification.title === "string"
          && typeof notification.time === "string"
          && typeof notification.icon === "string"
          && typeof notification.read === "boolean")
        : createSampleNotifications(),
      favoritePrograms: Array.isArray(parsed.favoritePrograms)
        ? parsed.favoritePrograms.filter((program) => ["fullbody", "lowerbody", "abs"].includes(program))
        : [],
      favoriteRecipes: Array.isArray(parsed.favoriteRecipes)
        ? parsed.favoriteRecipes.filter((recipe) => recipe === "blueberry-pancake")
        : [],
      exerciseRepetitions: parsed.exerciseRepetitions && typeof parsed.exerciseRepetitions === "object"
        ? parsed.exerciseRepetitions
        : {},
      sleepLogs: Array.isArray(parsed.sleepLogs)
        ? parsed.sleepLogs.filter((log) => log && typeof log.date === "string" && Number.isInteger(log.hours) && Number.isInteger(log.minutes) && log.hours >= 0 && log.hours <= 23 && log.minutes >= 0 && log.minutes < 60 && log.hours * 60 + log.minutes > 0)
        : [],
      photos: Array.isArray(parsed.photos)
        ? parsed.photos.filter((photo) => photo
          && typeof photo.id === "string"
          && typeof photo.date === "string"
          && !Number.isNaN(new Date(`${photo.date}T00:00:00`).getTime())
          && typeof photo.dataUrl === "string"
          && photo.dataUrl.startsWith("data:image/jpeg;base64,")).slice(0, 24)
        : [],
      photoReminderDismissed: parsed.photoReminderDismissed === true,
      fitnessGoal: parsed.fitnessGoal === "improve-shape" ? "improve-shape" : "lose-fat",
      water: parsed.water && typeof parsed.water === "object" ? parsed.water : {},
      steps: parsed.steps && typeof parsed.steps === "object" ? parsed.steps : {},
      weeklyGoal: Number.isFinite(parsed.weeklyGoal) && parsed.weeklyGoal > 0 ? parsed.weeklyGoal : DEFAULT_GOAL,
      profile: {
        firstName: typeof savedProfile.firstName === "string" ? savedProfile.firstName : "Alex",
        lastName: typeof savedProfile.lastName === "string" ? savedProfile.lastName : "Morgan",
        email: typeof savedProfile.email === "string" ? savedProfile.email : "",
        gender: typeof savedProfile.gender === "string" ? savedProfile.gender : "",
        dateOfBirth: typeof savedProfile.dateOfBirth === "string" ? savedProfile.dateOfBirth : "",
        profileCompleted: typeof savedProfile.profileCompleted === "boolean"
          ? savedProfile.profileCompleted
          : Boolean(savedProfile.email),
        height: Number.isFinite(savedProfile.height) ? savedProfile.height : 180,
        weight: Number.isFinite(savedProfile.weight) ? savedProfile.weight : 65,
        age: Number.isFinite(savedProfile.age) ? savedProfile.age : 22,
        notifications: typeof savedProfile.notifications === "boolean" ? savedProfile.notifications : true,
      },
    };
  } catch (error) {
    console.error("Could not load FitHub data from local storage.", error);
    return createDefaultData();
  }
}

let data = loadData();
document.querySelector("#profile-birth-date").max = localDateKey(new Date());
let toastTimer;
let selectedScheduleDate = new Date();
let selectedSleepDate = new Date();
let selectedMealDate = new Date();
let selectedPlannerCategory = "Breakfast";
let selectedPlannerPeriod = "week";
let selectedGoalIndex = data.fitnessGoal === "improve-shape" ? 1 : 0;
let showAllProgressPhotos = false;
let recipeDescriptionExpanded = false;
let selectedProgram = null;
let selectedWorkoutProgramId = "fullbody";
let selectedExerciseName = "Jumping Jack";
let selectedPhotoResultIds = [];
let selectedResultTab = "photo";
let exerciseDescriptionExpanded = false;
let selectedRepetitions = Number.isInteger(data.exerciseRepetitions["Jumping Jack"])
  ? data.exerciseRepetitions["Jumping Jack"]
  : 30;

const workoutPrograms = {
  fullbody: {
    title: "Fullbody Workout", type: "Strength training", duration: 32, calories: 320, exerciseCount: 11, setCount: 3,
    difficulty: "Beginner", equipment: ["Barbell", "Skipping Rope", "Bottle"],
    exercises: [["Warm Up", "05:00"], ["Jumping Jack", "12x"], ["Skipping", "15x"], ["Squats", "20x"], ["Arm Raises", "00:53"], ["Rest and Drink", "01:00"]],
  },
  lowerbody: {
    title: "Lowerbody Workout", type: "Strength training", duration: 40, calories: 360, exerciseCount: 12, setCount: 3,
    difficulty: "Intermediate", equipment: ["Dumbbells", "Exercise Mat", "Bottle"],
    exercises: [["Warm Up", "05:00"], ["Squats", "20x"], ["Lunges", "12x"], ["Glute Bridge", "15x"], ["Calf Raises", "20x"], ["Rest and Drink", "01:00"]],
  },
  abs: {
    title: "AB Workout", type: "Strength training", duration: 20, calories: 180, exerciseCount: 14, setCount: 3,
    difficulty: "Beginner", equipment: ["Exercise Mat", "Bottle"],
    exercises: [["Warm Up", "03:00"], ["Crunches", "15x"], ["Plank", "00:30"], ["Bicycle Kicks", "20x"], ["Leg Raises", "12x"], ["Rest and Drink", "01:00"]],
  },
};

const exerciseLibrary = {
  "Jumping Jack": {
    difficulty: "Easy",
    calories: 390,
    description: "Jumping jacks, sometimes called star jumps, are a simple full-body movement. Start with your feet together and arms at your sides, then jump your feet apart as you raise your arms. Return to the starting position with a light landing.",
    steps: [
      ["Spread Your Arms", "Raise your arms out to the sides as you begin the movement."],
      ["Rest at the Toe", "Land softly on the balls of your feet with your knees relaxed."],
      ["Adjust Foot Movement", "Jump your feet apart, then bring them together at a steady pace."],
      ["Clapping Both Hands", "Bring your hands overhead, then lower them as you return to start."],
    ],
  },
  "Warm Up": { difficulty: "Easy", calories: 45, description: "Prepare your body with gentle movement before beginning the workout.", steps: [["Start Slowly", "Begin at a comfortable pace."], ["Keep Moving", "Use light movements to warm the whole body."], ["Breathe", "Keep breathing steady and relaxed."], ["Get Ready", "Move into your first exercise when you feel ready."]] },
  Skipping: { difficulty: "Medium", calories: 120, description: "Use a skipping rope to build rhythm and keep a light, steady bounce.", steps: [["Hold the Handles", "Keep a relaxed grip on both handles."], ["Set the Rope", "Place the rope behind your heels."], ["Turn and Jump", "Rotate your wrists and jump lightly over the rope."], ["Keep a Rhythm", "Continue at a pace you can maintain."]] },
  Squats: { difficulty: "Medium", calories: 95, description: "A controlled squat works your legs and helps build everyday strength.", steps: [["Stand Tall", "Set your feet about shoulder-width apart."], ["Brace Gently", "Keep your chest lifted and your core comfortable."], ["Sit Back", "Bend your knees and lower your hips with control."], ["Stand Up", "Press through your feet to return to standing."]] },
  "Arm Raises": { difficulty: "Easy", calories: 35, description: "Move your arms through a comfortable range to warm your shoulders.", steps: [["Stand Comfortably", "Relax your shoulders and keep your arms at your sides."], ["Raise Slowly", "Lift both arms out to the sides."], ["Pause Briefly", "Stop when your arms reach a comfortable height."], ["Lower with Control", "Return your arms to your sides."]] },
  "Rest and Drink": { difficulty: "Easy", calories: 0, description: "Take a short rest, sip some water, and let your breathing settle.", steps: [["Pause", "Stop moving and find a comfortable position."], ["Take a Sip", "Drink a little water if you need it."], ["Breathe", "Take a few slow, steady breaths."], ["Continue When Ready", "Start again when you feel comfortable."]] },
  Lunges: { difficulty: "Medium", calories: 90, description: "Use a controlled step to work your legs while keeping your balance.", steps: [["Stand Tall", "Keep your feet under your hips."], ["Step Forward", "Take a comfortable step forward."], ["Lower Gently", "Bend both knees without forcing the range."], ["Return", "Push back to your starting position."]] },
  "Glute Bridge": { difficulty: "Easy", calories: 60, description: "A glute bridge is a floor-based movement for your hips and lower body.", steps: [["Lie Back", "Bend your knees and place your feet on the floor."], ["Set Your Arms", "Rest your arms comfortably at your sides."], ["Lift Your Hips", "Raise your hips smoothly and gently."], ["Lower Down", "Return to the floor with control."]] },
  "Calf Raises": { difficulty: "Easy", calories: 40, description: "Raise your heels slowly while standing to work your lower legs.", steps: [["Stand Securely", "Place your feet comfortably apart."], ["Lift Your Heels", "Rise gently onto the balls of your feet."], ["Pause", "Hold the top position briefly."], ["Lower Slowly", "Return your heels to the floor."]] },
  Crunches: { difficulty: "Medium", calories: 75, description: "A small, controlled curl engages your core without pulling on your neck.", steps: [["Lie Back", "Bend your knees and rest your feet on the floor."], ["Support Your Head", "Place your hands lightly near your temples."], ["Curl Up", "Lift your shoulders a little using your core."], ["Lower Slowly", "Return to the floor with control."]] },
  Plank: { difficulty: "Medium", calories: 85, description: "Hold a steady plank position for a short interval, breathing normally.", steps: [["Set Your Forearms", "Place your forearms comfortably on the floor."], ["Extend Your Legs", "Step back into a stable position."], ["Stay Steady", "Keep your body aligned and breathe."], ["Rest", "Lower your knees when you are ready to stop."]] },
  "Bicycle Kicks": { difficulty: "Medium", calories: 80, description: "Move your legs in a smooth cycling motion while keeping your core engaged.", steps: [["Lie Back", "Place your hands gently behind your head."], ["Lift Your Legs", "Bring your knees above your hips."], ["Alternate", "Move one knee in while extending the other leg."], ["Go Slowly", "Keep the movement smooth and comfortable."]] },
  "Leg Raises": { difficulty: "Medium", calories: 70, description: "Raise and lower your legs with control while lying on a comfortable surface.", steps: [["Lie Back", "Rest your arms at your sides."], ["Set Your Core", "Keep your lower back comfortable."], ["Raise Your Legs", "Lift your legs to a manageable height."], ["Lower Slowly", "Return your legs without rushing."]] },
};

const fitnessGoals = [
  {
    id: "lose-fat",
    title: "Lose Fat",
    description: "I have over 20 lbs to lose. I want to drop all this fat and gain muscle mass.",
  },
  {
    id: "improve-shape",
    title: "Improve Shape",
    description: "I have a low amount of body fat and need / want to build more muscle.",
  },
];

const blueberryRecipeSteps = [
  ["Prepare the ingredients", "Measure the flour, sugar, baking soda, milk, and eggs."],
  ["Mix the dry ingredients", "Whisk the flour, sugar, and baking soda in a bowl."],
  ["Add the wet ingredients", "Stir in the milk and eggs until the batter is smooth."],
  ["Fold in the berries", "Gently mix in half of the blueberries."],
  ["Warm the pan", "Heat a lightly oiled pan over medium-low heat."],
  ["Cook the pancakes", "Pour in a small ladle of batter and cook until bubbles form."],
  ["Flip and finish", "Turn the pancake and cook the other side until golden."],
  ["Top and serve", "Add the remaining blueberries and serve while warm."],
];

function pageLabel(view) {
  const labels = {
    activity: "Activity tracker",
    schedule: "Schedule",
    alarms: "Sleep schedule",
    "sleep-tracker": "Sleep tracker",
    "workout-tracker": "Workout tracker",
    "progress-photos": "Progress photos",
    "progress-result": "Progress result",
    "meal-schedule": "Meal schedule",
    "meal-planner": "Meal planner",
    "recipe-detail": "Recipe details",
    notifications: "Notifications",
    "workout-detail": "Workout details",
    "workout-complete": "Workout complete",
    "exercise-detail": "Exercise details",
    goals: "My goals",
    profile: "Profile",
  };
  return labels[view] || view[0].toUpperCase() + view.slice(1);
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("Could not save FitHub data to local storage.", error);
    showToast("Couldn't save your changes. Check your browser storage.");
    return false;
  }
}

function getTodayWorkouts() {
  const today = localDateKey(new Date());
  return data.workouts.filter((workout) => workout.date === today);
}

function getWeekWorkouts() {
  const start = startOfWeek(new Date());
  const end = new Date(start.getTime() + 7 * DAY_MS);
  return data.workouts.filter((workout) => {
    const date = new Date(`${workout.date}T00:00:00`);
    return date >= start && date < end;
  });
}

function sum(workouts, key) {
  return workouts.reduce((total, workout) => total + Number(workout[key] || 0), 0);
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  const today = new Date();
  if (dateString === localDateKey(today)) return "Today";
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (dateString === localDateKey(yesterday)) return "Yesterday";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

function renderStats() {
  const workouts = getTodayWorkouts();
  const minutes = sum(workouts, "duration");
  const calories = sum(workouts, "calories");
  document.querySelector("#minutes-value").textContent = minutes;
  document.querySelector("#calories-value").textContent = calories.toLocaleString();
  document.querySelector("#workouts-value").textContent = workouts.length;
  document.querySelector("#minutes-goal-label").textContent = `${minutes} / 45 min`;
  document.querySelector("#calories-goal-label").textContent = `${calories} / 500 kcal`;
  document.querySelector("#minutes-progress").style.width = `${Math.min(100, (minutes / 45) * 100)}%`;
  document.querySelector("#calories-progress").style.width = `${Math.min(100, (calories / 500) * 100)}%`;
  document.querySelectorAll("#session-dots i").forEach((dot, index) => {
    dot.classList.toggle("filled", index < Math.min(workouts.length, 5));
  });
  renderWater();
}

function renderWater() {
  const count = Number(data.water[localDateKey(new Date())] || 0);
  document.querySelector("#water-value").textContent = count;
  document.querySelector("#wellness-water-value").textContent = count;
  document.querySelector("#tracker-water").textContent = count;
  document.querySelector("#wellness-water-progress").style.width = `${Math.min(100, (count / 8) * 100)}%`;
  const glasses = document.querySelector("#water-glasses");
  glasses.replaceChildren();
  glasses.setAttribute("aria-label", `${count} of 8 glasses consumed`);
  for (let index = 0; index < 8; index += 1) {
    const glass = document.createElement("span");
    if (index < count) glass.classList.add("filled");
    glasses.append(glass);
  }
}

function renderSteps() {
  const count = Number(data.steps[localDateKey(new Date())] || 0);
  document.querySelector("#steps-count").textContent = count.toLocaleString();
}

function renderTrackerChart() {
  const start = startOfWeek(new Date());
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start.getTime() + index * DAY_MS);
    const key = localDateKey(date);
    const minutes = sum(data.workouts.filter((workout) => workout.date === key), "duration");
    return {
      date,
      key,
      minutes,
      label: new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date).slice(0, 2),
    };
  });
  const total = days.reduce((value, day) => value + day.minutes, 0);
  const max = Math.max(45, ...days.map((day) => day.minutes));
  const chart = document.querySelector("#tracker-chart");
  chart.replaceChildren();
  chart.setAttribute("aria-label", `Weekly activity progress, ${total} active minutes`);
  days.forEach((day) => {
    const column = document.createElement("div");
    column.className = `chart-column${day.key === localDateKey(new Date()) ? " today" : ""}`;
    const track = document.createElement("div");
    track.className = "chart-bar-track";
    const bar = document.createElement("div");
    bar.className = "chart-bar";
    bar.style.height = `${day.minutes === 0 ? 3 : Math.max(7, (day.minutes / max) * 100)}%`;
    bar.title = `${day.minutes} active minutes`;
    track.append(bar);
    const label = document.createElement("span");
    label.className = "chart-day";
    label.textContent = day.label;
    column.append(track, label);
    chart.append(column);
  });
  document.querySelector("#tracker-week-total").textContent = `${total} min`;
  document.querySelector("#tracker-date").textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date()).toUpperCase();
}

function renderChart() {
  const now = new Date();
  const period = document.querySelector("#chart-period").value;
  let bars;
  if (period === "month") {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const mondayOffset = (monthStart.getDay() + 6) % 7;
    const count = Math.ceil((mondayOffset + daysInMonth) / 7);
    bars = Array.from({ length: count }, (_, index) => {
      const firstDay = Math.max(1, index * 7 - mondayOffset + 1);
      const lastDay = Math.min(daysInMonth, (index + 1) * 7 - mondayOffset);
      const minutes = sum(
        data.workouts.filter((workout) => {
          const date = new Date(`${workout.date}T00:00:00`);
          return date.getFullYear() === now.getFullYear()
            && date.getMonth() === now.getMonth()
            && date.getDate() >= firstDay
            && date.getDate() <= lastDay;
        }),
        "duration",
      );
      return { label: `W${index + 1}`, minutes, isToday: now.getDate() >= firstDay && now.getDate() <= lastDay };
    });
  } else {
    const start = startOfWeek(now);
    bars = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start.getTime() + index * DAY_MS);
      const key = localDateKey(date);
      const minutes = sum(data.workouts.filter((workout) => workout.date === key), "duration");
      return {
        label: new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date).slice(0, 2),
        minutes,
        isToday: key === localDateKey(now),
      };
    });
  }
  const total = bars.reduce((value, bar) => value + bar.minutes, 0);
  const max = Math.max(45, ...bars.map((bar) => bar.minutes));
  const chart = document.querySelector("#activity-chart");
  chart.replaceChildren();
  chart.setAttribute("aria-label", `${period === "month" ? "Monthly" : "Weekly"} activity chart, ${total} active minutes`);
  for (const item of bars) {
    const column = document.createElement("div");
    column.className = `chart-column${item.isToday ? " today" : ""}`;
    const track = document.createElement("div");
    track.className = "chart-bar-track";
    const bar = document.createElement("div");
    bar.className = "chart-bar";
    bar.style.height = `${item.minutes === 0 ? 3 : Math.max(7, (item.minutes / max) * 100)}%`;
    bar.title = `${item.minutes} active minutes`;
    track.append(bar);
    const label = document.createElement("span");
    label.className = "chart-day";
    label.textContent = item.label;
    column.append(track, label);
    chart.append(column);
  }
  document.querySelector("#chart-total").textContent = `${total} min`;
  document.querySelector(".chart-summary > span").firstChild.textContent = `active this ${period} `;
  document.querySelector(".chart-legend span:last-child").textContent = period === "month" ? "Weekly totals" : "Daily activity";
}

function renderGoal() {
  const workouts = getWeekWorkouts();
  const minutes = sum(workouts, "duration");
  const percent = Math.min(100, Math.round((minutes / data.weeklyGoal) * 100));
  const activeDays = new Set(workouts.map((workout) => workout.date)).size;
  const degrees = percent * 3.6;
  for (const selector of ["#goal-ring", "#goal-ring-page"]) {
    document.querySelector(selector).style.background = `conic-gradient(#62a87f ${degrees}deg, #edf2eb ${degrees}deg)`;
  }
  for (const selector of ["#goal-percent", "#goal-percent-page"]) {
    document.querySelector(selector).textContent = `${percent}%`;
  }
  for (const selector of ["#goal-minutes", "#goal-minutes-page"]) {
    document.querySelector(selector).innerHTML = `${minutes} <small>/ ${data.weeklyGoal} min</small>`;
  }
  document.querySelector("#goal-days").textContent = `${activeDays} of 5`;
  document.querySelector("#goal-days-page").textContent = `${activeDays} of 5`;
  document.querySelector("#weekly-goal").value = data.weeklyGoal;
  document.querySelector("#fitness-goal-label").textContent = `Current focus: ${fitnessGoals.find((goal) => goal.id === data.fitnessGoal).title}`;
}

function getProfileName() {
  return [data.profile.firstName, data.profile.lastName].filter(Boolean).join(" ");
}

function getProfileInitials() {
  return [data.profile.firstName, data.profile.lastName]
    .filter(Boolean)
    .map((name) => name[0].toUpperCase())
    .join("")
    .slice(0, 2);
}

function renderProfile() {
  const name = getProfileName() || "FitHub member";
  const initials = getProfileInitials() || "FH";
  const goal = fitnessGoals.find((item) => item.id === data.fitnessGoal);
  document.querySelector("#profile-name").textContent = name;
  document.querySelector("#profile-program").textContent = `${goal.title} Program`;
  document.querySelector("#profile-avatar").textContent = initials;
  document.querySelector("#sidebar-name").textContent = name;
  document.querySelector("#sidebar-avatar").textContent = initials;
  document.querySelector("#welcome-name").textContent = data.profile.firstName || "there";
  document.querySelector("#profile-height").textContent = data.profile.height;
  document.querySelector("#profile-weight").textContent = data.profile.weight;
  document.querySelector("#profile-age").textContent = data.profile.age;
  document.querySelector("#profile-notifications").checked = data.profile.notifications;
}

function renderGoalSelection() {
  const goal = fitnessGoals[selectedGoalIndex];
  document.querySelector("#goal-card-title").textContent = goal.title;
  document.querySelector("#goal-card-copy").textContent = goal.description;
  document.querySelector("#goal-choice-card").dataset.goal = goal.id;
  document.querySelector(".goal-choice-indicators").setAttribute("aria-label", `Goal ${selectedGoalIndex + 1} of ${fitnessGoals.length}`);
  document.querySelectorAll(".goal-choice-indicators span").forEach((indicator, index) => {
    indicator.classList.toggle("selected", index === selectedGoalIndex);
  });
}

function createActivityRow(workout) {
  const row = document.createElement("div");
  row.className = "activity-row";
  const symbol = document.createElement("span");
  symbol.className = "activity-symbol";
  symbol.setAttribute("aria-hidden", "true");
  symbol.textContent = icons[workout.type] || icons.Other;
  const nameWrap = document.createElement("div");
  const name = document.createElement("div");
  name.className = "activity-name";
  name.textContent = workout.type;
  const date = document.createElement("div");
  date.className = "activity-date";
  date.textContent = formatDate(workout.date);
  nameWrap.append(name, date);
  const duration = document.createElement("div");
  duration.className = "activity-metric";
  duration.textContent = `${workout.duration} min`;
  const durationLabel = document.createElement("small");
  durationLabel.textContent = "duration";
  duration.append(durationLabel);
  const calories = document.createElement("div");
  calories.className = "activity-metric";
  calories.textContent = `${Number(workout.calories).toLocaleString()} kcal`;
  const caloriesLabel = document.createElement("small");
  caloriesLabel.textContent = "burned";
  calories.append(caloriesLabel);
  const remove = document.createElement("button");
  remove.className = "delete-activity";
  remove.type = "button";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `Delete ${workout.type} workout`);
  remove.addEventListener("click", () => deleteWorkout(workout.id));
  row.append(symbol, nameWrap, duration, calories, remove);
  return row;
}

function renderActivities() {
  const sorted = [...data.workouts].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  const recent = document.querySelector("#recent-activities");
  const all = document.querySelector("#all-activities");
  recent.replaceChildren(...sorted.slice(0, 4).map(createActivityRow));
  all.replaceChildren(...sorted.map(createActivityRow));
  document.querySelector("#empty-activities").classList.toggle("visible", sorted.length === 0);
  document.querySelector("#all-empty").classList.toggle("visible", sorted.length === 0);
  document.querySelector("#history-count").textContent = `${sorted.length} ${sorted.length === 1 ? "session" : "sessions"}`;
}

function formatTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" })
    .format(new Date(2000, 0, 1, hours, minutes));
}

function renderSchedule() {
  const weekStart = startOfWeek(selectedScheduleDate);
  const daysContainer = document.querySelector("#schedule-days");
  daysContainer.replaceChildren();
  document.querySelector("#schedule-month-label").textContent = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  }).format(selectedScheduleDate);
  const todayKey = localDateKey(new Date());
  const selectedKey = localDateKey(selectedScheduleDate);
  for (let index = 0; index < 7; index += 1) {
    const date = new Date(weekStart.getTime() + index * DAY_MS);
    const key = localDateKey(date);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `schedule-day${key === selectedKey ? " selected" : ""}${key === todayKey ? " today" : ""}`;
    button.setAttribute("aria-pressed", String(key === selectedKey));
    const weekday = document.createElement("span");
    weekday.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date);
    const dayNumber = document.createElement("strong");
    dayNumber.textContent = date.getDate();
    button.append(weekday, dayNumber);
    button.addEventListener("click", () => {
      selectedScheduleDate = date;
      renderSchedule();
    });
    daysContainer.append(button);
  }

  document.querySelector("#selected-date-label").textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(selectedScheduleDate);
  document.querySelector("#schedule-date").value = selectedKey;

  const events = data.scheduledWorkouts
    .filter((workout) => workout.date === selectedKey)
    .sort((a, b) => a.time.localeCompare(b.time));
  const timeline = document.querySelector("#schedule-timeline");
  timeline.replaceChildren();
  for (let hour = 6; hour <= 20; hour += 1) {
    const row = document.createElement("div");
    row.className = "timeline-row";
    const timeLabel = document.createElement("span");
    timeLabel.className = "timeline-time";
    timeLabel.textContent = formatTime(`${String(hour).padStart(2, "0")}:00`);
    const slot = document.createElement("div");
    slot.className = "timeline-slot";
    events.filter((event) => Number(event.time.slice(0, 2)) === hour).forEach((event) => {
      const eventCard = document.createElement("div");
      eventCard.className = `timeline-event${event.enabled === false ? " disabled" : ""}`;
      const minutes = Number(event.time.slice(3, 5));
      eventCard.style.top = `${(minutes / 60) * 49}px`;
      const workoutDetails = [
        event.difficulty,
        Number.isInteger(event.repetitions) ? `${event.repetitions} reps` : "",
        Number.isFinite(event.weight) && event.weight > 0 ? `${event.weight} kg` : "",
      ].filter(Boolean).join(", ");
      eventCard.title = `${event.type}, ${formatTime(event.time)}, ${event.duration} minutes${workoutDetails ? `, ${workoutDetails}` : ""}`;
      const text = document.createElement("span");
      text.textContent = `${event.type} · ${formatTime(event.time)}`;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "×";
      remove.setAttribute("aria-label", `Remove scheduled ${event.type}`);
      remove.addEventListener("click", () => deleteScheduledWorkout(event.id));
      eventCard.append(text, remove);
      slot.append(eventCard);
    });
    row.append(timeLabel, slot);
    timeline.append(row);
  }
  document.querySelector("#empty-schedule").classList.toggle("visible", events.length === 0);
}

function formatSleepDuration(hours) {
  const totalMinutes = Math.round(Number(hours) * 60);
  const wholeHours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes ? `${wholeHours} hours ${minutes} minutes` : `${wholeHours} hours`;
}

function getWakeTime(bedtime, sleepHours) {
  const [hours, minutes] = bedtime.split(":").map(Number);
  const wake = new Date(2000, 0, 1, hours, minutes + Number(sleepHours) * 60);
  return `${String(wake.getHours()).padStart(2, "0")}:${String(wake.getMinutes()).padStart(2, "0")}`;
}

function renderSleepDays() {
  const start = startOfWeek(selectedSleepDate);
  const selectedKey = localDateKey(selectedSleepDate);
  const todayKey = localDateKey(new Date());
  const days = document.querySelector("#sleep-days");
  days.replaceChildren();
  for (let index = 0; index < 7; index += 1) {
    const date = new Date(start.getTime() + index * DAY_MS);
    const key = localDateKey(date);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `sleep-day${key === selectedKey ? " selected" : ""}${key === todayKey ? " today" : ""}`;
    button.setAttribute("aria-pressed", String(key === selectedKey));
    const label = document.createElement("span");
    label.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date);
    const number = document.createElement("strong");
    number.textContent = date.getDate();
    button.append(label, number);
    button.addEventListener("click", () => {
      selectedSleepDate = date;
      renderAlarms();
    });
    days.append(button);
  }
}

function createSleepAlarmRow(alarm, label, time, detail, icon) {
  const row = document.createElement("article");
  row.className = `sleep-alarm-row${alarm.enabled === false ? " disabled" : ""}`;
  const alarmIcon = document.createElement("span");
  alarmIcon.className = "sleep-alarm-icon";
  alarmIcon.setAttribute("aria-hidden", "true");
  alarmIcon.textContent = icon;
  const info = document.createElement("div");
  info.className = "sleep-alarm-info";
  const title = document.createElement("strong");
  title.textContent = label;
  const clock = document.createElement("span");
  clock.className = "sleep-alarm-clock";
  clock.textContent = formatTime(time);
  const description = document.createElement("small");
  description.textContent = detail;
  info.append(title, clock, description);
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = `alarm-toggle${alarm.enabled === false ? "" : " is-on"}`;
  toggle.setAttribute("aria-pressed", String(alarm.enabled !== false));
  toggle.setAttribute("aria-label", `${alarm.enabled === false ? "Enable" : "Disable"} ${label.toLowerCase()}`);
  toggle.addEventListener("click", () => toggleAlarm(alarm.id));
  row.append(alarmIcon, info, toggle);
  return row;
}

function renderAlarms() {
  const container = document.querySelector("#saved-alarms");
  container.replaceChildren();
  renderSleepDays();
  const dayKey = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][selectedSleepDate.getDay()];
  const todaysAlarms = data.alarms.filter((alarm) => Array.isArray(alarm.repeatDays) && alarm.repeatDays.includes(dayKey));
  todaysAlarms.forEach((alarm) => {
    const group = document.createElement("div");
    group.className = "sleep-alarm-group";
    const bedtime = new Date();
    const [hour, minute] = alarm.bedtime.split(":").map(Number);
    bedtime.setHours(hour, minute, 0, 0);
    let remaining = "";
    if (localDateKey(selectedSleepDate) === localDateKey(new Date())) {
      if (bedtime <= new Date()) bedtime.setDate(bedtime.getDate() + 1);
      const minutesLeft = Math.max(0, Math.floor((bedtime.getTime() - Date.now()) / 60000));
      remaining = `in ${Math.floor(minutesLeft / 60)} hours ${minutesLeft % 60} minutes`;
    } else {
      remaining = `Repeats ${alarm.repeatDays.join(", ")}`;
    }
    group.append(
      createSleepAlarmRow(alarm, "Bedtime", alarm.bedtime, remaining, "▰"),
      createSleepAlarmRow(alarm, "Alarm", getWakeTime(alarm.bedtime, alarm.sleepHours), formatSleepDuration(alarm.sleepHours), "◴"),
    );
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "sleep-alarm-delete";
    remove.textContent = "Remove reminder";
    remove.addEventListener("click", () => deleteAlarm(alarm.id));
    group.append(remove);
    container.append(group);
  });
  document.querySelector("#alarm-count").textContent = `${data.alarms.length} ${data.alarms.length === 1 ? "alarm" : "alarms"}`;
  document.querySelector("#alarms-empty").classList.toggle("visible", todaysAlarms.length === 0);
  const plan = todaysAlarms.find((alarm) => alarm.enabled !== false);
  const sleepCopy = document.querySelector("#sleep-plan-copy");
  const sleepProgress = document.querySelector("#sleep-progress-fill");
  const sleepPercent = document.querySelector("#sleep-progress-label");
  if (plan) {
    const amount = Math.min(100, Math.round((Number(plan.sleepHours) / 8.5) * 100));
    sleepCopy.textContent = `You will get ${formatSleepDuration(plan.sleepHours)} tonight.`;
    sleepProgress.style.width = `${amount}%`;
    sleepPercent.textContent = `${amount}%`;
  } else {
    sleepCopy.textContent = "Set a bedtime alarm to plan your rest for tonight.";
    sleepProgress.style.width = "0%";
    sleepPercent.textContent = "0%";
  }
}

function getSundayWeek(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - start.getDay());
  return start;
}

function createSvgCircle(point, title, className) {
  const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  circle.setAttribute("cx", String(point.x));
  circle.setAttribute("cy", String(point.y));
  circle.setAttribute("r", "3.5");
  circle.setAttribute("class", className);
  const description = document.createElementNS("http://www.w3.org/2000/svg", "title");
  description.textContent = title;
  circle.append(description);
  return circle;
}

function renderSleepTracker() {
  const start = getSundayWeek(new Date());
  const todayKey = localDateKey(new Date());
  const points = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start.getTime() + index * DAY_MS);
    const key = localDateKey(date);
    const log = data.sleepLogs.find((entry) => entry.date === key);
    const total = log ? log.hours + log.minutes / 60 : 0;
    return {
      date,
      key,
      total,
      x: 8 + (index * 284) / 6,
      y: 154 - (Math.min(10, total) / 10) * 132,
    };
  });
  const line = points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join(" ");
  document.querySelector("#sleep-chart-line").setAttribute("d", line);
  document.querySelector("#sleep-chart-area").setAttribute("d", `${line} L292 160 L8 160 Z`);
  const pointGroup = document.querySelector("#sleep-chart-points");
  pointGroup.replaceChildren(...points.filter((point) => point.total > 0).map((point) => {
    const hours = Math.floor(point.total);
    const minutes = Math.round((point.total - hours) * 60);
    return createSvgCircle(point, `${new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(point.date)}: ${hours}h ${minutes}m`, "sleep-chart-point");
  }));
  const days = document.querySelector("#sleep-chart-days");
  days.replaceChildren(...points.map((point) => {
    const label = document.createElement("span");
    label.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(point.date);
    if (point.key === todayKey) label.classList.add("today");
    return label;
  }));

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const lastNight = data.sleepLogs.find((entry) => entry.date === localDateKey(yesterday));
  document.querySelector("#last-sleep-duration").textContent = lastNight
    ? `${lastNight.hours}h ${String(lastNight.minutes).padStart(2, "0")}m`
    : "No sleep logged";

  const dayKey = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date().getDay()];
  const alarms = data.alarms.filter((alarm) => Array.isArray(alarm.repeatDays) && alarm.repeatDays.includes(dayKey));
  const reminders = document.querySelector("#sleep-tracker-reminders");
  reminders.replaceChildren();
  alarms.forEach((alarm) => {
    const group = document.createElement("div");
    group.className = "sleep-alarm-group";
    const bedtime = new Date();
    const [hour, minute] = alarm.bedtime.split(":").map(Number);
    bedtime.setHours(hour, minute, 0, 0);
    if (bedtime <= new Date()) bedtime.setDate(bedtime.getDate() + 1);
    const minutesLeft = Math.max(0, Math.floor((bedtime.getTime() - Date.now()) / 60000));
    group.append(
      createSleepAlarmRow(alarm, "Bedtime", alarm.bedtime, `in ${Math.floor(minutesLeft / 60)} hours ${minutesLeft % 60} minutes`, "▰"),
      createSleepAlarmRow(alarm, "Alarm", getWakeTime(alarm.bedtime, alarm.sleepHours), formatSleepDuration(alarm.sleepHours), "◴"),
    );
    reminders.append(group);
  });
  document.querySelector("#sleep-tracker-alarm-count").textContent = `${alarms.length} ${alarms.length === 1 ? "reminder" : "reminders"}`;
  document.querySelector("#sleep-tracker-empty").hidden = alarms.length > 0;
}

function formatPhotoDate(dateKey) {
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long" })
    .format(new Date(`${dateKey}T00:00:00`));
}

function createProgressPhoto(photo) {
  const frame = document.createElement("div");
  frame.className = "photo-thumb";
  const image = document.createElement("img");
  image.src = photo.dataUrl;
  image.alt = `Progress photo from ${formatPhotoDate(photo.date)}`;
  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `Delete progress photo from ${formatPhotoDate(photo.date)}`);
  remove.addEventListener("click", () => deleteProgressPhoto(photo.id));
  frame.append(image, remove);
  return frame;
}

function renderProgressPhotos() {
  const reminder = document.querySelector("#photo-reminder");
  reminder.hidden = data.photoReminderDismissed;
  const nextPhotoDate = new Date();
  nextPhotoDate.setDate(8);
  nextPhotoDate.setHours(0, 0, 0, 0);
  if (nextPhotoDate <= new Date()) nextPhotoDate.setMonth(nextPhotoDate.getMonth() + 1);
  document.querySelector("#next-photo-date").textContent = new Intl.DateTimeFormat(undefined, {
    month: "long",
    day: "2-digit",
  }).format(nextPhotoDate);

  const gallery = document.querySelector("#photo-gallery");
  gallery.replaceChildren();
  const sorted = [...data.photos].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const visible = showAllProgressPhotos ? sorted : sorted.slice(0, 6);
  const groups = new Map();
  visible.forEach((photo) => {
    if (!groups.has(photo.date)) groups.set(photo.date, []);
    groups.get(photo.date).push(photo);
  });
  groups.forEach((photos, date) => {
    const group = document.createElement("section");
    group.className = "photo-gallery-group";
    const heading = document.createElement("h3");
    heading.textContent = formatPhotoDate(date);
    const grid = document.createElement("div");
    grid.className = "photo-gallery-grid";
    grid.append(...photos.map(createProgressPhoto));
    group.append(heading, grid);
    gallery.append(group);
  });
  document.querySelector("#photo-gallery-empty").classList.toggle("visible", sorted.length === 0);
  const seeMore = document.querySelector("#photo-see-more");
  seeMore.hidden = sorted.length <= 6;
  seeMore.textContent = showAllProgressPhotos ? "See less" : "See more";
  document.querySelector("#compare-photos").disabled = sorted.length < 2;
}

function renderProgressResult() {
  const photosById = new Map(data.photos.map((photo) => [photo.id, photo]));
  const [earlierId, recentId] = selectedPhotoResultIds;
  const selectedPhotos = [photosById.get(earlierId), photosById.get(recentId)];
  const pair = selectedPhotos.every(Boolean)
    ? selectedPhotos
    : [...data.photos].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
      .filter((photo, index, photos) => index === 0 || index === photos.length - 1);
  const pairContainer = document.querySelector("#result-photo-pair");
  pairContainer.replaceChildren();
  const empty = pair.length < 2;
  document.querySelector("#result-photo-empty").hidden = !empty;
  if (!empty) {
    pair.forEach((photo, index) => {
      const figure = document.createElement("figure");
      const image = document.createElement("img");
      image.src = photo.dataUrl;
      image.alt = `${index === 0 ? "Earlier" : "Recent"} progress photo from ${formatPhotoDate(photo.date)}`;
      const caption = document.createElement("figcaption");
      caption.textContent = `${index === 0 ? "Earlier" : "Recent"} · ${formatPhotoDate(photo.date)}`;
      figure.append(image, caption);
      pairContainer.append(figure);
    });
    const monthName = (date) => new Intl.DateTimeFormat(undefined, { month: "long" })
      .format(new Date(`${date}T00:00:00`));
    document.querySelector("#result-earlier-month").textContent = monthName(pair[0].date);
    document.querySelector("#result-recent-month").textContent = monthName(pair[1].date);
  }
  document.querySelector("#result-photo-panel").hidden = selectedResultTab !== "photo";
  document.querySelector("#result-statistics-panel").hidden = selectedResultTab !== "statistics";
  document.querySelector("#result-photo-tab").setAttribute("aria-selected", String(selectedResultTab === "photo"));
  document.querySelector("#result-statistics-tab").setAttribute("aria-selected", String(selectedResultTab === "statistics"));
}

function createUpcomingWorkout(workout) {
  const card = document.createElement("article");
  card.className = "upcoming-workout-card";
  const icon = document.createElement("span");
  icon.className = "upcoming-workout-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = icons[workout.type] || icons.Other;
  const info = document.createElement("div");
  info.className = "upcoming-workout-info";
  const title = document.createElement("strong");
  title.textContent = workout.program || workout.type;
  const detail = document.createElement("small");
  detail.textContent = `${formatDate(workout.date)}, ${formatTime(workout.time)}`;
  info.append(title, detail);
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "workout-toggle";
  toggle.setAttribute("aria-pressed", String(workout.enabled !== false));
  toggle.setAttribute("aria-label", `${workout.enabled === false ? "Enable" : "Disable"} ${title.textContent}`);
  toggle.addEventListener("click", () => toggleScheduledWorkout(workout.id));
  card.append(icon, info, toggle);
  return card;
}

function renderWorkoutTracker() {
  const start = getSundayWeek(new Date());
  const todayKey = localDateKey(new Date());
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start.getTime() + index * DAY_MS);
    const key = localDateKey(date);
    const minutes = sum(data.workouts.filter((workout) => workout.date === key), "duration");
    return { date, key, minutes, percent: Math.min(100, Math.round((minutes / 60) * 100)) };
  });
  const points = days.map((day, index) => ({
    x: 8 + (index * 300) / 6,
    y: 158 - (day.percent / 100) * 133,
    ...day,
  }));
  document.querySelector("#workout-chart-line").setAttribute("d", points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join(" "));
  const pointGroup = document.querySelector("#workout-chart-points");
  pointGroup.replaceChildren(...points.filter((point) => point.percent > 0).map((point) => createSvgCircle(
    point,
    `${new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(point.date)}: ${point.percent}%`,
    "workout-chart-point",
  )));
  const dayLabels = document.querySelector("#workout-chart-days");
  dayLabels.replaceChildren(...points.map((point) => {
    const label = document.createElement("span");
    label.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(point.date);
    if (point.key === todayKey) label.classList.add("today");
    return label;
  }));

  const today = localDateKey(new Date());
  const upcoming = data.scheduledWorkouts
    .filter((workout) => workout.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .slice(0, 3);
  const list = document.querySelector("#upcoming-workouts");
  list.replaceChildren(...upcoming.map(createUpcomingWorkout));
  document.querySelector("#workout-tracker-empty").hidden = upcoming.length > 0;
}

function formatMealTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "pm" : "am";
  const clockHour = hours % 12 || 12;
  return `${String(clockHour).padStart(2, "0")}:${String(minutes).padStart(2, "0")}${period}`;
}

function createMealCard(meal) {
  const row = document.createElement("article");
  row.className = "meal-item";
  const icon = document.createElement("span");
  icon.className = "meal-item-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = meal.icon || "🍽";
  const details = document.createElement("div");
  details.className = "meal-item-details";
  const name = document.createElement("strong");
  name.textContent = meal.name;
  const time = document.createElement("small");
  time.textContent = formatMealTime(meal.time);
  details.append(name, time);
  const calories = document.createElement("span");
  calories.className = "meal-item-calories";
  calories.textContent = `${meal.calories} kcal`;
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "meal-item-remove";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `Remove ${meal.name}`);
  remove.addEventListener("click", () => deleteMeal(meal.id));
  row.append(icon, details, calories, remove);
  return row;
}

function renderMealSchedule() {
  const selectedKey = localDateKey(selectedMealDate);
  const todayKey = localDateKey(new Date());
  const weekStart = getSundayWeek(selectedMealDate);
  document.querySelector("#meal-month-label").textContent = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  }).format(selectedMealDate);
  const daysContainer = document.querySelector("#meal-days");
  daysContainer.replaceChildren();
  for (let index = 0; index < 7; index += 1) {
    const date = new Date(weekStart.getTime() + index * DAY_MS);
    const key = localDateKey(date);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `meal-day${key === selectedKey ? " selected" : ""}${key === todayKey ? " today" : ""}`;
    button.setAttribute("aria-pressed", String(key === selectedKey));
    const label = document.createElement("span");
    label.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date);
    const day = document.createElement("strong");
    day.textContent = String(date.getDate());
    button.append(label, day);
    button.addEventListener("click", () => {
      selectedMealDate = date;
      renderMealSchedule();
    });
    daysContainer.append(button);
  }

  const meals = data.meals.filter((meal) => meal.date === selectedKey);
  const categories = ["Breakfast", "Lunch", "Snacks", "Dinner"];
  const container = document.querySelector("#meal-schedule-sections");
  container.replaceChildren();
  categories.forEach((category) => {
    const categoryMeals = meals.filter((meal) => meal.category === category)
      .sort((a, b) => a.time.localeCompare(b.time));
    const section = document.createElement("section");
    section.className = "meal-category";
    const heading = document.createElement("div");
    heading.className = "meal-category-heading";
    const title = document.createElement("h2");
    title.textContent = category;
    const summary = document.createElement("span");
    const calories = categoryMeals.reduce((total, meal) => total + meal.calories, 0);
    summary.textContent = `${categoryMeals.length} ${categoryMeals.length === 1 ? "meal" : "meals"} | ${calories} calories`;
    heading.append(title, summary);
    const list = document.createElement("div");
    list.className = "meal-items";
    if (categoryMeals.length) {
      list.append(...categoryMeals.map(createMealCard));
    } else {
      const empty = document.createElement("button");
      empty.type = "button";
      empty.className = "meal-empty-item";
      empty.textContent = "Add a meal to this part of your day";
      empty.addEventListener("click", () => openMealDialog(category));
      list.append(empty);
    }
    section.append(heading, list);
    container.append(section);
  });

  const nutrition = meals.reduce((total, meal) => ({
    calories: total.calories + meal.calories,
    protein: total.protein + meal.protein,
    carbs: total.carbs + meal.carbs,
    fat: total.fat + meal.fat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  document.querySelector("#meal-total-calories").textContent = `${nutrition.calories} kcal`;
  document.querySelector("#meal-calories-value").textContent = `${nutrition.calories} kcal`;
  document.querySelector("#meal-protein-value").textContent = `${nutrition.protein}g`;
  document.querySelector("#meal-carb-value").textContent = `${nutrition.carbs}g`;
  document.querySelector("#meal-fat-value").textContent = `${nutrition.fat}g`;
  document.querySelector("#meal-calories-progress").style.width = `${Math.min(100, (nutrition.calories / 1800) * 100)}%`;
  document.querySelector("#meal-protein-progress").style.width = `${Math.min(100, (nutrition.protein / 120) * 100)}%`;
  document.querySelector("#meal-carb-progress").style.width = `${Math.min(100, (nutrition.carbs / 220) * 100)}%`;
  document.querySelector("#meal-fat-progress").style.width = `${Math.min(100, (nutrition.fat / 70) * 100)}%`;
}

function renderMealPlanner() {
  const today = new Date();
  const todayKey = localDateKey(today);
  const series = [];
  if (selectedPlannerPeriod === "week") {
    const firstDay = startOfWeek(today);
    for (let index = 0; index < 7; index += 1) {
      const date = new Date(firstDay.getTime() + index * DAY_MS);
      series.push({
        label: new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date),
        from: localDateKey(date),
        to: localDateKey(date),
      });
    }
  } else {
    const year = today.getFullYear();
    const month = today.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let index = 0; index < 7; index += 1) {
      const firstDate = Math.floor(index * daysInMonth / 7) + 1;
      const lastDate = Math.floor((index + 1) * daysInMonth / 7);
      series.push({
        label: `W${index + 1}`,
        from: localDateKey(new Date(year, month, firstDate)),
        to: localDateKey(new Date(year, month, lastDate)),
      });
    }
  }
  series.forEach((bucket) => {
    bucket.totals = data.meals.filter((meal) => meal.date >= bucket.from && meal.date <= bucket.to)
      .reduce((totals, meal) => ({
        calories: totals.calories + meal.calories,
        protein: totals.protein + meal.protein,
        carbs: totals.carbs + meal.carbs,
        fat: totals.fat + meal.fat,
      }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  });

  const targets = { calories: 2000, protein: 120, carbs: 220, fat: 70 };
  const metricNames = ["calories", "protein", "carbs", "fat"];
  const lineIds = {
    calories: "#planner-calories-line",
    protein: "#planner-protein-line",
    carbs: "#planner-carbs-line",
    fat: "#planner-fat-line",
  };
  const pointGroup = document.querySelector("#planner-chart-points");
  pointGroup.replaceChildren();
  metricNames.forEach((metric) => {
    const points = series.map((bucket, index) => {
      const x = series.length === 1 ? 150 : (index / (series.length - 1)) * 300;
      const percent = Math.min(100, (bucket.totals[metric] / targets[metric]) * 100);
      const y = 160 - (percent / 100) * 145;
      return { x, y };
    });
    document.querySelector(lineIds[metric]).setAttribute("d", points
      .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
      .join(" "));
    if (metric === "calories") {
      pointGroup.replaceChildren(...points.map((point) => {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", point.x.toFixed(1));
        circle.setAttribute("cy", point.y.toFixed(1));
        circle.setAttribute("r", "2.5");
        circle.setAttribute("class", "planner-chart-point");
        return circle;
      }));
    }
  });
  document.querySelector("#meal-planner-period").value = selectedPlannerPeriod;
  document.querySelector("#meal-planner-chart-days").replaceChildren(...series.map((bucket) => {
    const label = document.createElement("span");
    label.textContent = bucket.label;
    return label;
  }));
  const todayMeals = data.meals.filter((meal) => meal.date === todayKey);
  const todayTotals = todayMeals.reduce((totals, meal) => ({
    calories: totals.calories + meal.calories,
    protein: totals.protein + meal.protein,
    carbs: totals.carbs + meal.carbs,
    fat: totals.fat + meal.fat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  metricNames.forEach((metric) => {
    document.querySelector(`#planner-${metric}-percent`).textContent = `${Math.round((todayTotals[metric] / targets[metric]) * 100)}%`;
  });

  const categorySelect = document.querySelector("#planner-meal-category");
  categorySelect.value = selectedPlannerCategory;
  const meals = todayMeals.filter((meal) => meal.category === selectedPlannerCategory)
    .sort((a, b) => a.time.localeCompare(b.time));
  const list = document.querySelector("#planner-meal-list");
  list.replaceChildren();
  if (!meals.length) {
    const empty = document.createElement("button");
    empty.type = "button";
    empty.className = "planner-meal-empty";
    empty.textContent = `No ${selectedPlannerCategory.toLowerCase()} meals yet. Add one to your plan.`;
    empty.addEventListener("click", () => openPlannerMealDialog(selectedPlannerCategory));
    list.append(empty);
    return;
  }
  meals.forEach((meal) => {
    const card = document.createElement("article");
    card.className = "planner-meal-card";
    const icon = document.createElement("span");
    icon.className = "planner-meal-icon";
    icon.textContent = meal.icon || "🍽";
    const details = document.createElement("span");
    details.className = "planner-meal-details";
    const name = document.createElement("strong");
    name.textContent = meal.name;
    const time = document.createElement("small");
    time.textContent = `Today | ${formatTime(meal.time)}`;
    const calories = document.createElement("b");
    calories.textContent = `${meal.calories} kcal`;
    card.append(icon, details, calories);
    details.append(name, time);
    list.append(card);
  });
}

function renderRecipeDetail() {
  const favorite = data.favoriteRecipes.includes("blueberry-pancake");
  const favoriteButton = document.querySelector("#toggle-recipe-favorite");
  favoriteButton.classList.toggle("is-favorite", favorite);
  favoriteButton.setAttribute("aria-pressed", String(favorite));
  favoriteButton.setAttribute("aria-label", `${favorite ? "Remove" : "Add"} Blueberry Pancake ${favorite ? "from" : "to"} favorites`);
  const description = document.querySelector("#recipe-description");
  description.classList.toggle("expanded", recipeDescriptionExpanded);
  document.querySelector("#recipe-read-more").textContent = recipeDescriptionExpanded ? "Read Less" : "Read More…";
  document.querySelector("#recipe-steps").replaceChildren(...blueberryRecipeSteps.map(([title, copy], index) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    number.textContent = String(index + 1).padStart(2, "0");
    const content = document.createElement("div");
    const heading = document.createElement("strong");
    heading.textContent = title;
    const paragraph = document.createElement("p");
    paragraph.textContent = copy;
    content.append(heading, paragraph);
    item.append(number, content);
    return item;
  }));
}

function updateNotifications(notifications) {
  const previous = data.notifications;
  data.notifications = notifications;
  if (saveData()) renderNotifications();
  else data.notifications = previous;
}

function renderNotifications() {
  const list = document.querySelector("#notification-list");
  list.replaceChildren(...data.notifications.map((notification) => {
    const item = document.createElement("article");
    item.className = `notification-item${notification.read ? " is-read" : ""}`;
    const icon = document.createElement("span");
    icon.className = "notification-item-icon";
    icon.textContent = notification.icon;
    const content = document.createElement("button");
    content.type = "button";
    content.className = "notification-item-content";
    content.setAttribute("aria-label", `${notification.read ? "Read" : "Mark as read"}: ${notification.title}`);
    const title = document.createElement("strong");
    title.textContent = notification.title;
    const time = document.createElement("small");
    time.textContent = notification.time;
    content.append(title, time);
    content.addEventListener("click", () => {
      if (notification.read) return;
      updateNotifications(data.notifications.map((entry) => entry.id === notification.id ? { ...entry, read: true } : entry));
    });
    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.className = "notification-dismiss";
    dismiss.textContent = "⋮";
    dismiss.setAttribute("aria-label", `Remove notification: ${notification.title}`);
    dismiss.addEventListener("click", () => {
      updateNotifications(data.notifications.filter((entry) => entry.id !== notification.id));
    });
    item.append(icon, content, dismiss);
    return item;
  }));
  document.querySelector("#notification-empty").hidden = data.notifications.length > 0;
  document.querySelectorAll(".notification-dot").forEach((dot) => {
    dot.hidden = !data.notifications.some((notification) => !notification.read);
  });
}

function renderWorkoutDetail() {
  const program = workoutPrograms[selectedWorkoutProgramId] || workoutPrograms.fullbody;
  document.querySelector("#workout-detail-header-title").textContent = program.title;
  document.querySelector("#workout-detail-title").textContent = program.title;
  document.querySelector("#workout-detail-summary").textContent = `${program.exerciseCount} Exercises | ${program.duration}mins | ${program.calories} Calories Burn`;
  document.querySelector("#workout-detail-difficulty").textContent = program.difficulty;
  document.querySelector("#workout-detail-schedule-time").textContent = `${formatDate(localDateKey(selectedScheduleDate))}, ${formatTime("09:00")}`;
  document.querySelector("#workout-equipment-count").textContent = `${program.equipment.length} Items`;
  document.querySelector("#workout-exercise-count").textContent = `${program.setCount} Sets`;
  const favorite = data.favoritePrograms.includes(selectedWorkoutProgramId);
  const favoriteButton = document.querySelector("#toggle-workout-favorite");
  favoriteButton.classList.toggle("is-favorite", favorite);
  favoriteButton.setAttribute("aria-pressed", String(favorite));
  favoriteButton.setAttribute("aria-label", `${favorite ? "Remove" : "Add"} ${program.title} ${favorite ? "from" : "to"} favorites`);

  const equipmentIcons = { Barbell: "⌁", "Skipping Rope": "∿", Bottle: "♧", Dumbbells: "✣", "Exercise Mat": "▰" };
  const equipmentList = document.querySelector("#workout-equipment-list");
  equipmentList.replaceChildren(...program.equipment.map((item) => {
    const card = document.createElement("div");
    card.className = "workout-equipment-item";
    const icon = document.createElement("span");
    icon.textContent = equipmentIcons[item] || "✦";
    const name = document.createElement("small");
    name.textContent = item;
    card.append(icon, name);
    return card;
  }));
  const exerciseList = document.querySelector("#workout-exercise-list");
  exerciseList.replaceChildren(...program.exercises.map(([name, duration], index) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "workout-exercise-row";
    row.dataset.exercise = name;
    const icon = document.createElement("span");
    icon.className = "workout-exercise-icon";
    icon.textContent = ["◷", "✦", "∿", "▤", "↕", "♧"][index % 6];
    const detail = document.createElement("span");
    detail.className = "workout-exercise-info";
    const title = document.createElement("strong");
    title.textContent = name;
    const amount = document.createElement("small");
    amount.textContent = duration;
    detail.append(title, amount);
    const arrow = document.createElement("b");
    arrow.textContent = "›";
    row.append(icon, detail, arrow);
    row.addEventListener("click", () => openExerciseDetail(name));
    return row;
  }));
}

function renderExerciseDetail() {
  const exercise = exerciseLibrary[selectedExerciseName] || exerciseLibrary["Jumping Jack"];
  document.querySelector("#exercise-detail-title").textContent = selectedExerciseName;
  document.querySelector("#exercise-detail-meta").textContent = `${exercise.difficulty} | ${exercise.calories} Calories Burn`;
  document.querySelector("#exercise-description").textContent = exercise.description;
  document.querySelector("#exercise-description").classList.toggle("expanded", exerciseDescriptionExpanded);
  document.querySelector("#exercise-read-more").textContent = exerciseDescriptionExpanded ? "Read Less" : "Read More…";
  const steps = document.querySelector("#exercise-steps");
  steps.replaceChildren(...exercise.steps.map(([title, copy], index) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    number.className = "exercise-step-number";
    number.textContent = String(index + 1).padStart(2, "0");
    const content = document.createElement("div");
    const heading = document.createElement("strong");
    heading.textContent = title;
    const description = document.createElement("p");
    description.textContent = copy;
    content.append(heading, description);
    item.append(number, content);
    return item;
  }));
  selectedRepetitions = Number.isInteger(data.exerciseRepetitions[selectedExerciseName])
    ? data.exerciseRepetitions[selectedExerciseName]
    : 30;
  renderRepetitionPicker();
}

function renderRepetitionPicker() {
  document.querySelector("#repetition-previous").textContent = String(Math.max(1, selectedRepetitions - 1));
  document.querySelector("#repetition-value").textContent = String(selectedRepetitions);
  document.querySelector("#repetition-next").textContent = String(selectedRepetitions + 1);
}

function render() {
  renderStats();
  renderSteps();
  renderChart();
  renderTrackerChart();
  renderGoal();
  renderGoalSelection();
  renderActivities();
  renderSchedule();
  renderAlarms();
  renderProfile();
  renderSleepTracker();
  renderProgressPhotos();
  renderProgressResult();
  renderWorkoutTracker();
  renderMealSchedule();
  renderMealPlanner();
  renderRecipeDetail();
  renderNotifications();
  renderWorkoutDetail();
  renderExerciseDetail();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function addWater() {
  const today = localDateKey(new Date());
  const count = Number(data.water[today] || 0);
  if (count >= 8) {
    showToast("Daily hydration goal reached. Great job!");
    return;
  }
  data.water[today] = count + 1;
  if (saveData()) {
    renderWater();
    showToast("Glass added. You're taking good care of yourself!");
  }
}

function deleteWorkout(id) {
  const remaining = data.workouts.filter((workout) => workout.id !== id);
  if (remaining.length === data.workouts.length) return;
  data.workouts = remaining;
  if (saveData()) {
    render();
    showToast("Workout removed.");
  }
}

function finishWorkout() {
  const program = workoutPrograms[selectedWorkoutProgramId] || workoutPrograms.fullbody;
  const workout = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: program.title,
    duration: program.duration,
    calories: program.calories,
    date: localDateKey(new Date()),
    createdAt: Date.now(),
  };
  data.workouts.push(workout);
  if (saveData()) {
    render();
    changeView("workout-complete");
  } else {
    data.workouts.pop();
  }
}

function deleteScheduledWorkout(id) {
  const remaining = data.scheduledWorkouts.filter((workout) => workout.id !== id);
  if (remaining.length === data.scheduledWorkouts.length) return;
  data.scheduledWorkouts = remaining;
  if (saveData()) {
    renderSchedule();
    renderWorkoutTracker();
    showToast("Workout removed from your schedule.");
  }
}

function deleteAlarm(id) {
  const remaining = data.alarms.filter((alarm) => alarm.id !== id);
  if (remaining.length === data.alarms.length) return;
  data.alarms = remaining;
  if (saveData()) {
    renderAlarms();
    renderSleepTracker();
    showToast("Bedtime reminder removed.");
  }
}

function toggleAlarm(id) {
  const alarm = data.alarms.find((item) => item.id === id);
  if (!alarm) return;
  const previous = alarm.enabled;
  alarm.enabled = alarm.enabled === undefined ? false : !alarm.enabled;
  if (saveData()) {
    renderAlarms();
    renderSleepTracker();
  } else {
    alarm.enabled = previous;
  }
}

function toggleScheduledWorkout(id) {
  const workout = data.scheduledWorkouts.find((item) => item.id === id);
  if (!workout) return;
  const previous = workout.enabled;
  workout.enabled = previous === false;
  if (saveData()) {
    renderWorkoutTracker();
    renderSchedule();
  } else {
    workout.enabled = previous;
  }
}

function deleteProgressPhoto(id) {
  const previous = data.photos;
  data.photos = data.photos.filter((photo) => photo.id !== id);
  if (saveData()) {
    renderProgressPhotos();
    showToast("Progress photo removed.");
  } else {
    data.photos = previous;
  }
}

function deleteMeal(id) {
  const previous = data.meals;
  data.meals = data.meals.filter((meal) => meal.id !== id);
  if (saveData()) {
    renderMealSchedule();
    renderMealPlanner();
    showToast("Meal removed from your schedule.");
  } else {
    data.meals = previous;
  }
}

function createPhotoThumbnail(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error || new Error("Could not read the selected photo."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("The selected file is not a readable image."));
      image.onload = () => {
        const scale = Math.min(360 / image.naturalWidth, 440 / image.naturalHeight, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Your browser could not prepare this photo."));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        try {
          resolve(canvas.toDataURL("image/jpeg", 0.72));
        } catch (error) {
          reject(error);
        }
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

async function addProgressPhotos(files) {
  const slots = 24 - data.photos.length;
  if (slots <= 0) {
    showToast("Your gallery is full. Remove a photo before adding another.");
    return;
  }
  const selectedFiles = Array.from(files);
  const additions = [];
  let skipped = selectedFiles.length > slots;
  for (const file of selectedFiles.slice(0, slots)) {
    if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
      skipped = true;
      continue;
    }
    try {
      additions.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        date: localDateKey(new Date()),
        dataUrl: await createPhotoThumbnail(file),
      });
    } catch (error) {
      console.error("Could not prepare a progress photo.", error);
      skipped = true;
    }
  }
  if (additions.length > 0) {
    const previous = data.photos;
    data.photos = [...additions, ...previous];
    if (saveData()) {
      showAllProgressPhotos = false;
      renderProgressPhotos();
      showToast(`${additions.length} ${additions.length === 1 ? "photo" : "photos"} added to your gallery.`);
    } else {
      data.photos = previous;
    }
  }
  if (skipped) showToast("Some photos were skipped. Use readable image files under 10 MB.");
}

function updatePhotoComparePreviews() {
  const photosById = new Map(data.photos.map((photo) => [photo.id, photo]));
  const earlier = photosById.get(document.querySelector("#compare-older").value);
  const recent = photosById.get(document.querySelector("#compare-newer").value);
  if (earlier) document.querySelector("#compare-older-preview").src = earlier.dataUrl;
  if (recent) document.querySelector("#compare-newer-preview").src = recent.dataUrl;
}

function openPhotoCompareDialog() {
  if (data.photos.length < 2) {
    showToast("Add at least two progress photos to compare.");
    return;
  }
  const sorted = [...data.photos].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  const options = sorted.map((photo) => {
    const option = document.createElement("option");
    option.value = photo.id;
    option.textContent = formatPhotoDate(photo.date);
    return option;
  });
  const earlier = document.querySelector("#compare-older");
  const recent = document.querySelector("#compare-newer");
  earlier.replaceChildren(...options.map((option) => option.cloneNode(true)));
  recent.replaceChildren(...options.map((option) => option.cloneNode(true)));
  earlier.value = sorted[0].id;
  recent.value = sorted[sorted.length - 1].id;
  updatePhotoComparePreviews();
  document.querySelector("#photo-compare-dialog").showModal();
}

const workoutDialog = document.querySelector("#workout-dialog");
const goalDialog = document.querySelector("#goal-dialog");
const stepsDialog = document.querySelector("#steps-dialog");
const scheduleDialog = document.querySelector("#schedule-dialog");
const alarmDialog = document.querySelector("#alarm-dialog");
const profileDialog = document.querySelector("#profile-dialog");
const sleepLogDialog = document.querySelector("#sleep-log-dialog");
const photoCompareDialog = document.querySelector("#photo-compare-dialog");
const mealDialog = document.querySelector("#meal-dialog");

function openWorkoutDialog() {
  document.querySelector("#form-error").textContent = "";
  document.querySelector("#workout-date").value = localDateKey(new Date());
  workoutDialog.showModal();
}

function openGoalDialog() {
  document.querySelector("#weekly-goal").value = data.weeklyGoal;
  goalDialog.showModal();
}

function openScheduleDialog(program) {
  selectedProgram = program || null;
  resetScheduleForm(selectedProgram);
  scheduleDialog.showModal();
}

function getScheduleDefaults(type) {
  const program = Object.values(workoutPrograms).find((candidate) => candidate.title === type);
  if (program) {
    return { difficulty: program.difficulty, duration: program.duration, program: program.title };
  }
  if (type === "Upperbody Workout") {
    return { difficulty: "Beginner", duration: 30, program: type };
  }
  return { difficulty: "Beginner", duration: 30, program: "" };
}

function updateScheduleHours(period, preferredHour) {
  const select = document.querySelector("#schedule-hour");
  const hours = period === "AM"
    ? [6, 7, 8, 9, 10, 11]
    : [12, 1, 2, 3, 4, 5, 6, 7, 8];
  select.replaceChildren(...hours.map((hour) => {
    const option = document.createElement("option");
    option.value = String(hour);
    option.textContent = String(hour);
    return option;
  }));
  select.value = hours.includes(Number(preferredHour)) ? String(preferredHour) : (period === "AM" ? "6" : "12");
  renderScheduleTimePicker();
}

function renderScheduleTimePicker() {
  [
    ["hour", (value) => value],
    ["minute", (value) => String(value).padStart(2, "0")],
    ["period", (value) => value],
  ].forEach(([name, format]) => {
    const select = document.querySelector(`#schedule-${name}`);
    const options = Array.from(select.options);
    const index = select.selectedIndex;
    document.querySelector(`#schedule-${name}-previous`).textContent = index > 0 ? format(options[index - 1].value) : "";
    document.querySelector(`#schedule-${name}-current`).textContent = index >= 0 ? format(options[index].value) : "";
    document.querySelector(`#schedule-${name}-next`).textContent = index >= 0 && index < options.length - 1
      ? format(options[index + 1].value)
      : "";
  });
}

function initializeScheduleTimePicker() {
  const minutes = document.querySelector("#schedule-minute");
  if (!minutes.options.length) {
    minutes.replaceChildren(...Array.from({ length: 60 }, (_, minute) => {
      const option = document.createElement("option");
      option.value = String(minute).padStart(2, "0");
      option.textContent = option.value;
      return option;
    }));
  }
  renderScheduleTimePicker();
}

function renderScheduleDate() {
  const date = document.querySelector("#schedule-date").value;
  if (!date) return;
  document.querySelector("#schedule-date-display").textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function resetScheduleForm(program) {
  const form = document.querySelector("#schedule-form");
  form.reset();
  initializeScheduleTimePicker();
  document.querySelector("#schedule-date").value = localDateKey(selectedScheduleDate);
  renderScheduleDate();
  document.querySelector("#schedule-period").value = "PM";
  updateScheduleHours("PM", "3");
  document.querySelector("#schedule-minute").value = "30";
  document.querySelector("#schedule-type").value = program ? program.title : "Upperbody Workout";
  const defaults = getScheduleDefaults(document.querySelector("#schedule-type").value);
  document.querySelector("#schedule-difficulty").value = program ? program.difficulty : defaults.difficulty;
  document.querySelector("#schedule-duration").value = String(program ? program.duration : defaults.duration);
  document.querySelector("#schedule-repetitions").value = "12";
  document.querySelector("#schedule-weight").value = "0";
  renderScheduleTimePicker();
  document.querySelector("#schedule-more-menu").hidden = true;
  document.querySelector("#schedule-more-toggle").setAttribute("aria-expanded", "false");
}

function openMealDialog(category) {
  const form = document.querySelector("#meal-form");
  form.reset();
  form.elements.category.value = category || "Breakfast";
  form.elements.time.value = "08:00";
  document.querySelector("#meal-calories").value = "200";
  document.querySelector("#meal-protein").value = "10";
  document.querySelector("#meal-carbs").value = "25";
  document.querySelector("#meal-fat").value = "8";
  mealDialog.showModal();
}

function openPlannerMealDialog(category) {
  selectedMealDate = new Date();
  openMealDialog(category);
}

function openWorkoutDetail(programId) {
  selectedWorkoutProgramId = workoutPrograms[programId] ? programId : "fullbody";
  renderWorkoutDetail();
  changeView("workout-detail");
}

function openExerciseDetail(name) {
  selectedExerciseName = exerciseLibrary[name] ? name : "Jumping Jack";
  exerciseDescriptionExpanded = false;
  renderExerciseDetail();
  changeView("exercise-detail");
}

function openAlarmDialog() {
  document.querySelector("#alarm-error").textContent = "";
  alarmDialog.showModal();
}

function openProfileDialog() {
  const form = document.querySelector("#profile-form");
  form.elements.firstName.value = data.profile.firstName;
  form.elements.lastName.value = data.profile.lastName;
  form.elements.email.value = data.profile.email;
  form.elements.height.value = data.profile.height;
  form.elements.weight.value = data.profile.weight;
  form.elements.age.value = data.profile.age;
  profileDialog.showModal();
}

function openSleepLogDialog() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const date = localDateKey(yesterday);
  const log = data.sleepLogs.find((entry) => entry.date === date);
  document.querySelector("#sleep-log-date").value = date;
  document.querySelector("#sleep-log-hours").value = log ? log.hours : 8;
  document.querySelector("#sleep-log-minutes").value = log ? log.minutes : 0;
  document.querySelector("#sleep-log-error").textContent = "";
  sleepLogDialog.showModal();
}

function showStartSlide(index) {
  const slides = document.querySelectorAll("[data-start-slide]");
  if (!Number.isInteger(index) || index < 0 || index >= slides.length) return;
  slides.forEach((slide, slideIndex) => {
    slide.classList.toggle("active", slideIndex === index);
  });
  document.querySelector(".start-card").dataset.activeSlide = String(index);
}

function changeView(view) {
  const section = document.querySelector(`[data-section="${view}"]`);
  if (!section) return;
  document.body.dataset.view = view;
  document.querySelectorAll(".page-section").forEach((element) => element.classList.remove("active-section"));
  section.classList.add("active-section");
  document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.view === view));
  document.querySelector("#page-name").textContent = pageLabel(view);
  window.location.hash = view;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
}).format(new Date());

document.querySelectorAll("[data-view]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    changeView(link.dataset.view);
  });
});
document.querySelectorAll("[data-view-link]").forEach((link) => {
  link.addEventListener("click", () => changeView(link.dataset.viewLink));
});
document.querySelector("#open-profile").addEventListener("click", () => changeView("profile"));
document.querySelector("#edit-profile").addEventListener("click", openProfileDialog);
document.querySelector("#close-profile-dialog").addEventListener("click", () => profileDialog.close());
document.querySelectorAll("[data-profile-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const actions = {
      "personal-data": openProfileDialog,
      achievement: () => changeView("goals"),
      "activity-history": () => changeView("activity"),
      "workout-progress": () => changeView("schedule"),
      contact: () => showToast("Contact support isn't connected in this demo."),
      privacy: () => showToast("Your profile details stay on this device."),
      settings: () => showToast("Profile settings aren't available in this demo."),
    };
    actions[button.dataset.profileAction]();
  });
});
document.querySelector("#profile-notifications").addEventListener("change", (event) => {
  const previous = data.profile.notifications;
  data.profile.notifications = event.currentTarget.checked;
  if (!saveData()) {
    data.profile.notifications = previous;
    event.currentTarget.checked = previous;
  }
});
document.querySelectorAll("[data-open-workout]").forEach((button) => button.addEventListener("click", openWorkoutDialog));
document.querySelector("#open-workout").addEventListener("click", openWorkoutDialog);
document.querySelector("#empty-log-workout").addEventListener("click", openWorkoutDialog);
document.querySelector("#add-water").addEventListener("click", addWater);
document.querySelectorAll("[data-add-water]").forEach((button) => button.addEventListener("click", addWater));
document.querySelector("#edit-goal").addEventListener("click", openGoalDialog);
document.querySelector("#goals-edit-button").addEventListener("click", openGoalDialog);
document.querySelector("#close-dialog").addEventListener("click", () => workoutDialog.close());
document.querySelector("#close-goal-dialog").addEventListener("click", () => goalDialog.close());
document.querySelector("#open-steps").addEventListener("click", () => stepsDialog.showModal());
document.querySelector("#close-steps-dialog").addEventListener("click", () => stepsDialog.close());
document.querySelector("#close-schedule-dialog").addEventListener("click", () => scheduleDialog.close());
document.querySelector("#schedule-date").addEventListener("change", renderScheduleDate);
document.querySelector("#schedule-period").addEventListener("change", (event) => {
  updateScheduleHours(event.currentTarget.value, document.querySelector("#schedule-hour").value);
});
document.querySelector("#schedule-hour").addEventListener("change", renderScheduleTimePicker);
document.querySelector("#schedule-minute").addEventListener("change", renderScheduleTimePicker);
document.querySelector("#schedule-type").addEventListener("change", (event) => {
  selectedProgram = null;
  const defaults = getScheduleDefaults(event.currentTarget.value);
  document.querySelector("#schedule-difficulty").value = defaults.difficulty;
  document.querySelector("#schedule-duration").value = String(defaults.duration);
});
document.querySelector("#schedule-more-toggle").addEventListener("click", () => {
  const menu = document.querySelector("#schedule-more-menu");
  menu.hidden = !menu.hidden;
  document.querySelector("#schedule-more-toggle").setAttribute("aria-expanded", String(!menu.hidden));
});
document.querySelector("#reset-schedule-details").addEventListener("click", () => {
  selectedProgram = null;
  resetScheduleForm(null);
});
document.querySelector("#open-alarm").addEventListener("click", openAlarmDialog);
document.querySelector("#close-alarm-dialog").addEventListener("click", () => alarmDialog.close());
document.querySelectorAll("[data-open-alarm]").forEach((button) => button.addEventListener("click", openAlarmDialog));
document.querySelectorAll("[data-open-sleep-log]").forEach((button) => button.addEventListener("click", openSleepLogDialog));
document.querySelector("#close-sleep-log").addEventListener("click", () => sleepLogDialog.close());
document.querySelector("#sleep-log-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const date = String(values.get("date"));
  const hours = Number(values.get("hours"));
  const minutes = Number(values.get("minutes"));
  const total = hours * 60 + minutes;
  const error = document.querySelector("#sleep-log-error");
  if (!date || Number.isNaN(new Date(`${date}T00:00:00`).getTime()) || date > localDateKey(new Date())
    || !Number.isInteger(hours) || hours < 0 || hours > 23
    || !Number.isInteger(minutes) || minutes < 0 || minutes > 59 || total <= 0) {
    error.textContent = "Enter a past or current date and a valid sleep duration.";
    return;
  }
  error.textContent = "";
  const previous = data.sleepLogs;
  data.sleepLogs = [...previous.filter((log) => log.date !== date), { date, hours, minutes }];
  if (saveData()) {
    sleepLogDialog.close();
    renderSleepTracker();
    form.reset();
    showToast("Sleep entry saved.");
  } else {
    data.sleepLogs = previous;
  }
});
document.querySelectorAll("[data-upload-photo]").forEach((button) => {
  button.addEventListener("click", () => document.querySelector("#photo-upload-input").click());
});
document.querySelector("#photo-upload-input").addEventListener("change", async (event) => {
  const input = event.currentTarget;
  await addProgressPhotos(input.files);
  input.value = "";
});
document.querySelector("#dismiss-photo-reminder").addEventListener("click", () => {
  const previous = data.photoReminderDismissed;
  data.photoReminderDismissed = true;
  if (saveData()) renderProgressPhotos();
  else data.photoReminderDismissed = previous;
});
document.querySelector("#photo-learn-more").addEventListener("click", () => {
  showToast("Take photos in similar lighting and poses to compare your progress.");
});
document.querySelector("#compare-photos").addEventListener("click", openPhotoCompareDialog);
document.querySelector("#close-photo-compare").addEventListener("click", () => photoCompareDialog.close());
document.querySelector("#compare-older").addEventListener("change", updatePhotoComparePreviews);
document.querySelector("#compare-newer").addEventListener("change", updatePhotoComparePreviews);
document.querySelector("#show-photo-result").addEventListener("click", () => {
  const earlierId = document.querySelector("#compare-older").value;
  const recentId = document.querySelector("#compare-newer").value;
  if (!earlierId || !recentId || earlierId === recentId) {
    showToast("Choose two different photos to compare.");
    return;
  }
  selectedPhotoResultIds = [earlierId, recentId];
  selectedResultTab = "photo";
  photoCompareDialog.close();
  renderProgressResult();
  changeView("progress-result");
});
document.querySelector("#result-photo-tab").addEventListener("click", () => {
  selectedResultTab = "photo";
  renderProgressResult();
});
document.querySelector("#result-statistics-tab").addEventListener("click", () => {
  selectedResultTab = "statistics";
  renderProgressResult();
});
document.querySelector("#share-progress-result").addEventListener("click", () => {
  if (typeof navigator.share !== "function") {
    showToast("Sharing isn't available in this browser.");
    return;
  }
  navigator.share({ title: "My FitHub progress", text: "Check out my fitness progress." })
    .catch((error) => {
      if (error.name !== "AbortError") {
        console.error("Could not share FitHub progress.", error);
        showToast("Couldn't share your progress.");
      }
    });
});
document.querySelector("#progress-result-more").addEventListener("click", () => {
  showToast("Your progress photos are saved privately on this device.");
});
document.querySelector("#photo-see-more").addEventListener("click", () => {
  showAllProgressPhotos = !showAllProgressPhotos;
  renderProgressPhotos();
});
document.querySelector("#sleep-learn-more").addEventListener("click", () => {
  showToast("Most adults do best with 7–9 hours of sleep.");
});
document.querySelector("#open-schedule").addEventListener("click", () => openScheduleDialog());
document.querySelectorAll("[data-open-schedule]").forEach((button) => button.addEventListener("click", () => openScheduleDialog()));
document.querySelectorAll("[data-workout-program]").forEach((button) => {
  button.addEventListener("click", () => openWorkoutDetail(button.dataset.workoutProgram));
});
document.querySelectorAll("[data-meal-open]").forEach((button) => button.addEventListener("click", () => openMealDialog()));
document.querySelector("#open-meal-dialog").addEventListener("click", () => openMealDialog());
document.querySelector("#close-meal-dialog").addEventListener("click", () => mealDialog.close());
document.querySelector("#meal-prev-week").addEventListener("click", () => {
  selectedMealDate = new Date(selectedMealDate.getTime() - 7 * DAY_MS);
  renderMealSchedule();
});
document.querySelector("#meal-next-week").addEventListener("click", () => {
  selectedMealDate = new Date(selectedMealDate.getTime() + 7 * DAY_MS);
  renderMealSchedule();
});
document.querySelector("#meal-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const meal = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: localDateKey(selectedMealDate),
    category: String(values.get("category")),
    name: String(values.get("name")).trim(),
    time: String(values.get("time")),
    calories: Number(values.get("calories")),
    protein: Number(values.get("protein")),
    carbs: Number(values.get("carbs")),
    fat: Number(values.get("fat")),
    icon: "🍽",
  };
  if (!meal.name || !meal.time || !["Breakfast", "Lunch", "Snacks", "Dinner"].includes(meal.category)
    || !Number.isInteger(meal.calories) || meal.calories < 0 || meal.calories > 5000
    || !Number.isInteger(meal.protein) || meal.protein < 0 || meal.protein > 500
    || !Number.isInteger(meal.carbs) || meal.carbs < 0 || meal.carbs > 1000
    || !Number.isInteger(meal.fat) || meal.fat < 0 || meal.fat > 500) {
    showToast("Check the meal details and try again.");
    return;
  }
  data.meals.push(meal);
  if (saveData()) {
    mealDialog.close();
    form.reset();
    renderMealSchedule();
    renderMealPlanner();
    showToast("Meal added to your schedule.");
  } else {
    data.meals.pop();
  }
});
document.querySelector("#meal-planner-period").addEventListener("change", (event) => {
  selectedPlannerPeriod = event.currentTarget.value === "month" ? "month" : "week";
  renderMealPlanner();
});
document.querySelector("#planner-meal-category").addEventListener("change", (event) => {
  selectedPlannerCategory = event.currentTarget.value;
  renderMealPlanner();
});
document.querySelector("#planner-add-meal").addEventListener("click", () => openPlannerMealDialog(selectedPlannerCategory));
document.querySelector("#planner-open-schedule").addEventListener("click", () => {
  selectedMealDate = new Date();
  renderMealSchedule();
  changeView("meal-schedule");
});
document.querySelector("#open-blueberry-recipe").addEventListener("click", () => {
  recipeDescriptionExpanded = false;
  renderRecipeDetail();
  changeView("recipe-detail");
});
document.querySelector("#recipe-read-more").addEventListener("click", () => {
  recipeDescriptionExpanded = !recipeDescriptionExpanded;
  renderRecipeDetail();
});
document.querySelector("#toggle-recipe-favorite").addEventListener("click", () => {
  const previous = data.favoriteRecipes;
  data.favoriteRecipes = previous.includes("blueberry-pancake")
    ? previous.filter((recipe) => recipe !== "blueberry-pancake")
    : [...previous, "blueberry-pancake"];
  if (saveData()) renderRecipeDetail();
  else data.favoriteRecipes = previous;
});
document.querySelector("#add-recipe-to-meals").addEventListener("click", () => {
  selectedMealDate = new Date();
  data.meals.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: localDateKey(selectedMealDate),
    category: "Breakfast",
    name: "Blueberry Pancake",
    time: "08:00",
    calories: 180,
    protein: 13,
    carbs: 23,
    fat: 4,
    icon: "🥞",
  });
  if (saveData()) {
    renderMealSchedule();
    renderMealPlanner();
    changeView("meal-schedule");
    showToast("Blueberry Pancake added to your meal schedule.");
  } else {
    data.meals.pop();
  }
});
document.querySelector("#notification-menu-toggle").addEventListener("click", () => {
  const menu = document.querySelector("#notification-menu");
  menu.hidden = !menu.hidden;
  document.querySelector("#notification-menu-toggle").setAttribute("aria-expanded", String(!menu.hidden));
});
document.querySelector("#mark-notifications-read").addEventListener("click", () => {
  updateNotifications(data.notifications.map((notification) => ({ ...notification, read: true })));
  document.querySelector("#notification-menu").hidden = true;
  document.querySelector("#notification-menu-toggle").setAttribute("aria-expanded", "false");
});
document.querySelector("#clear-notifications").addEventListener("click", () => {
  updateNotifications([]);
  document.querySelector("#notification-menu").hidden = true;
  document.querySelector("#notification-menu-toggle").setAttribute("aria-expanded", "false");
});
document.querySelector("#toggle-workout-favorite").addEventListener("click", () => {
  const previous = data.favoritePrograms;
  data.favoritePrograms = previous.includes(selectedWorkoutProgramId)
    ? previous.filter((id) => id !== selectedWorkoutProgramId)
    : [...previous, selectedWorkoutProgramId];
  if (saveData()) renderWorkoutDetail();
  else data.favoritePrograms = previous;
});
document.querySelector("#schedule-detail-workout").addEventListener("click", () => {
  openScheduleDialog(workoutPrograms[selectedWorkoutProgramId]);
});
document.querySelector("#schedule-detail-button").addEventListener("click", () => {
  openScheduleDialog(workoutPrograms[selectedWorkoutProgramId]);
});
document.querySelector("#finish-workout").addEventListener("click", finishWorkout);
document.querySelector("#workout-complete-home").addEventListener("click", () => changeView("overview"));
document.querySelector("#workout-difficulty").addEventListener("click", () => {
  showToast("Choose a comfortable pace and take breaks whenever you need.");
});
document.querySelector("#exercise-read-more").addEventListener("click", () => {
  exerciseDescriptionExpanded = !exerciseDescriptionExpanded;
  renderExerciseDetail();
});
document.querySelector("#play-exercise-preview").addEventListener("click", () => {
  showToast("Exercise video preview is not available in this demo.");
});
document.querySelector("#repetition-minus").addEventListener("click", () => {
  selectedRepetitions = Math.max(1, selectedRepetitions - 1);
  renderRepetitionPicker();
});
document.querySelector("#repetition-plus").addEventListener("click", () => {
  selectedRepetitions = Math.min(500, selectedRepetitions + 1);
  renderRepetitionPicker();
});
document.querySelector("#save-exercise-plan").addEventListener("click", () => {
  const previous = data.exerciseRepetitions;
  data.exerciseRepetitions = { ...previous, [selectedExerciseName]: selectedRepetitions };
  if (saveData()) showToast(`${selectedRepetitions} ${selectedExerciseName} repetitions saved.`);
  else data.exerciseRepetitions = previous;
});
document.querySelector("#schedule-prev").addEventListener("click", () => {
  selectedScheduleDate = new Date(selectedScheduleDate.getTime() - 7 * DAY_MS);
  renderSchedule();
});
document.querySelector("#schedule-next").addEventListener("click", () => {
  selectedScheduleDate = new Date(selectedScheduleDate.getTime() + 7 * DAY_MS);
  renderSchedule();
});
document.querySelector("#schedule-today").addEventListener("click", () => {
  selectedScheduleDate = new Date();
  renderSchedule();
});
document.querySelectorAll("[data-next-slide]").forEach((button) => {
  button.addEventListener("click", () => showStartSlide(Number(button.dataset.nextSlide)));
});
document.querySelector("#goal-previous").addEventListener("click", () => {
  selectedGoalIndex = (selectedGoalIndex + fitnessGoals.length - 1) % fitnessGoals.length;
  renderGoalSelection();
});
document.querySelector("#goal-next").addEventListener("click", () => {
  selectedGoalIndex = (selectedGoalIndex + 1) % fitnessGoals.length;
  renderGoalSelection();
});
document.querySelector("#confirm-goal").addEventListener("click", () => {
  const previousGoal = data.fitnessGoal;
  data.fitnessGoal = fitnessGoals[selectedGoalIndex].id;
  if (!saveData()) {
    data.fitnessGoal = previousGoal;
    renderGoal();
    return;
  }
  renderGoal();
  showStartSlide(4);
});

document.querySelector("#register-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const firstName = String(values.get("firstName")).trim();
  const lastName = String(values.get("lastName")).trim();
  const email = String(values.get("email")).trim();
  const error = document.querySelector("#register-error");
  if (!firstName || !lastName || !email || String(values.get("password")).length < 8) {
    error.textContent = "Enter your name, a valid email, and a password of at least 8 characters.";
    return;
  }
  error.textContent = "";
  const previousProfile = { ...data.profile };
  data.profile.firstName = firstName;
  data.profile.lastName = lastName;
  data.profile.email = email;
  data.profile.profileCompleted = false;
  if (!saveData()) {
    data.profile = previousProfile;
    return;
  }
  form.reset();
  showStartSlide(7);
});
document.querySelector("#complete-profile-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const gender = String(values.get("gender"));
  const dateOfBirth = String(values.get("dateOfBirth"));
  const birthDate = new Date(`${dateOfBirth}T00:00:00`);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  if (today.getMonth() < birthDate.getMonth()
    || (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) age -= 1;
  const updatedProfile = {
    ...data.profile,
    gender,
    dateOfBirth,
    profileCompleted: true,
    height: Number(values.get("height")),
    weight: Number(values.get("weight")),
    age,
  };
  const error = document.querySelector("#complete-profile-error");
  if (!gender || Number.isNaN(birthDate.getTime()) || dateOfBirth > localDateKey(today)
    || !Number.isFinite(updatedProfile.height) || !Number.isFinite(updatedProfile.weight)
    || !Number.isInteger(updatedProfile.age) || updatedProfile.age < 0) {
    error.textContent = "Check your profile details and try again.";
    return;
  }
  error.textContent = "";
  const previousProfile = data.profile;
  data.profile = updatedProfile;
  if (!saveData()) {
    data.profile = previousProfile;
    return;
  }
  renderProfile();
  form.reset();
  document.body.classList.remove("show-start");
  changeView("overview");
});
document.querySelector("#toggle-password").addEventListener("click", (event) => {
  const password = document.querySelector("#register-password");
  const showPassword = password.type === "password";
  password.type = showPassword ? "text" : "password";
  event.currentTarget.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
});
document.querySelector("#login-from-start").addEventListener("click", () => {
  document.querySelector("#login-error").textContent = "";
  showStartSlide(8);
});
document.querySelector("#signup-from-login").addEventListener("click", () => showStartSlide(6));
document.querySelector("#toggle-login-password").addEventListener("click", (event) => {
  const password = document.querySelector("#login-password");
  const showPassword = password.type === "password";
  password.type = showPassword ? "text" : "password";
  event.currentTarget.setAttribute("aria-label", showPassword ? "Hide password" : "Show password");
});
document.querySelector("#forgot-password").addEventListener("click", () => {
  showToast("Password recovery is not available in this demo.");
});
document.querySelector("#login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const email = String(new FormData(form).get("email")).trim();
  const error = document.querySelector("#login-error");
  if (!data.profile.email || email.toLowerCase() !== data.profile.email.toLowerCase()) {
    error.textContent = "No local profile matches this email. Register an account on this device first.";
    return;
  }
  error.textContent = "";
  if (!data.profile.profileCompleted) {
    showStartSlide(7);
    return;
  }
  document.body.classList.remove("show-start");
  changeView("overview");
});
document.querySelector("#google-register").addEventListener("click", () => showToast("Google sign-in is not connected in this demo."));
document.querySelector("#facebook-register").addEventListener("click", () => showToast("Facebook sign-in is not connected in this demo."));
document.querySelector("#google-login").addEventListener("click", () => showToast("Google sign-in is not connected in this demo."));
document.querySelector("#facebook-login").addEventListener("click", () => showToast("Facebook sign-in is not connected in this demo."));
document.querySelector("#privacy-link").addEventListener("click", (event) => {
  event.preventDefault();
  showToast("Your account information is stored only in this browser.");
});
document.querySelector("#terms-link").addEventListener("click", (event) => {
  event.preventDefault();
  showToast("This demo does not connect to a real account service.");
});

document.querySelector("#profile-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const updatedProfile = {
    ...data.profile,
    firstName: String(values.get("firstName")).trim(),
    lastName: String(values.get("lastName")).trim(),
    email: String(values.get("email")).trim(),
    height: Number(values.get("height")),
    weight: Number(values.get("weight")),
    age: Number(values.get("age")),
  };
  if (!updatedProfile.firstName || !updatedProfile.lastName || !updatedProfile.email
    || !Number.isFinite(updatedProfile.height) || !Number.isFinite(updatedProfile.weight) || !Number.isInteger(updatedProfile.age)) {
    showToast("Check your profile details and try again.");
    return;
  }
  const previousProfile = data.profile;
  data.profile = updatedProfile;
  if (saveData()) {
    profileDialog.close();
    renderProfile();
    showToast("Profile updated.");
  } else {
    data.profile = previousProfile;
  }
});

document.querySelector("#workout-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const workout = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: String(formData.get("type")),
    duration: Number(formData.get("duration")),
    calories: Number(formData.get("calories")),
    date: String(formData.get("date")),
    createdAt: Date.now(),
  };
  if (!workout.type || !workout.date || !Number.isInteger(workout.duration) || workout.duration < 1 || workout.duration > 600 || !Number.isInteger(workout.calories) || workout.calories < 0 || workout.calories > 9999) {
    document.querySelector("#form-error").textContent = "Please enter a valid activity, duration, calories, and date.";
    return;
  }
  data.workouts.push(workout);
  if (saveData()) {
    form.reset();
    workoutDialog.close();
    render();
    showToast("Workout saved. Nice work showing up!");
  } else {
    data.workouts.pop();
  }
});

document.querySelector("#goal-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const goal = Number(new FormData(event.currentTarget).get("goal"));
  if (!Number.isInteger(goal) || goal < 1 || goal > 3000) return;
  const previousGoal = data.weeklyGoal;
  data.weeklyGoal = goal;
  if (saveData()) {
    goalDialog.close();
    renderGoal();
    showToast("Your weekly goal has been updated.");
  } else {
    data.weeklyGoal = previousGoal;
  }
});

document.querySelector("#steps-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const steps = Number(new FormData(event.currentTarget).get("steps"));
  if (!Number.isInteger(steps) || steps < 1 || steps > 100000) return;
  const today = localDateKey(new Date());
  const previous = Number(data.steps[today] || 0);
  data.steps[today] = previous + steps;
  if (saveData()) {
    event.currentTarget.reset();
    stepsDialog.close();
    renderSteps();
    showToast(`${steps.toLocaleString()} steps added.`);
  } else {
    data.steps[today] = previous;
  }
});

document.querySelector("#alarm-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const repeatDays = formData.getAll("repeatDay").map(String);
  const error = document.querySelector("#alarm-error");
  if (repeatDays.length === 0) {
    error.textContent = "Choose at least one day for this reminder.";
    return;
  }
  error.textContent = "";
  const alarm = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    bedtime: String(formData.get("bedtime")),
    sleepHours: Number(formData.get("sleepHours")),
    repeatDays,
    vibrate: formData.get("vibrate") === "on",
    enabled: true,
  };
  data.alarms.push(alarm);
  if (saveData()) {
    form.reset();
    alarmDialog.close();
    selectedSleepDate = new Date();
    renderAlarms();
    renderSleepTracker();
    showToast("Bedtime reminder saved.");
  } else {
    data.alarms.pop();
  }
});

document.querySelector("#schedule-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const formData = new FormData(form);
  const type = String(formData.get("type"));
  const hour12 = Number(formData.get("hour"));
  const period = String(formData.get("period"));
  const hour24 = period === "PM" ? (hour12 % 12) + 12 : hour12 % 12;
  const time = `${String(hour24).padStart(2, "0")}:${String(formData.get("minute")).padStart(2, "0")}`;
  const difficulty = String(formData.get("difficulty"));
  const repetitions = Number(formData.get("repetitions"));
  const weight = Number(formData.get("weight"));
  const defaults = getScheduleDefaults(type);
  const workout = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    date: String(formData.get("date")),
    time,
    duration: Number(formData.get("duration")),
    difficulty,
    repetitions,
    weight,
    ...(defaults.program ? { program: defaults.program } : {}),
  };
  if (!workout.date || !Number.isInteger(hour12) || !["AM", "PM"].includes(period)
    || !/^\d{2}$/.test(String(formData.get("minute")))
    || !Number.isInteger(workout.duration) || workout.duration < 1 || workout.duration > 600
    || !["Beginner", "Intermediate", "Advanced"].includes(difficulty)
    || !Number.isInteger(repetitions) || repetitions < 1 || repetitions > 300
    || !Number.isFinite(weight) || weight < 0 || weight > 500
    || hour24 < 6 || hour24 > 20) {
    showToast("Check the workout details and choose a time between 6 AM and 8 PM.");
    return;
  }
  data.scheduledWorkouts.push(workout);
  if (saveData()) {
    selectedScheduleDate = new Date(`${workout.date}T00:00:00`);
    form.reset();
    scheduleDialog.close();
    selectedProgram = null;
    renderSchedule();
    renderWorkoutTracker();
    showToast("Workout added to your schedule.");
  } else {
    data.scheduledWorkouts.pop();
  }
});

document.querySelector("#chart-period").addEventListener("change", (event) => {
  renderChart();
});

window.addEventListener("hashchange", () => {
  const requested = window.location.hash.slice(1);
  if (requested && document.querySelector(`[data-section="${requested}"]`)) {
    const section = document.querySelector(`[data-section="${requested}"]`);
    document.body.dataset.view = requested;
    document.querySelectorAll(".page-section").forEach((element) => element.classList.remove("active-section"));
    section.classList.add("active-section");
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.view === requested));
      document.querySelector("#page-name").textContent = pageLabel(requested);
  }
});

const initialView = window.location.hash.slice(1);
if (initialView && document.querySelector(`[data-section="${initialView}"]`)) {
  const section = document.querySelector(`[data-section="${initialView}"]`);
  document.body.dataset.view = initialView;
  document.querySelectorAll(".page-section").forEach((element) => element.classList.remove("active-section"));
  section.classList.add("active-section");
  document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.view === initialView));
  document.querySelector("#page-name").textContent = pageLabel(initialView);
}
try {
  if (data.profile.email && data.profile.profileCompleted) {
    document.body.classList.remove("show-start");
  } else if (data.profile.email) {
    showStartSlide(7);
  }
} catch (error) {
  console.error("Could not load FitHub onboarding status.", error);
}
render();
