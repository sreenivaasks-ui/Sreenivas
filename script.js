const STORAGE_KEY = 'taskflow.tasks.v1';
const taskList = document.getElementById('taskList');
const dialog = document.getElementById('taskDialog');
const form = document.getElementById('taskForm');
let tasks = loadTasks();
let currentFilter = 'all';
let editingId = null;

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}
function saveTasks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
function makeId() { return window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`; }
function escapeHtml(value='') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function formatDate(value) {
  if (!value) return '';
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
}
function render() {
  const query = document.getElementById('searchInput').value.trim().toLowerCase();
  const sort = document.getElementById('sortSelect').value;
  const visible = tasks.filter(task => {
    const matchesFilter = currentFilter === 'all' || (currentFilter === 'pending' && !task.completed) || (currentFilter === 'completed' && task.completed);
    const matchesQuery = `${task.title} ${task.description || ''}`.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });
  visible.sort((a,b) => {
    if (sort === 'due') return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
    if (sort === 'priority') return ({high:0,medium:1,low:2}[a.priority] ?? 1) - ({high:0,medium:1,low:2}[b.priority] ?? 1);
    return b.createdAt - a.createdAt;
  });
  taskList.innerHTML = visible.length ? visible.map(task => {
    const overdue = task.dueDate && task.dueDate < new Date().toISOString().slice(0,10) && !task.completed;
    return `<article class="task-row ${task.completed ? 'is-complete' : ''}">
      <input class="task-check" type="checkbox" data-action="toggle" data-id="${escapeHtml(task.id)}" ${task.completed ? 'checked' : ''} aria-label="Mark ${escapeHtml(task.title)} complete">
      <div class="task-main"><div class="task-title">${escapeHtml(task.title)}</div>${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
      <div class="task-meta"><span class="priority ${escapeHtml(task.priority)}">${escapeHtml(task.priority)} priority</span>${task.dueDate ? `<span class="due-date ${overdue ? 'overdue' : ''}">${overdue ? 'Overdue · ' : 'Due · '}${formatDate(task.dueDate)}</span>` : ''}</div></div>
      <div class="task-actions"><button class="icon-btn" data-action="edit" data-id="${escapeHtml(task.id)}" aria-label="Edit task">✎</button><button class="icon-btn" data-action="delete" data-id="${escapeHtml(task.id)}" aria-label="Delete task">×</button></div>
    </article>`;
  }).join('') : `<div class="empty-state"><div class="empty-icon">✦</div><strong>${query ? 'No matching tasks' : currentFilter === 'completed' ? 'No completed tasks yet' : currentFilter === 'pending' ? 'You’re all caught up!' : 'Nothing on your list yet'}</strong><p>${query ? 'Try a different search term.' : 'Add a task to get your day moving.'}</p></div>`;
  const completed = tasks.filter(t => t.completed).length;
  document.getElementById('totalStat').textContent = tasks.length;
  document.getElementById('pendingStat').textContent = tasks.length - completed;
  document.getElementById('completedStat').textContent = completed;
  document.getElementById('allCount').textContent = tasks.length;
  document.getElementById('resultCount').textContent = `${visible.length} ${visible.length === 1 ? 'task' : 'tasks'}`;
  document.querySelectorAll('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.filter === currentFilter));
}
function openDialog(task=null) {
  editingId = task?.id || null;
  form.reset();
  document.getElementById('dialogTitle').textContent = task ? 'Edit task' : 'Create a task';
  document.getElementById('taskTitle').value = task?.title || '';
  document.getElementById('taskDescription').value = task?.description || '';
  document.getElementById('taskPriority').value = task?.priority || 'medium';
  document.getElementById('taskDueDate').value = task?.dueDate || '';
  dialog.showModal();
  document.getElementById('taskTitle').focus();
}
document.getElementById('todayLabel').textContent = new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}).toUpperCase();
document.getElementById('addTaskBtn').addEventListener('click', () => openDialog());
document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
document.getElementById('cancelDialog').addEventListener('click', () => dialog.close());
document.getElementById('searchInput').addEventListener('input', render);
document.getElementById('sortSelect').addEventListener('change', render);
document.querySelectorAll('.nav-item').forEach(button => button.addEventListener('click', () => { currentFilter = button.dataset.filter; render(); }));
form.addEventListener('submit', event => {
  event.preventDefault();
  const title = document.getElementById('taskTitle').value.trim();
  if (!title) return;
  const existing = tasks.find(task => task.id === editingId);
  const task = { id: editingId || makeId(), title, description: document.getElementById('taskDescription').value.trim(), priority: document.getElementById('taskPriority').value, dueDate: document.getElementById('taskDueDate').value, completed: existing?.completed || false, createdAt: existing?.createdAt || Date.now() };
  if (existing) tasks = tasks.map(item => item.id === editingId ? task : item);
  else tasks.unshift(task);
  saveTasks(); render(); dialog.close();
});
taskList.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button || button.dataset.action === 'toggle') return;
  const task = tasks.find(item => item.id === button.dataset.id);
  if (!task) return;
  if (button.dataset.action === 'edit') openDialog(task);
  if (button.dataset.action === 'delete' && confirm(`Delete "${task.title}"?`)) {
    tasks = tasks.filter(item => item.id !== task.id); saveTasks(); render();
  }
});
taskList.addEventListener('change', event => {
  if (event.target.dataset.action !== 'toggle') return;
  const id = event.target.dataset.id;
  tasks = tasks.map(task => task.id === id ? {...task, completed:event.target.checked} : task);
  saveTasks(); render();
});
document.getElementById('clearCompletedBtn').addEventListener('click', () => {
  const completedCount = tasks.filter(task => task.completed).length;
  if (!completedCount) return;
  if (confirm(`Remove ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}?`)) {
    tasks = tasks.filter(task => !task.completed); saveTasks(); render();
  }
});
render();
