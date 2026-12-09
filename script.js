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