/**
 * Chart Manager — Creates and updates Chart.js visualizations
 * Uses Chart.js 4.x loaded via CDN
 */
const ChartManager = (() => {
    let charts = {};

    /** Detect dark mode for chart theming */
    function isDark() { return document.documentElement.dataset.theme === 'dark'; }
    function txtColor() { return isDark() ? '#aaa' : '#666'; }
    function gridColor() { return isDark() ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)'; }

    /** Destroy all existing charts before re-rendering */
    function destroyAll() {
        Object.values(charts).forEach(c => { if (c) c.destroy(); });
        charts = {};
    }

    /** Bar chart: completion % per habit */
    function barChart() {
        const habits = HabitStorage.getHabits();
        if (!habits.length) return;
        const comps = HabitStorage.getCompletions();
        const now = new Date();
        const day = now.getDate();

        const labels = habits.map(h => h.name);
        const data = habits.map(h => {
            const hc = comps[h.id] || {};
            let count = 0;
            for (let d = 1; d <= day; d++) {
                if (hc[Utils.formatDate(new Date(now.getFullYear(), now.getMonth(), d))]) count++;
            }
            return Math.round((count / day) * 100);
        });
        const colors = habits.map(h => Utils.getCat(h.category).color);

        const ctx = document.getElementById('chartBar');
        if (charts.bar) charts.bar.destroy();
        charts.bar = new Chart(ctx, {
            type: 'bar',
            data: {
                labels,
                datasets: [{ label: 'Completion %', data, backgroundColor: colors.map(c => c + '99'), borderColor: colors, borderWidth: 2, borderRadius: 8 }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { color: txtColor() }, grid: { color: gridColor() } },
                    x: { ticks: { color: txtColor() }, grid: { display: false } }
                }
            }
        });
    }

    /** Line chart: daily completion trend (overall %) */
    function lineChart() {
        const habits = HabitStorage.getHabits();
        if (!habits.length) return;
        const comps = HabitStorage.getCompletions();
        const now = new Date();
        const day = now.getDate();
        const labels = [], data = [];

        for (let d = 1; d <= day; d++) {
            const ds = Utils.formatDate(new Date(now.getFullYear(), now.getMonth(), d));
            labels.push(d);
            let done = 0;
            habits.forEach(h => { if (comps[h.id] && comps[h.id][ds]) done++; });
            data.push(Math.round((done / habits.length) * 100));
        }

        const ctx = document.getElementById('chartLine');
        if (charts.line) charts.line.destroy();
        charts.line = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Daily Completion %', data,
                    borderColor: '#4361ee', backgroundColor: 'rgba(67,97,238,0.1)',
                    fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: '#4361ee', borderWidth: 2
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, max: 100, ticks: { color: txtColor() }, grid: { color: gridColor() } },
                    x: { ticks: { color: txtColor() }, grid: { display: false } }
                }
            }
        });
    }

    /** Pie chart: category-wise completion */
    function pieChart() {
        const habits = HabitStorage.getHabits();
        if (!habits.length) return;
        const comps = HabitStorage.getCompletions();
        const now = new Date();
        const day = now.getDate();

        // Group by category
        const catData = {};
        habits.forEach(h => {
            const hc = comps[h.id] || {};
            let count = 0;
            for (let d = 1; d <= day; d++) {
                if (hc[Utils.formatDate(new Date(now.getFullYear(), now.getMonth(), d))]) count++;
            }
            const cat = h.category;
            if (!catData[cat]) catData[cat] = { total: 0, done: 0 };
            catData[cat].total += day;
            catData[cat].done += count;
        });

        const labels = Object.keys(catData);
        const data = labels.map(c => Math.round((catData[c].done / catData[c].total) * 100));
        const colors = labels.map(c => Utils.getCat(c).color);

        const ctx = document.getElementById('chartPie');
        if (charts.pie) charts.pie.destroy();
        charts.pie = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels,
                datasets: [{ data, backgroundColor: colors.map(c => c + 'cc'), borderColor: colors, borderWidth: 2 }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { color: txtColor(), padding: 16, usePointStyle: true } } }
            }
        });
    }

    /** Sleep trend: line chart of hours per day this month */
    function sleepChart() {
        const sleep = HabitStorage.getSleep();
        const now = new Date();
        const day = now.getDate();
        const labels = [], data = [];

        for (let d = 1; d <= day; d++) {
            const ds = Utils.formatDate(new Date(now.getFullYear(), now.getMonth(), d));
            labels.push(d);
            data.push(sleep[ds] ? (sleep[ds].hours || 0) : 0);
        }

        const ctx = document.getElementById('chartSleep');
        if (charts.sleep) charts.sleep.destroy();
        charts.sleep = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Sleep Hours', data,
                    borderColor: '#7209b7', backgroundColor: 'rgba(114,9,183,0.1)',
                    fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: '#7209b7', borderWidth: 2
                }]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, max: 12, ticks: { color: txtColor() }, grid: { color: gridColor() } },
                    x: { ticks: { color: txtColor() }, grid: { display: false } }
                }
            }
        });
    }

    /** Render or re-render all charts */
    function renderAll() {
        destroyAll();
        barChart();
        lineChart();
        pieChart();
        sleepChart();
    }

    return { renderAll, destroyAll };
})();
