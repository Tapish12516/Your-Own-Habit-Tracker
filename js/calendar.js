/**
 * Calendar View — Monthly grid with heatmap, habit completion toggle, and sleep row
 */
const CalendarView = (() => {
    let curMonth = new Date().getMonth();
    let curYear = new Date().getFullYear();

    const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    const HEAT = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'];

    function daysInMonth(m, y) { return new Date(y, m + 1, 0).getDate(); }
    function heatColor(pct) {
        if (pct === 0) return HEAT[0];
        if (pct <= 25) return HEAT[1];
        if (pct <= 50) return HEAT[2];
        if (pct <= 75) return HEAT[3];
        return HEAT[4];
    }

    /** Render the full calendar grid */
    function render() {
        const habits = HabitStorage.getHabits();
        const comps = HabitStorage.getCompletions();
        const sleep = HabitStorage.getSleep();
        const notes = HabitStorage.getNotes();
        const days = daysInMonth(curMonth, curYear);
        const todayStr = Utils.today();
        const grid = document.getElementById('calendarGrid');
        document.getElementById('calMonth').textContent = `${MONTH_NAMES[curMonth]} ${curYear}`;

        let html = '<div class="cal-table">';

        // Header row — day numbers
        html += '<div class="cal-row cal-header"><div class="cal-label">Habit</div>';
        for (let d = 1; d <= days; d++) {
            const ds = Utils.formatDate(new Date(curYear, curMonth, d));
            const dn = new Date(curYear, curMonth, d).toLocaleDateString('en', { weekday: 'narrow' });
            const isToday = ds === todayStr;
            html += `<div class="cal-day ${isToday ? 'today' : ''}">${d}<br><span class="day-name">${dn}</span></div>`;
        }
        html += '</div>';

        // One row per habit
        habits.forEach(h => {
            const cat = Utils.getCat(h.category);
            html += `<div class="cal-row"><div class="cal-label" style="color:${cat.color}">${cat.icon} ${h.name}</div>`;
            for (let d = 1; d <= days; d++) {
                const ds = Utils.formatDate(new Date(curYear, curMonth, d));
                const done = comps[h.id] && comps[h.id][ds];
                const isToday = ds === todayStr;
                const future = new Date(curYear, curMonth, d) > new Date();
                const tipDate = new Date(curYear, curMonth, d).toLocaleDateString('en', { month: 'short', day: 'numeric', weekday: 'short' });
                const tip = `${tipDate} · ${done ? '✓ Done' : 'Not done'}`;
                html += `<div class="cal-cell ${done ? 'completed' : ''} ${isToday ? 'today' : ''} ${future ? 'future' : ''}"
                          data-habit="${h.id}" data-date="${ds}" data-tip="${tip}"
                          onclick="CalendarView.toggle(this)">${done ? '✓' : ''}</div>`;
            }
            html += '</div>';
        });

        // Sleep row
        html += `<div class="cal-row sleep-row"><div class="cal-label" style="color:#7c3aed">🌙 Sleep</div>`;
        for (let d = 1; d <= days; d++) {
            const ds = Utils.formatDate(new Date(curYear, curMonth, d));
            const s = sleep[ds];
            const future = new Date(curYear, curMonth, d) > new Date();
            let content = '', cls = '';
            if (s) {
                content = s.hours ? s.hours + 'h' : (s.slept ? '✓' : '✗');
                cls = s.slept ? 'sleep-good' : 'sleep-bad';
            }
            const tipDate = new Date(curYear, curMonth, d).toLocaleDateString('en', { month: 'short', day: 'numeric' });
            const tipSleep = s ? (s.hours ? `${s.hours}h sleep` : (s.slept ? 'Slept' : 'Not slept')) : 'Click to log';
            html += `<div class="cal-cell sleep-cell ${cls} ${future ? 'future' : ''}" data-tip="${tipDate} · ${tipSleep}"
                      data-date="${ds}" onclick="SleepTracker.openModal('${ds}')">${content}</div>`;
        }
        html += '</div>';

        // Notes row — one note per day
        html += `<div class="cal-row note-row"><div class="cal-label" style="color:#f59e0b">📝 Notes</div>`;
        for (let d = 1; d <= days; d++) {
            const ds = Utils.formatDate(new Date(curYear, curMonth, d));
            const hasNote = notes[ds] && notes[ds].trim().length > 0;
            const future = new Date(curYear, curMonth, d) > new Date();
            const tipDate = new Date(curYear, curMonth, d).toLocaleDateString('en', { month: 'short', day: 'numeric' });
            const tipText = hasNote ? 'View note' : 'Add note';
            html += `<div class="cal-cell note-cell ${hasNote ? 'has-note' : ''} ${future ? 'future' : ''}" data-tip="${tipDate} · ${tipText}"
                      data-date="${ds}" onclick="CalendarView.openNote('${ds}')">${hasNote ? '📝' : ''}</div>`;
        }
        html += '</div>';

        // Summary row — daily completion percentage with heatmap
        html += '<div class="cal-row cal-summary"><div class="cal-label">📊 Daily %</div>';
        for (let d = 1; d <= days; d++) {
            const ds = Utils.formatDate(new Date(curYear, curMonth, d));
            let done = 0;
            habits.forEach(h => { if (comps[h.id] && comps[h.id][ds]) done++; });
            const pct = habits.length ? Math.round((done / habits.length) * 100) : 0;
            html += `<div class="cal-cell summary-cell" style="background:${heatColor(pct)}" title="${pct}%">${pct > 0 ? pct : ''}</div>`;
        }
        html += '</div></div>';

        grid.innerHTML = html;
    }

    /** Toggle habit completion for a cell */
    function toggle(cell) {
        const hid = cell.dataset.habit, date = cell.dataset.date;
        if (!hid || !date) return;
        // Compare dates at midnight to prevent today being flagged as future
        const cellDate = new Date(date + 'T00:00:00');
        const todayMidnight = new Date();
        todayMidnight.setHours(0, 0, 0, 0);
        if (cellDate > todayMidnight) {
            Utils.showToast('Cannot mark future dates');
            return;
        }
        const c = HabitStorage.getCompletions();
        if (!c[hid]) c[hid] = {};
        const wasCompleted = !!c[hid][date];
        c[hid][date] ? delete c[hid][date] : (c[hid][date] = true);
        HabitStorage.saveCompletions(c);
        render();
        // Animate & toast when completing a habit
        if (!wasCompleted) {
            const newCell = document.querySelector(`.cal-cell[data-habit="${hid}"][data-date="${date}"]`);
            if (typeof UI !== 'undefined') UI.animateTick(newCell);
            Utils.showToast('✓ Habit completed!');
        }
        if (typeof App !== 'undefined') App.refresh();
    }

    function prev() { curMonth--; if (curMonth < 0) { curMonth = 11; curYear--; } render(); }
    function next() { curMonth++; if (curMonth > 11) { curMonth = 0; curYear++; } render(); }

    // ─── Daily Note Functions ────────────────────

    /** Open the note modal for a specific date */
    function openNote(dateStr) {
        // Block future dates
        const cellDate = new Date(dateStr + 'T00:00:00');
        const todayMidnight = new Date();
        todayMidnight.setHours(0, 0, 0, 0);
        if (cellDate > todayMidnight) return;

        const notes = HabitStorage.getNotes();
        const note = notes[dateStr] || '';
        // Format date for display
        const formatted = new Date(dateStr + 'T12:00:00').toLocaleDateString('en', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
        document.getElementById('noteDate').textContent = formatted;
        document.getElementById('noteText').value = note;
        // Show delete button only if note exists
        document.getElementById('noteDelete').style.display = note ? 'inline-flex' : 'none';
        // Store date on modal for save/delete
        document.getElementById('noteModal').dataset.date = dateStr;
        document.getElementById('noteModal').classList.add('active');
    }

    /** Save the current note */
    function saveNote() {
        const modal = document.getElementById('noteModal');
        const dateStr = modal.dataset.date;
        const text = document.getElementById('noteText').value.trim();
        const notes = HabitStorage.getNotes();
        if (text) {
            notes[dateStr] = text;
        } else {
            delete notes[dateStr];
        }
        HabitStorage.saveNotes(notes);
        modal.classList.remove('active');
        render();
        Utils.showToast(text ? '📝 Note saved' : 'Note cleared');
    }

    /** Delete the current note */
    function deleteNote() {
        const modal = document.getElementById('noteModal');
        const dateStr = modal.dataset.date;
        const notes = HabitStorage.getNotes();
        delete notes[dateStr];
        HabitStorage.saveNotes(notes);
        modal.classList.remove('active');
        render();
        Utils.showToast('Note deleted');
    }

    return { render, toggle, prev, next, openNote, saveNote, deleteNote, getMonth: () => curMonth, getYear: () => curYear };
})();
