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
    mentor: document.getElementById('mentorCard'), 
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
const vaultSubjectInput = document.getElementById('vaultSubjectInput');
const vaultTitleInput = document.getElementById('vaultTitleInput');
const vaultTypeSelect = document.getElementById('vaultTypeSelect');
const vaultContentInput = document.getElementById('vaultContentInput');
const vaultList = document.getElementById('vaultList');
const vaultCountBadge = document.getElementById('vaultCountBadge');
const filterChips = document.querySelectorAll('.filter-chip');
const geminiApiKeyInput = document.getElementById('geminiApiKeyInput');
const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
const mentorNoteSelect = document.getElementById('mentorNoteSelect');
const generatePlanBtn = document.getElementById('generatePlanBtn');
const openQuizSetupBtn = document.getElementById('openQuizSetupBtn');
const mentorOutput = document.getElementById('mentorOutput');
const mentorStatusBadge = document.getElementById('mentorStatusBadge');
let resources = JSON.parse(localStorage.getItem('studyhub-vault')) || [];
let currentVaultFilter = 'all';
let geminiApiKey = localStorage.getItem('studyhub-gemini-key') || '';
let activeStudyNote = null;
if (geminiApiKey) {
    geminiApiKeyInput.value = geminiApiKey;
}
saveApiKeyBtn.addEventListener('click', () => {
    geminiApiKey = geminiApiKeyInput.value.trim();
    localStorage.setItem('studyhub-gemini-key', geminiApiKey);
    saveApiKeyBtn.textContent = 'Saved';
    setTimeout(() => (saveApiKeyBtn.textContent = 'Save Key'), 1200);
});
function saveResources() {
    localStorage.setItem('studyhub-vault', JSON.stringify(resources));
}
function updateMentorNoteOptions(){
    const prevValue = mentorNoteSelect.value;
    mentorNoteSelect.innerHTML = '<option value="">-- Select a note from your Vault --</option>';
    resources.forEach((item) => {
        const option = document.createElement('option');
        option.value = item.id;
        option.textContent = `[${item.subject || 'General'}] ${item.title}`;
        mentorNoteSelect.appendChild(option);
    });
    if (prevValue) mentorNoteSelect.value = prevValue;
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
function selectNoteForMentor(noteId) {
    mentorNoteSelect.value = String(noteId);
    cards.mentor.scrollIntoView({ behavior: 'smooth', block: 'center'});
    generateStudyPlan();
}
function renderVault() {
    vaultList.innerHTML = '';
    vaultCountBadge.textContent = `${resources.length} Saved`;
    updateMentorNoteOptions();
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
        li.className = 'vault-item';
        const isLink = item.type === 'link';
        const safeUrl = item.content.startsWith('http') ? item.content : `https://${item.content}`;
        li.innerHTML =`
        <div class="vault-info">
        <span class="subject-tag"></span>
        <span class="vault-item-title">${isLink ? '📎' : '📑'} </span>
        ${
            isLink
            ? `<a class="vault-link" href="${safeUrl}" target="_blank" rel="noopener noreferrer"></a>`
            : `<p class="vault-note-text"></p>`
        }
        </div>
        <div class="vault-actions">
        <button type="button" class="study-ai-btn">Study</button>
        <button type="button" class="copy-btn">Copy</button>
        <button type="button" class="delete-task-btn" aria-label="Delete resource">✕</button>
        </div>
        `;
        li.querySelector('.subject-tag').textContent = item.subject || 'General';
        li.querySelector('.vault-item-title').appendChild(document.createTextNode(item.title));
        const contentEl = li.querySelector(isLink ? '.vault-link' : '.vault-note-text');
        contentEl.textContent = item.content;
            li.querySelector('.study-ai-btn').addEventListener('click', () => {
                selectNoteForMentor(item.id);
            });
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
    const subject = vaultSubjectInput.value.trim();
    const title = vaultTitleInput.value.trim();
    const content = vaultContentInput.value.trim();
    if (!subject || !title || !content) return;
    resources.unshift({
        id: Date.now(),
        subject,
        title,
        type: vaultTypeSelect.value,
        content
    });
    vaultTitleInput.value = '';
    vaultContentInput.value = '';
    saveResources();
    renderVault();
});
async function askGemini(promptText) {
    if (!geminiApiKey) return null;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: { responseMimeType: 'application/json'}
        })
    });
    if (!res.ok) throw new Error('API request failed');
    const data = await res.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return JSON.parse(rawText);
}
function buildLocalPlan(note) {
    const sentences = note.content
         .split(/[.!\n]+/)
         .map((s) => s.trim())
         .filter((s) => s.length > 8);
    const chunk1 = sentences[0] || note.title;
    const chunk2 = sentences[1] || `Core concepts of ${note.title}`;
    const chunk3 = sentences.slice(2).join(', ') || `Practice problems on ${note.title}`;
    return {
        focusMinutes: sentences.length > 4 ? 45 : 25,
        steps: [
            {
                title: `Read & Understand: ${chunk1.slice(0, 45)}`,
                detail: 'Break down the definitions and main rules in your own words.',
                xp: 10
            },
            {
                title: `Deep Dive: ${chunk2.slice(0, 45)}`,
                detail: 'Connect how this concept works and write a quick example.',
                xp: 20
            },
            {
                title: `Active Recall & Practice: ${note.title}`,
                detail: `Close your notes and summarize: ${chunk3.slice(0, 65)}`,
                xp: 35
            },
        ]
    };
}
async function generateStudyPlan() {
    const selectedId = Number(mentorNoteSelect.value);
    const note = resources.find((r) => r.id === selectedId);
    if (!note) {
        mentorOutput.innerHTML = '<div class="placeholder-box">Please select a note first.</div>';
        return;
    }
    activeStudyNote = note;
    mentorStatusBadge.textContent = 'Thinking👀';
    mentorOutput.innerHTML = '<div class="placeholder-box">Organizing your study roadmap😉</div>';
    let planData = null;
    try {
        if (geminiApiKey) {
            const materialText = note.type === 'link'
            ? `resource link: ${note.content}. Create a study plan for this topic: ${note.title}`
            : note.content;
            const prompt = `You are a helpful study mentor. Organize the following student note int a clear 3-step study plan so the student deosn't feel overhelmed.
            subject: ${note.subject}
            Topic: ${note.title}
            Notes: ${materialText}
            Return ONLY valid JSON with this exact schema:
            {
            "focusMinutes": 25,
            "steps": [
            { "title": "short step title", "detail": "actionable instruction", "xp": 10}
             ]
            }
             Use xp values 10, 20, or 35 based on step difficulty, and focusMinutes 25 or 45.`;
             planData = await askGemini(prompt); 
        }
    } catch (err) {
        planData = null;
    }
    if (!planData || !Array.isArray(planData.steps)) {
        planData = buildLocalPlan(note);
    }
    mentorStatusBadge.textContent = `${planData.focusMinutes}m Session`;
    renderStudyPlan(note, planData);
}
function renderStudyPlan(note, planData) {
    mentorOutput.innerHTML = `
    <div class="plan-header">
    <strong>Study Plan: ${note.subject} - ${note.title}</strong>
    </div>
    <ul class="plan-list"></ul>
    <button type="button" class="btn-primary" id="syncTasksBtn"> Add All Steps to Study Tasks</button>
    `;
    const listEl = mentorOutput.querySelector('.plan-list');
    planData.steps.forEach((step, index) => {
        const li = document.createElement('li');
        li.className = 'plan-step';
        li.innerHTML = `
        <div class="plan-step-header">
        <span>${index + 1}. ${step.title}</span>
        <span class="task-xp-tag">+${step.xp} XP</span>
        </div>
        <p> ${step.detail}</p>
        `;
        listEl.appendChild(li);
    });
    mentorOutput.querySelector('#syncTasksBtn').addEventListener('click', () => {
        planData.steps
        .slice()
        .reverse()
        .forEach((step, idx) => {
            tasks.unshift({
                id: Date.now() + idx,
                text: `[${note.subject}] ${step.title}`,
                xp: [10, 20, 35].includes(step.xp) ? step.xp : 20,
                completed: false
            });
        });
        saveTasks();
        renderTasks();
        const syncBtn = mentorOutput.querySelector('#syncTasksBtn');
        syncBtn.textContent = 'Added to Tasks!';
        syncBtn.disabled = true;
    });
}
generatePlanBtn.addEventListener('click', generateStudyPlan);
renderVault();