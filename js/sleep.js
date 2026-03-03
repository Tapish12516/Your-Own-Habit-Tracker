/**
 * Sleep Tracker — Log sleep hours & quality, calculate averages and consistency
 */
const SleepTracker = (() => {
    let currentDate = null;

    /** Open sleep logging modal for a specific date */
    function openModal(dateStr) {
        if (new Date(dateStr + 'T23:59:59') > new Date()) {
            Utils.showToast('Cannot log sleep for future dates');
            return;
        }
        currentDate = dateStr;
        const data = HabitStorage.getSleep()[dateStr];
        document.getElementById('sleepDate').value = dateStr;
        document.getElementById('sleepHours').value = data ? (data.hours || '') : '';
        document.getElementById('sleepWell').checked = data ? data.slept !== false : true;
        document.getElementById('sleepModal').classList.add('active');
    }

    /** Save sleep entry from modal */
    function save() {
        if (!currentDate) return;
        const hours = parseFloat(document.getElementById('sleepHours').value) || 0;
        const slept = document.getElementById('sleepWell').checked;
        const data = HabitStorage.getSleep();
        data[currentDate] = { hours, slept };
        HabitStorage.saveSleep(data);
        document.getElementById('sleepModal').classList.remove('active');
        CalendarView.render();
        if (typeof App !== 'undefined') App.refresh();
        Utils.showToast('Sleep data saved');
    }

    /** Average hours for the current month (entries with hours > 0) */
    function avgHours() {
        const data = HabitStorage.getSleep();
        const entries = Object.values(data).filter(s => s.hours > 0);
        if (!entries.length) return 0;
        return (entries.reduce((sum, s) => sum + s.hours, 0) / entries.length).toFixed(1);
    }

    /**
     * Sleep consistency score for current month:
     * % of days where user slept well AND got 6-9 hours
     */
    function consistencyScore() {
        const data = HabitStorage.getSleep();
        const now = new Date();
        const dayCount = now.getDate();
        let good = 0;
        for (let d = 1; d <= dayCount; d++) {
            const ds = Utils.formatDate(new Date(now.getFullYear(), now.getMonth(), d));
            const e = data[ds];
            if (e && e.slept && e.hours >= 6 && e.hours <= 9) good++;
        }
        return dayCount > 0 ? Math.round((good / dayCount) * 100) : 0;
    }

    return { openModal, save, avgHours, consistencyScore };
})();
