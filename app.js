const form = document.querySelector('#habit-form');
const nameInput = document.querySelector('#habit-name');
const list = document.querySelector('#habit-list');
const summary = document.querySelector('#summary');
const dateLabel = document.querySelector('#date');
const storageKey = 'daily-habit-tracker-habits';
let habits = JSON.parse(localStorage.getItem(storageKey) || '[]');

function todayKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function save() {
  localStorage.setItem(storageKey, JSON.stringify(habits));
}

function render() {
  const today = todayKey();
  const completed = habits.filter(habit => habit.completedOn === today).length;
  dateLabel.textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  summary.textContent = habits.length ? `${completed} of ${habits.length} completed today` : 'Add a habit to get started.';
  list.replaceChildren(...habits.map(habit => {
    const item = document.createElement('li');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = habit.completedOn === today;
    checkbox.setAttribute('aria-label', `Mark ${habit.name} complete today`);
    checkbox.addEventListener('change', () => {
      habit.completedOn = checkbox.checked ? today : null;
      save();
      render();
    });
    const label = document.createElement('label');
    label.textContent = habit.name;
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
    item.append(checkbox, label, remove);
    return item;
  }));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;
  habits.push({ id: crypto.randomUUID(), name, completedOn: null });
  save();
  form.reset();
  nameInput.focus();
  render();
});
render();
