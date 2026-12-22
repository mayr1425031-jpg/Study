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
function getRankTitle(level) {
    if (level >= 10) return 'Study Master';
    if (level >= 6) return 'Deep Learner';
    if (level>= 3) return 'Focused Student';
    return 'Beginner';
}
function getXpNeeded(level) {
    return level * 100;
}
function updateXpUI () {
    const needed = getXpNeeded(userStats.level);
    const percent = Math.min((userStats.xp / needed) * 100, 100);
    const rank = getRankTitle(userStats.level);
    xpLevelEl.textContent = `LVL ${userStats.level} • ${rank}`;
    xpFillEl.style.width = `${percent}%`;
    xpTextEl.textContent = `${userStats.xp} / ${needed} XP`;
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
const streakPillEl = document.querySelector('.streak-pill');
const questCardEl = document.getElementById('dailyQuestCard');
const questFillEl = document.getElementById('questFill');
const questStatusTextEl = document.getElementById('questStatusText');
const questTextEl = document.getElementById('questText');
function getTodayKey() {
    return new Date().toISOString().slice(0, 10);
}
let streakData = JSON.parse(localStorage.getItem('studyhub-streak')) || {
    count: 1,
    lastDate: getTodayKey()
};
function checkStreak(didStudyToday = false) {
    const today = getTodayKey();
    if (streakData.lastDate !== today) {
        const last = new Date(streakData.lastDate);
        const now = new Date(today);
        const diffDays = Math.round((now - last) / (1000 * 60 * 60 * 24));
        if (didStudyToday) {
            streakData.count = diffDays === 1 ? streakData.count + 1 : 1;
            streakData.lastDate = today;
        } else if (diffDays > 1) {
            streakData.count = 0;
        }
    }
    streakPillEl.textContent = `😎 ${streakData.count} Day Streak`;
    localStorage.setItem('studyhub-streak', JSON.stringify(streakData));
}
let dailyQuest = JSON.parse(localStorage.getItem('studyhub-quest')) || {
    date: getTodayKey(),
    minutes: 0,
    quizzes: 0,
    rewarded: false
};
if (dailyQuest.date !== getTodayKey()) {
    dailyQuest = { date: getTodayKey(), minutes: 0, quizzes: 0, rewarded: false };
}
function updateQuestUI() {
    const minDone = Math.min(dailyQuest.minutes, 30);
    const quizDone = Math.min(dailyQuest.quizzes, 1);
    const totalPercent = ((minDone / 30) * 50) + (quizDone * 50);
    questFillEl.style.width = `${totalPercent}%`;
    questStatusTextEl.textContent = `${minDone}/30 • ${quizDone}/1 Quiz`;
    if (minDone >= 30 && quizDone >= 1) {
        questCardEl.classList.add('completed');
        questTextEl.textContent = 'Quest Complete! +100 XP Claimed 🎉';
        if (!dailyQuest.rewarded) {
            dailyQuest.rewarded = true;
            addXP(100);
            playChime();
        }
    } else {
        questCardEl.classList.remove('completed');
        questTextEl.textContent = 'Study 30m & pass 1 quiz today (+100 XP)';
    }
    localStorage.setItem('studyhub-quest', JSON.stringify(dailyQuest));
}
function recordStudyMinute() {
    dailyQuest.minutes += 1;
    checkStreak(true);
    updateQuestUI();
}
function recordQuizPass() {
    dailyQuest.quizzes += 1;
    checkStreak(true);
    updateQuestUI()
}
checkStreak(false);
updateQuestUI();
const timerDisplay = document.getElementById('timerDisplay');
const timerModeBadge = document.getElementById('timerModeBadge');
const startTimerBtn = document.getElementById('startTimerBtn');
const resetTimerBtn = document.getElementById('resetTimerBtn');

let elapsedSeconds = 0;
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
    return `${mins}:${secs}`;
}

function startCountdown() {
    timerInterval = setInterval(() => {
        elapsedSeconds++;
        timerDisplay.textContent = formatTime(elapsedSeconds);
        if (elapsedSeconds % 60 === 0) recordStudyMinute();
        if (elapsedSeconds % 900 === 0) {
            addXP(10);
            playChime();
        }
        if (elapsedSeconds % 2700 === 0) {
            addXP(50);
            timerModeBadge.textContent = '🔥 +50 XP Combo!';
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
    elapsedSeconds = 0;
    timerDisplay.textContent = '00:00';
    timerModeBadge.textContent = '⚡ Open Focus';
    startTimerBtn.textContent = 'Start';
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
                <button class="delete-task-btn" aria-label="Delete task">✕</button>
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
        const subjectTag = li.querySelector('.subject-tag');
        subjectTag.textContent = item.subject || 'General';
        if (item.mastered) {
            const badge = document.createElement('span');
            badge.className = 'mastered-badge';
            badge.textContent = 'Mastered';
            subjectTag.after(badge);
        }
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
const quizRewards = {
    Beginner: 50,
    Intermediate: 100,
    Boss: 150
};
function openQuizSetup() {
    const selectedId = Number(mentorNoteSelect.value);
    const note = resources.find((r) => r.id === selectedId);
    if (!note) {
        mentorOutput.innerHTML = '<div class="placeholder-box">Select a note or link first to start a quiz.</div>';
        return;
    }
    activeStudyNote = note;
    mentorStatusBadge.textContent = 'Choose Level';
    mentorOutput.innerHTML = `
    <div class="plan-header">
    <strong>Quiz: ${note.subject} - ${note.title}</strong>
    </div>
    <div class="difficulty-grid">
    <button type="button" class="diff-btn" data-level="Beginner">
    Beginner
    <span>+50 XP</span>
    </button>
    <button type="button" class="diff-btn" data-level="Intermediate">
    Intermediate
    <span>+100 XP</span>
    </button>
    <button type="button" class="diff-btn" data-level="Boss">
    Boss Level
    <span>+150 XP</span>
    </button>
    </div>
    `;
    mentorOutput.querySelectorAll('.diff-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            startAdaptiveQuiz(note, btn.dataset.level);
        });
    });
}
function buildLocalQuiz(note, level) {
    const lines = note.content
    .split(/[.!\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
    const fact1 = lines[0] || `${note.title} is a core concept in ${note.subject}`;
    const fact2 = lines[1] || `Understanding ${note.title} requires breaking down its main components`;
    return [
        {
            question: `[${level}] Based on your notes, what is the main focus of "${note.title}"?`,
            options: [
                fact1.slice(0, 75),
                'Unrelated formatting rules' ,
                'Skipping foundational definitions',
                'None of the above'
            ],
            correctIndex: 0,
            explanation: `Your notes directly highlight that: "${fact1}". Reviewing this core point first prevents confusion.`
        },
        {
            question: `[${level}] Which statement best aligns with your ${note.subject} material?`,
            options: [
                'Memorizing without checking examples',
                fact2.slice(0, 75),
                'Ignoring how concepts connect together',
                'Avoiding active recall practice'
            ],
            correctIndex: 1,
            explanation: `In your material, the key takeaway is: "${fact2}". Try summarizing this rule in your own words.`
        },
        {
            question: `[${level}] What is the best way to verify you mastered "${note.title}"?`,
            options: [
                'Rereading the title once',
                'Copying the link without notes',
                'Solving problems and explaining the concept without looking',
                'Skipping practice sessions'
            ],
            correctIndex: 2,
            explanation: 'Active recall-explaining the concept and solving questions without looking at notes-confirms real understanding.'
        }     
    ];
}
async function startAdaptiveQuiz(note, level) {
    mentorStatusBadge.textContent = `${level} Quiz`;
    mentorOutput.innerHTML = '<div class="placeholder-box">Preparing your questions..</div>';
    let questions = null;
    try {
        if (geminiApiKey) {
            const sourceText = note.type === 'link'
            ? `Resource URL: ${note.content}. Topic: ${note.title}`
            : note.content;
            const prompt = `You are a supportive tutor creating a ${level} level multiple-choice quiz (4 questions) based on the student's study material.
            Subject: ${note.subject}
            Topic: ${note.title}
            Material: ${sourceText}
            Return ONLY valid JSON as an array of 4 objects with this exact schema:
            [
              {
                "question": "clear question text",
                "options": ["option A", "option B", "option C", "option D"],
                "correctIndex": 0,
                "explanation": "clear, friendly explanation of why the right answer is correct"
              }
            ]`;
            questions = await askGemini(prompt);
    }
} catch (err) {
    questions = null;
}
if (!Array.isArray(questions) || questions.length === 0) {
    questions = buildLocalQuiz(note, level);
}
renderQuizForm(note, level, questions);
}
function renderQuizForm(note, level, questions) {
    mentorOutput.innerHTML = `
    <form id="activeQuizForm">
    <div id="quizQuestionsContainer"></div>
    <button type="submit" class="btn-primary"> Submit Answers</button>
    </form>
    `;
    const container = 
    mentorOutput.querySelector('#quizQuestionsContainer');
    questions.forEach((q, qIndex) => {
        const card = document.createElement('div');
        card.className = 'quiz-question-card';
        card.innerHTML = `
        <p class="quiz-question-title">${qIndex + 1}. ${q.question}</p>
        <div class="quiz-options"></div>
        `;
        const optionDiv = card.querySelector('.quiz-options');
        q.options.forEach((optText, optIndex) => {
            const label = document.createElement('label');
            label.className = 'quiz-option';
        label.innerHTML = `
        <input type="radio" name="q_${qIndex}" value="${optIndex}" required />
        <span></span>
        `;
    label.querySelector('span').textContent = optText;
optionDiv.appendChild(label);
});
container.appendChild(card);
    });
    mentorOutput.querySelector('#activeQuizForm').addEventListener('submit', (e) => {
        e.preventDefault();
        gradeQuiz(note, level, questions);
    });
}
function gradeQuiz(note, level, questions) {
    let score = 0;
    const mistakes = [];
    questions.forEach((q, idx) => {
        const checked = mentorOutput.querySelector(`input[name="q_${idx}"]:checked`);
        const userChoice = checked ? Number(checked.value) : -1;
        if (userChoice === q.correctIndex) {
            score++;
        } else {
            mistakes.push({
                question: q.question,
                userAnswer: q.options[userChoice] || 'No answer',
                correctAnswer: q.options[q.correctIndex],
                explanation: q.explanation
            });
        }
    });
    const ratio = score / questions.length;
    const passed = ratio >= 0.7;
    const reward = quizRewards[level] || 50;
    if (passed) {
        recordQuizPass();
        addXP(reward);
        playChime();
        note.mastered = true;
        saveResources();
        renderVault();
    }
    mentorStatusBadge.textContent = `${score}/${questions.length} Score`;
    let html = `
    <div class="quiz-result-banner ${passed ? 'passed' : ''}">
    <strong>${passed ? `Passed! +${reward} XP Earned` : 'keep Practicing - Review Your Mistakes Below'}</strong>
    <p class="card-desc" style="margin: 0.35rem 0 0;">You scored ${score} out of ${questions.length} on ${level} level.</p>
    </div>
    `;
    if (mistakes.length > 0) {
        html += '<div id="tutorFeedbackList"></div>';
    }
    html += `
    <div class="task-form-row">
    <button type="button" class="btn-primary" id="retryQuizBtn">Try Another Quiz</button>
    <button type="button" class="btn-secondary" id="backToPlanBtn">Back to Plan</button>
    </div>
    `;
    mentorOutput.innerHTML = html;
    if (mistakes.length > 0) {
        const FeedbackList = mentorOutput.querySelector('#tutorFeedbackList');
        mistakes.forEach((m) => {
            const div = document.createElement('div');
            div.className = 'tutor-card';
            div.innerHTML = `
            <strong>${m.question}</strong>
            <div>Your Answer: <span style="color:#f43f5e">${m.userAnswer}</span></div>
            <div>Correct answer: <span style='color:#10b981">${m.correctAnswer}</span></div>
            <p class="tutor-explain">${m.explanation}</p>
            `;
            FeedbackList.appendChild(div);
        });
    }
    mentorOutput.querySelector('#retryQuizBtn').addEventListener('click', () => {
        startAdaptiveQuiz(note, level);
    });
    mentorOutput.querySelector('#backToPlanBtn').addEventListener('click', () => {
        generateStudyPlan();
    });
}
openQuizSetupBtn.addEventListener('click', openQuizSetup);
generatePlanBtn.addEventListener('click', generateStudyPlan);
renderVault();