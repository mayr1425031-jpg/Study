const themeToggle = document.getElementById('themeToggle');
const navItems = document.querySelectorAll('.nav-items');
const pageTitle = document.getElementById('pageTitle');
const savedTheme = localStorage.getItem('studyhub-theme') || 'dark';
document.body.setAttribute('data-theme', savedTheme);
themeToggle.addEventListener('click', () => {
    const current = document.body.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', next);
    localStorage.setItem('studyhub-theme', next);
});
navItems.forEach((btn) => {
    btn.addEventListener('click', () => {
        navItems.forEach((item) => item.classList.remove('active'));
        btn.classList.add('active');
        pageTitle.textContent = btn.querySelector('span').textContent;
    });
});