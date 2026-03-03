/**
 * Habit Manager — CRUD operations for habits, rendering habit cards
 */
const HabitManager = (() => {
    let editingId = null;

    /** Add a new habit */
    function addHabit(name, category) {
        const habits = HabitStorage.getHabits();
        habits.push({
            id: 'h_' + Date.now(),
            name: name.trim(),
            category,
            createdAt: Utils.today()
        });
        HabitStorage.saveHabits(habits);
    }

    /** Edit an existing habit */
    function editHabit(id, name, category) {
        const habits = HabitStorage.getHabits();
        const h = habits.find(x => x.id === id);
        if (h) { h.name = name.trim(); h.category = category; }
        HabitStorage.saveHabits(habits);
    }

    /** Delete a habit and its completion data */
    function deleteHabit(id) {
        HabitStorage.saveHabits(HabitStorage.getHabits().filter(h => h.id !== id));
        const c = HabitStorage.getCompletions();
        delete c[id];
        HabitStorage.saveCompletions(c);
    }

    /** Calculate current streak for a habit (consecutive days ending today) */
    function getStreak(habitId) {
        const comps = HabitStorage.getCompletions()[habitId] || {};
        let streak = 0;
        // Normalize today to midnight for clean comparison
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        for (let i = 0; i < 365; i++) {
            const dt = new Date(d);
            dt.setDate(dt.getDate() - i);
            if (comps[Utils.formatDate(dt)]) streak++;
            else break;
        }
        return streak;
    }

    /** Get completion rate for the current month (up to today) */
    function getMonthRate(habitId) {
        const comps = HabitStorage.getCompletions()[habitId] || {};
        const now = new Date();
        const day = now.getDate();
        let done = 0;
        for (let d = 1; d <= day; d++) {
            const ds = Utils.formatDate(new Date(now.getFullYear(), now.getMonth(), d));
            if (comps[ds]) done++;
        }
        return day > 0 ? Math.round((done / day) * 100) : 0;
    }

    /** Render habit cards to the grid */
    function render() {
        const habits = HabitStorage.getHabits();
        const grid = document.getElementById('habitsGrid');
        const empty = document.getElementById('habitsEmpty');

        if (!habits.length) {
            grid.style.display = 'none';
            empty.style.display = 'block';
            return;
        }
        grid.style.display = 'grid';
        empty.style.display = 'none';

        grid.innerHTML = habits.map(h => {
            const cat = Utils.getCat(h.category);
            const streak = getStreak(h.id);
            const rate = getMonthRate(h.id);
            return `
            <div class="habit-card" style="border-left-color:${cat.color}">
                <div class="habit-card-top">
                    <span class="h-icon">${cat.icon}</span>
                    <div class="habit-actions">
                        <button class="btn-sm" onclick="HabitManager.openEdit('${h.id}')" title="Edit">✏️</button>
                        <button class="btn-sm" onclick="HabitManager.remove('${h.id}')" title="Delete">🗑️</button>
                    </div>
                </div>
                <div class="habit-name">${h.name}</div>
                <span class="habit-badge" style="background:${cat.bg};color:${cat.color}">${h.category}</span>
                <div class="habit-stats">
                    <div><div class="habit-stat-val">🔥 ${streak}</div><div class="habit-stat-lbl">Streak</div></div>
                    <div><div class="habit-stat-val">${rate}%</div><div class="habit-stat-lbl">This Month</div></div>
                </div>
            </div>`;
        }).join('');
    }

    /** Open edit modal for a habit */
    function openEdit(id) {
        const h = HabitStorage.getHabits().find(x => x.id === id);
        if (!h) return;
        editingId = id;
        document.getElementById('modalTitle').textContent = 'Edit Habit';
        document.getElementById('habitName').value = h.name;
        document.getElementById('habitCat').value = h.category;
        document.getElementById('habitModal').classList.add('active');
    }

    /** Delete with confirmation */
    function remove(id) {
        if (!confirm('Delete this habit? This action cannot be undone.')) return;
        deleteHabit(id);
        render();
        if (typeof App !== 'undefined') App.refresh();
        Utils.showToast('Habit deleted');
    }

    return {
        addHabit, editHabit, deleteHabit, getStreak, getMonthRate,
        render, openEdit, remove,
        getEditingId: () => editingId,
        setEditingId: (id) => { editingId = id; }
    };
})();
