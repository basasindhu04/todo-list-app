const taskInput = document.getElementById('taskInput');
const taskCategory = document.getElementById('taskCategory');
const taskPriority = document.getElementById('taskPriority');
const taskTime = document.getElementById('taskTime');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const focusScore = document.getElementById('focusScore');
const insight = document.getElementById('insight');
const optimizeBtn = document.getElementById('optimizeBtn');
const progressFill = document.getElementById('progressFill');
const todayDate = document.getElementById('todayDate');
const doneCount = document.getElementById('doneCount');
const pendingCount = document.getElementById('pendingCount');
const highCount = document.getElementById('highCount');

const STORAGE_KEY = 'astralife.tasks';
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDate() {
  todayDate.textContent = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function priorityWeight(p) {
  if (p === 'high') return 3;
  if (p === 'medium') return 2;
  return 1;
}

function render() {
  const sorted = [...tasks].sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority));
  taskList.innerHTML = '';

  sorted.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task ${task.done ? 'done' : ''}`;
    li.innerHTML = `
      <input type="checkbox" ${task.done ? 'checked' : ''} aria-label="Toggle complete" />
      <div>
        <div class="title">${task.text}</div>
        <div class="meta">
          <span class="badge">${task.category}</span>
          <span class="badge ${task.priority}">${task.priority.toUpperCase()}</span>
          ${task.time ? `<span class="badge">⏰ ${task.time}</span>` : ''}
        </div>
      </div>
      <button class="remove">Remove</button>
    `;

    li.querySelector('input').addEventListener('change', () => {
      task.done = !task.done;
      save();
      render();
    });
    li.querySelector('.remove').addEventListener('click', () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      save();
      render();
    });

    taskList.appendChild(li);
  });

  const done = tasks.filter(t => t.done).length;
  const pending = tasks.length - done;
  const high = tasks.filter(t => t.priority === 'high' && !t.done).length;

  taskCount.textContent = `${tasks.length} task${tasks.length === 1 ? '' : 's'}`;
  doneCount.textContent = done;
  pendingCount.textContent = pending;
  highCount.textContent = high;
  progressFill.style.width = tasks.length ? `${(done / tasks.length) * 100}%` : '0%';

  const focus = Math.max(0, Math.round((done * 14) + (tasks.length ? (100 / tasks.length) : 0) - (high * 7)));
  focusScore.textContent = `🎯 Focus ${Math.min(100, focus)}%`;

  updateInsight(done, pending, high);
}

function updateInsight(done, pending, high) {
  if (!tasks.length) {
    insight.textContent = 'Add a task and I’ll shape your ideal next move.';
    return;
  }
  if (!pending) {
    insight.textContent = 'Mission complete. Protect this momentum with recovery and reflection.';
    return;
  }

  const next = tasks
    .filter(t => !t.done)
    .sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority))[0];

  const urgencyNote = high > 1
    ? 'You have multiple high-priority missions. Time-block now.'
    : 'Your workload is balanced. Keep steady execution.';

  insight.textContent = `Next best action: ${next.text} (${next.priority.toUpperCase()})${next.time ? ` before ${next.time}` : ''}. ${urgencyNote} Completed ${done}, ${pending} left.`;
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    id: crypto.randomUUID(),
    text,
    category: taskCategory.value,
    priority: taskPriority.value,
    time: taskTime.value,
    done: false
  });

  taskInput.value = '';
  taskTime.value = '';
  save();
  render();
}

addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

optimizeBtn.addEventListener('click', () => {
  const prompts = [
    'Try a 50/10 focus rhythm: 50 minutes deep work, 10 minutes reset.',
    'Batch similar tasks together to reduce decision fatigue.',
    'Do the highest-priority personal task before checking messages.',
    'Protect one hour tonight for relationships or self-care.'
  ];
  insight.textContent = prompts[Math.floor(Math.random() * prompts.length)];
});

formatDate();
render();
