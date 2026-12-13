const themeToggle = document.getElementById('themeToggle');
const navItems = document.querySelectorAll('.nav-item');
const pageTitle = document.getElementById('pageTitle');
const savedTheme = localStorage.getItem('studyhub-theme') || 'dark';
document.body.setAttribute('data-theme', savedTheme);
themeToggle.addEventListener('click', () => {
    const current = document.body.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', next);
    localStorage.setItem('studyhub-theme', next);
});
const cards = {
    pomodoro: document.getElementById('pomodoroCard'),
    tasks: document.getElementById('tasksCard'),
    vault: document.getElementById('vaultCard'),
};
navItems.forEach((btn) => {
    btn.addEventListener('click', () => {
        navItems.forEach((item) => item.classList.remove('active'));
        btn.classList.add('active');
        pageTitle.textContent = btn.querySelector('span').textContent;
        const section = btn.getAttribute('data-section');
        if (section === 'dashboard') {
            Object.values(cards).forEach((card) => (card.style.display = 'block'));
        } else {
            Object.entries(cards).forEach(([key, card]) => {
                card.style.display = key === section ? 'block' : 'none';
            });
        }
    });
});
const xpLevelEl = document.querySelector('.xp-level');
const xpFillEl = document.querySelector('.xp-fill');
const xpTextEl = document.querySelector('.xp-text');
let userStats = JSON.parse(localStorage.getItem('studyhub-stats')) || {
    level: 1,
    xp: 25
};
function getXpNeeded(level) {
    return 100 + (level - 1) * 50;
}
function updateXpUI () {
    const needed = getXpNeeded(userStats.level);
    const percent = Math.min((userStats.xp / needed) * 100, 100);
    xpLevelEl.textContent = `LVL ${userStats.level}`;
    xpFillEl.style.width = `${percent}%`;
    xpTextEl.textContent = `${userStats.xp} / ${needed}`;
    localStorage.setItem(`studyhub-stats`, JSON.stringify(userStats));
}
function addXP(amount) {
    userStats.xp += amount;
    let needed = getXpNeeded(userStats.level);
    while (userStats.xp >= needed) {
        userStats.xp -= needed;
        userStats.level += 1;
        needed = getXpNeeded(userStats.level);
    }
    updateXpUI();
}
updateXpUI();
const timerDisplay = document.getElementById('timerDisplay');
const timerModeBadge = document.getElementById('timerModeBadge');
const startTimerBtn = document.getElementById('startTimerBtn');
const resetTimerBtn = document.getElementById('resetTimerBtn');
const presetBtns = document.querySelectorAll('.preset-btn');
let studyMinutes = 25;
let breakMinutes = 5;
let timeLeft = studyMinutes * 60;
let isBreak = false;
let timerInterval = null;
function playChime() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.8);
}
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`
}
function updateTimerUI() {
    timerDisplay.textContent = formatTime(timeLeft);
    if (isBreak) {
        timerModeBadge.textContent = '🎁 Break Mode';
        timerModeBadge.classList.add('break-mode');
    } else {
        timerModeBadge.textContent = '📚 Study Mode';
        timerModeBadge.classList.remove('break-mode');
    }
}
presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        clearInterval(timerInterval);
        timerInterval = null;
        startTimerBtn.textContent = 'Start';
        presetBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        studyMinutes = parseInt(btn.dataset.study, 10);
        breakMinutes = parseInt(btn.dataset.break, 10);
        isBreak = false;
        timeLeft = studyMinutes * 60;
        updateTimerUI();
    });
});
function startCountdown() {
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerUI();
        if (timeLeft <= 0) {
            playChime();
            if (! isBreak) {
                addXP(25);
                isBreak = true;
                timeLeft = breakMinutes * 60;
                updateTimerUI();
            } else {
                clearInterval(timerInterval);
                timerInterval = null;
                isBreak = false;
                timeLeft = studyMinutes * 60;
                startTimerBtn.textContent = 'Start';
                updateTimerUI();
            }
        }
    }, 1000);
}
startTimerBtn.addEventListener('click', () => {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        startTimerBtn.textContent = 'Resume';
    } else {
        startTimerBtn.textContent = 'Pause';
        startCountdown();
    }
});
resetTimerBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    isBreak = false;
    timeLeft = studyMinutes * 60;
    startTimerBtn.textContent = 'Start';
    updateTimerUI();
});
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskXpSelect = document.getElementById('taskXpSelect');
const taskList = document.getElementById('taskList');
const tasksCountBadge = document.getElementById('tasksCountBadge');
let tasks = JSON.parse(localStorage.getItem('studyhub-tasks')) || [];
function saveTasks() {
    localStorage.setItem('studyhub-tasks', JSON.stringify(tasks));
}
function renderTasks() {
    taskList.innerHTML = '';
    const completedCount = tasks.filter((t) => t.completed).length;
    tasksCountBadge.textContent = `${completedCount} / ${tasks.length} Done`;
    if (tasks.length === 0) {
        taskList.innerHTML = `<div class="placeholder-box">No tasks yet. Add your first study goal above!</div>`;
        return;
    }
    tasks.forEach((task) => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <label class="task-left">
                <input type="checkbox" ${task.completed ? 'checked' : ''} />
                <span class="task-title"></span>
                </label>
                <span class="task-xp-tag">+${task.xp} XP</span>
                <button class="delete-task-btn" arial-label="Delete task">✕</button>
                `;
                li.querySelector('.task-title').textContent = task.text;
                const checkbox = li.querySelector('input[type="checkbox"]');
                checkbox.addEventListener('change', () => {
                    task.completed = checkbox.checked;
                    if (task.completed) {
                        addXP(task.xp);
                        playChime();
                    } else {
                        addXP(-task.xp);
                    }
                    saveTasks();
                    renderTasks();
                });
                li.querySelector('.delete-task-btn').addEventListener('click', () => {
                    tasks = tasks.filter((t) => t.id !== task.id);
                    saveTasks();
                    renderTasks(); 
                });
                taskList.appendChild(li);
    });
}
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;
    tasks.unshift({
        id: Date.now(),
        text,
        xp: parseInt(taskXpSelect.value, 10),
        completed: false
    });
    taskInput.value = '';
    saveTasks();
    renderTasks();
});
renderTasks();
const vaultForm = document.getElementById('vaultForm');
const vaultTitleInput = document.getElementById('vaultTitleInput');
const vaultTypeSelect = document.getElementById('vaultTypeSelect');
const vaultContentInput = document.getElementById('vaultContentInput');
const vaultList = document.getElementById('vaultList');
const vaultCountBadge = document.getElementById('vaultCountBadge');
const filterChips = document.querySelectorAll('filter-chip');
let resources = JSON.parse(localStorage.getItem('studyhub-vault')) || [];
let currentVaultFilter = 'all';
function saveResources() {
    localStorage.setItem('studyhub-vault', JSON.stringify(resources));
}
vaultTypeSelect.addEventListener('change', () => {
    vaultContentInput.placeholder = 
    vaultTypeSelect.value === 'link' ? 'https://...' : 'Write your quick note';
});
filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
        filterChips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        currentVaultFilter = chip.dataset.filter;
        renderVault();
    });
});
function renderVault() {
    vaultList.innerHTML = '';
    vaultCountBadge.textContent = `${resources.length} Saved`;
    const filtered = 
    currentVaultFilter === 'all'
    ? resources
    : resources.filter((item) => item.type === currentVaultFilter);
    if (filtered.length === 0) {
        vaultList.innerHTML = '<div class="placeholder-box">NO resources saved yet.</div>';
        return;
    }
    filtered.forEach((item) => {
        const li = document.createElement('li');
        ;isBreak.className = 'vault-item';
        const isLink = item.type === 'link';
        const safeUrl = item.content.startWith('http') ? item.content : `https://{item.content}`;
        li.innerHTML =`
        <div class="vault-info">
        <span class="vault-item-title">${isLink ? '📎' : '📑'} </span>
        ${
            isLink
            ? `<a class="vault-link" href="${safeUrl}" target="_blanck"rel="noopener noreferrer"></a>`
            : `<p class="vault-note-text"></p>`
        }
        </div>
        <div class="vault-actions">
        <button type="button" class="copy-btn">Copy</button>
        <button type="button" class="delete-task-btn" aria-label="Delete resource">✕</button>
        </div>
        `;
        li.querySelector('.vault-item-title').appendChild(document.createTextNode(item.title));,
        const contentEl = li.querySelector(isLink ? '.vault-link' : '.vault-note-text');
        contentEl.textContent = item.content;
        const copyBtn = li.querySelector('.copy-btn');
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(item.content);
            copyBtn.textContent = 'copied!';
            setTimeout(() => (copyBtn.textContent = 'Copy'), 1200);
        });
        li.querySelector('.delete-task-btn').addEventListener('click', () => {
            resources = resources.filter((r) => r.id !== item.id);
            saveResources();
            renderVault();
        });
        vaultList.appendChild(li);
    });
}
vaultForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = vaultTitleInput.value.trim();
    const content = vaultContentInput.value.trim();
    if (!title || !content) return;
    resources.unshift({
        id: Date.now(),
        title,
        type: vaultTypeSelect.value,
        content
    }),
    vaultTitleInput.value = '';
    vaultContentInput.value = '';
    saveResources();
    renderVault();
});
renderVault();