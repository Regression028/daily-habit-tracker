const form = document.querySelector('#habit-form');
const nameInput = document.querySelector('#habit-name');
const list = document.querySelector('#habit-list');
const summary = document.querySelector('#summary');
const dateLabel = document.querySelector('#date');
const storageKey = 'daily-habit-tracker-habits';
let habits = JSON.parse(localStorage.getItem(storageKey) || '[]').map(habit => ({
  ...habit,
  completedDates: habit.completedDates || (habit.completedOn ? [habit.completedOn] : [])
}));

function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function todayKey() {
  return dateKey(new Date());
}

function streakLength(habit, today) {
  const start = new Date();
  if (!habit.completedDates.includes(today)) start.setDate(start.getDate() - 1);
  let streak = 0;
  while (habit.completedDates.includes(dateKey(start))) {
    streak += 1;
    start.setDate(start.getDate() - 1);
  }
  return streak;
}

function save() {
  localStorage.setItem(storageKey, JSON.stringify(habits));
}

function render() {
  const today = todayKey();
  const completed = habits.filter(habit => habit.completedDates.includes(today)).length;
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 6);
  const weekKeys = new Set(Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return dateKey(date);
  }));
  const weekTotal = habits.reduce((total, habit) => total + habit.completedDates.filter(day => weekKeys.has(day)).length, 0);
  dateLabel.textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  summary.textContent = habits.length ? `${completed} of ${habits.length} completed today · ${weekTotal} check-ins this week` : 'Add a habit to get started.';
  list.replaceChildren(...habits.map(habit => {
    const item = document.createElement('li');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = habit.completedDates.includes(today);
    checkbox.setAttribute('aria-label', `Mark ${habit.name} complete today`);
    checkbox.addEventListener('change', () => {
      habit.completedDates = checkbox.checked
        ? [...new Set([...habit.completedDates, today])]
        : habit.completedDates.filter(day => day !== today);
      save();
      render();
    });
    const label = document.createElement('label');
    label.textContent = habit.name;
    const streak = document.createElement('span');
    streak.className = 'streak';
    streak.textContent = `${streakLength(habit, today)} day streak`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${habit.name}`);
    remove.addEventListener('click', () => {
      habits = habits.filter(entry => entry.id !== habit.id);
      save();
      render();
    });
    item.classList.toggle('done', checkbox.checked);
    item.append(checkbox, label, streak, remove);
    return item;
  }));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;
  habits.push({ id: crypto.randomUUID(), name, completedDates: [] });
  save();
  form.reset();
  nameInput.focus();
  render();
});
render();
