// --- utils & keys
const PROFILE_KEY = 'girly_profile';
function tasksKey(name, date){ return `girly_tasks_${name || 'guest'}_${date}`; }

// --- theme switching
const themeSelect = document.getElementById('themeSelect');
function applyTheme(t){ document.body.classList.remove('theme-girly','theme-calm','theme-glitter');
  if(t === 'calm') document.body.classList.add('theme-calm');
  else if(t === 'glitter') document.body.classList.add('theme-glitter');
  else document.body.classList.add('theme-girly');
}
themeSelect.addEventListener('change', e => { applyTheme(e.target.value); localStorage.setItem('girly_theme', e.target.value); });
// restore theme
applyTheme(localStorage.getItem('girly_theme') || 'girly');

// --- user profile
const saveUserBtn = document.getElementById('saveUserBtn');
const userNameInput = document.getElementById('userName');
const userAgeInput = document.getElementById('userAge');
const userWelcome = document.getElementById('userWelcome');
const plannerTitle = document.getElementById('plannerTitle');

function loadProfile(){
  try{ return JSON.parse(localStorage.getItem(PROFILE_KEY)); }catch(e){return null}
}
function saveProfile(p){ localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); }

function updateUserUI(){
  const p = loadProfile();
  if(p && p.name){
    userWelcome.textContent = `Hello ${p.name}, age ${p.age}!`;
    plannerTitle.textContent = `${p.name}\'s To-Do List ✨`;
    userNameInput.value = p.name; userAgeInput.value = p.age;
  } else {
    userWelcome.textContent = '';
    plannerTitle.textContent = 'Your To-Do List ✨';
  }
}

saveUserBtn.onclick = () => {
  const name = userNameInput.value.trim();
  const age = userAgeInput.value.trim();
  if(!name) return alert('Please enter your name');
  saveProfile({name, age}); updateUserUI(); renderTasks();
};
updateUserUI();

// --- date helpers
const datePicker = document.getElementById('datePicker');
const todayBtn = document.getElementById('todayBtn');
function todayISO(d=new Date()){ return d.toISOString().slice(0,10); }
if(!datePicker.value) datePicker.value = todayISO();
todayBtn.onclick = ()=>{ datePicker.value = todayISO(); renderTasks(); };

// --- tasks logic
const tasksList = document.getElementById('tasksList');
const addTaskBtn = document.getElementById('addTaskBtn');
const newTaskInput = document.getElementById('newTaskInput');
const clearBtn = document.getElementById('clearBtn');

function loadTasks(){
  const p = loadProfile();
  const name = p?.name || 'guest';
  const key = tasksKey(name.toLowerCase(), datePicker.value);
  try{ return JSON.parse(localStorage.getItem(key)) || []; }catch(e){return []}
}
function saveTasks(tasks){
  const p = loadProfile();
  const name = p?.name || 'guest';
  const key = tasksKey(name.toLowerCase(), datePicker.value);
  localStorage.setItem(key, JSON.stringify(tasks));
}

function renderTasks(){
  tasksList.innerHTML = '';
  const tasks = loadTasks();
  if(tasks.length === 0){
    tasksList.innerHTML = '<p style="color:var(--muted)">No tasks yet — add one below.</p>';
    return;
  }
  tasks.forEach((t, i) => {
    const row = document.createElement('div'); row.className = 'task-row'+(t.done? ' done':'');
    const cb = document.createElement('input'); cb.type='checkbox'; cb.checked = !!t.done;
    cb.onchange = () => { t.done = cb.checked; saveTasks(tasks); renderTasks(); };
    const txt = document.createElement('div'); txt.className='task-text'; txt.textContent = t.text;
    const actions = document.createElement('div'); actions.className='task-actions';
    const del = document.createElement('button'); del.className='small-trash'; del.textContent='🗑';
    del.title = 'Delete task'; del.onclick = ()=>{ tasks.splice(i,1); saveTasks(tasks); renderTasks(); };
    actions.appendChild(del);
    row.append(cb, txt, actions);
    tasksList.appendChild(row);
  });
}

addTaskBtn.onclick = ()=>{
  const text = newTaskInput.value.trim(); if(!text) return;
  const tasks = loadTasks(); tasks.push({text, done:false, created: Date.now()}); saveTasks(tasks); newTaskInput.value=''; renderTasks();
};
newTaskInput.onkeypress = e => { if(e.key === 'Enter') addTaskBtn.click(); };

datePicker.onchange = renderTasks;

// clear entire data for this user (confirm)
clearBtn.onclick = ()=>{
  if(!confirm('Clear all saved tasks for this user and date?')) return;
  const p = loadProfile(); const name = p?.name || 'guest'; const key = tasksKey(name.toLowerCase(), datePicker.value);
  localStorage.removeItem(key); renderTasks();
};

// initial render
renderTasks();
