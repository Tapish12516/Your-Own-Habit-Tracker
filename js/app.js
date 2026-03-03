/**
 * App — Main orchestration module
 * Handles navigation, dark mode, modals, export, and dashboard updates
 */
const App = (() => {
    /** Initialize everything on DOM ready */
    function init() {
        setupNav();
        setupTheme();
        setupModals();
        setupExport();
        setupMobile();
        setDate();
        updateDashboard();
        HabitManager.render();
        CalendarView.render();
        // Initialize UI animations (ripple effects, etc.)
        if (typeof UI !== 'undefined') UI.init();
        // Animate dashboard stats on first load
        setTimeout(() => { if (typeof UI !== 'undefined') UI.animateDashboard(); }, 100);
    }

    // ─── Navigation ─────────────────────────────────
    function setupNav() {
        document.querySelectorAll('.nav-item').forEach(link => {
            link.addEventListener('click', e => {
                e.preventDefault();
                navigateTo(link.dataset.page);
                // Close mobile sidebar
                document.getElementById('sidebar').classList.remove('open');
                document.getElementById('sidebarOverlay').classList.remove('active');
            });
        });
    }

    function navigateTo(page) {
        // Update nav active state
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        document.querySelector(`.nav-item[data-page="${page}"]`).classList.add('active');
        // Show page
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById('page-' + page).classList.add('active');
        // Lazy-render charts and insights when their pages open
        if (page === 'analytics') ChartManager.renderAll();
        if (page === 'insights') AIInsights.render();
        if (page === 'calendar') CalendarView.render();
        if (page === 'habits') HabitManager.render();
        // Animate dashboard counters when switching to dashboard
        if (page === 'dashboard' && typeof UI !== 'undefined') {
            setTimeout(() => UI.animateDashboard(), 100);
        }
    }

    // ─── Dark Mode ──────────────────────────────────
    function setupTheme() {
        const settings = HabitStorage.getSettings();
        if (settings.theme === 'dark') applyTheme('dark');

        document.getElementById('themeToggle').addEventListener('click', () => {
            const current = document.documentElement.dataset.theme;
            const next = current === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            HabitStorage.saveSettings({ theme: next });
            // Re-render charts if on analytics page
            if (document.getElementById('page-analytics').classList.contains('active')) {
                ChartManager.renderAll();
            }
        });
    }

    function applyTheme(theme) {
        document.documentElement.dataset.theme = theme;
        document.getElementById('themeIcon').textContent = theme === 'dark' ? '☀️' : '🌙';
        document.getElementById('themeLabel').textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    }

    // ─── Modals ─────────────────────────────────────
    function setupModals() {
        // Habit modal
        const habitModal = document.getElementById('habitModal');
        document.getElementById('addHabitBtn').addEventListener('click', () => {
            HabitManager.setEditingId(null);
            document.getElementById('modalTitle').textContent = 'Add Habit';
            document.getElementById('habitName').value = '';
            document.getElementById('habitCat').value = 'Study';
            habitModal.classList.add('active');
        });

        document.getElementById('modalClose').addEventListener('click', () => habitModal.classList.remove('active'));
        document.getElementById('modalCancel').addEventListener('click', () => habitModal.classList.remove('active'));
        habitModal.addEventListener('click', e => { if (e.target === habitModal) habitModal.classList.remove('active'); });

        document.getElementById('modalSave').addEventListener('click', () => {
            const name = document.getElementById('habitName').value.trim();
            const cat = document.getElementById('habitCat').value;
            if (!name) { Utils.showToast('Please enter a habit name'); return; }

            const editId = HabitManager.getEditingId();
            if (editId) {
                HabitManager.editHabit(editId, name, cat);
                Utils.showToast('Habit updated');
            } else {
                HabitManager.addHabit(name, cat);
                Utils.showToast('Habit added!');
            }
            habitModal.classList.remove('active');
            HabitManager.render();
            CalendarView.render();
            refresh();
        });

        // Sleep modal
        const sleepModal = document.getElementById('sleepModal');
        document.getElementById('sleepClose').addEventListener('click', () => sleepModal.classList.remove('active'));
        document.getElementById('sleepCancel').addEventListener('click', () => sleepModal.classList.remove('active'));
        sleepModal.addEventListener('click', e => { if (e.target === sleepModal) sleepModal.classList.remove('active'); });
        document.getElementById('sleepSave').addEventListener('click', () => SleepTracker.save());

        // Note modal
        const noteModal = document.getElementById('noteModal');
        document.getElementById('noteClose').addEventListener('click', () => noteModal.classList.remove('active'));
        document.getElementById('noteCancel').addEventListener('click', () => noteModal.classList.remove('active'));
        noteModal.addEventListener('click', e => { if (e.target === noteModal) noteModal.classList.remove('active'); });
        document.getElementById('noteSave').addEventListener('click', () => CalendarView.saveNote());
        document.getElementById('noteDelete').addEventListener('click', () => CalendarView.deleteNote());

        // Calendar navigation
        document.getElementById('prevMonth').addEventListener('click', () => CalendarView.prev());
        document.getElementById('nextMonth').addEventListener('click', () => CalendarView.next());
    }

    // ─── Export ──────────────────────────────────────
    function setupExport() {
        document.getElementById('exportBtn').addEventListener('click', () => {
            const json = HabitStorage.exportAll();
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `habitflow-backup-${Utils.today()}.json`;
            a.click();
            URL.revokeObjectURL(url);
            Utils.showToast('Data exported!');
        });
    }

    // ─── Mobile Menu ────────────────────────────────
    function setupMobile() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebarOverlay');
        document.getElementById('hamburgerBtn').addEventListener('click', () => {
            sidebar.classList.toggle('open');
            overlay.classList.toggle('active');
        });
        overlay.addEventListener('click', () => {
            sidebar.classList.remove('open');
            overlay.classList.remove('active');
        });
    }

    // ─── Date Display ───────────────────────────────
    function setDate() {
        const now = new Date();
        document.getElementById('currentDate').textContent =
            now.toLocaleDateString('en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }

    // ─── Dashboard Update ───────────────────────────
    function updateDashboard() {
        const habits = HabitStorage.getHabits();
        const comps = HabitStorage.getCompletions();
        const todayStr = Utils.today();

        // Total habits
        document.getElementById('statTotal').textContent = habits.length;

        // Today's completion %
        let todayDone = 0;
        habits.forEach(h => { if (comps[h.id] && comps[h.id][todayStr]) todayDone++; });
        const todayPct = habits.length > 0 ? Math.round((todayDone / habits.length) * 100) : 0;
        document.getElementById('statCompletion').textContent = todayPct + '%';

        // Current streak (overall: consecutive days where ALL habits completed)
        let streak = 0;
        if (habits.length > 0) {
            // Normalize today to midnight for clean day-by-day comparison
            const now = new Date();
            now.setHours(0, 0, 0, 0);
            for (let i = 0; i < 365; i++) {
                const d = new Date(now);
                d.setDate(d.getDate() - i);
                const ds = Utils.formatDate(d);
                const allDone = habits.every(h => comps[h.id] && comps[h.id][ds]);
                if (allDone) streak++;
                else break;
            }
        }
        document.getElementById('statStreak').textContent = streak;

        // Sleep consistency
        document.getElementById('statSleep').textContent = SleepTracker.consistencyScore() + '%';

        // Progress ring
        const circumference = 2 * Math.PI * 52; // r=52
        const offset = circumference - (todayPct / 100) * circumference;
        document.getElementById('ringFill').style.strokeDashoffset = offset;
        document.getElementById('ringText').textContent = todayPct + '%';

        // Quote
        const q = Utils.randomQuote();
        document.getElementById('quoteText').textContent = `"${q.text}"`;
        document.getElementById('quoteAuthor').textContent = `— ${q.author}`;

        // Weekly progress bars
        renderWeekly();
    }

    function renderWeekly() {
        const habits = HabitStorage.getHabits();
        const comps = HabitStorage.getCompletions();
        const now = new Date();
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        // Get last 7 days
        let html = '';
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const ds = Utils.formatDate(d);
            let done = 0;
            habits.forEach(h => { if (comps[h.id] && comps[h.id][ds]) done++; });
            const pct = habits.length > 0 ? Math.round((done / habits.length) * 100) : 0;
            const dayLabel = i === 0 ? 'Today' : dayNames[d.getDay()];
            html += `
                <div class="week-day">
                    <div class="week-pct">${pct}%</div>
                    <div class="week-bar" data-h="${Math.max(pct, 4)}"></div>
                    <div class="week-label">${dayLabel}</div>
                </div>`;
        }
        document.getElementById('weeklyBars').innerHTML = html;
        // Staggered bar fill animation
        requestAnimationFrame(() => {
            document.querySelectorAll('.week-bar[data-h]').forEach((bar, i) => {
                setTimeout(() => { bar.style.height = bar.dataset.h + '%'; }, i * 60);
            });
        });
    }

    /** Called by other modules after data changes to refresh dashboard stats */
    function refresh() {
        updateDashboard();
    }

    // Initialize on DOM ready
    document.addEventListener('DOMContentLoaded', init);

    return { refresh, updateDashboard, navigateTo };
})();
