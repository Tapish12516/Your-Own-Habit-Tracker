/**
 * AI Insights Module — Rule-based analysis generating smart habit recommendations
 * Analyzes stored habit data and produces human-readable insights
 */
const AIInsights = (() => {

    /** Run all analyses and return an array of insight objects */
    function analyze() {
        const habits = HabitStorage.getHabits();
        const comps = HabitStorage.getCompletions();
        const sleep = HabitStorage.getSleep();
        const insights = [];

        if (!habits.length) return insights;

        const now = new Date();
        const day = now.getDate();
        const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        // Pre-compute per-habit stats
        const stats = habits.map(h => {
            const hc = comps[h.id] || {};
            let done = 0;
            const dayOfWeekDone = [0, 0, 0, 0, 0, 0, 0];
            const dayOfWeekTotal = [0, 0, 0, 0, 0, 0, 0];
            for (let d = 1; d <= day; d++) {
                const dt = new Date(now.getFullYear(), now.getMonth(), d);
                const ds = Utils.formatDate(dt);
                const dow = dt.getDay();
                dayOfWeekTotal[dow]++;
                if (hc[ds]) { done++; dayOfWeekDone[dow]++; }
            }
            return { habit: h, done, total: day, rate: day > 0 ? done / day : 0, dayOfWeekDone, dayOfWeekTotal };
        });

        // 1. Most consistent habit
        const best = stats.reduce((a, b) => a.rate > b.rate ? a : b);
        if (best.rate > 0) {
            insights.push({
                icon: '🏆', type: 'tip',
                title: 'Most Consistent Habit',
                text: `You are most consistent with "${best.habit.name}" (${Math.round(best.rate * 100)}% completion). Keep it up!`
            });
        }

        // 2. Most skipped habit
        const worst = stats.reduce((a, b) => a.rate < b.rate ? a : b);
        if (stats.length > 1 && worst.rate < best.rate) {
            insights.push({
                icon: '⚠️', type: 'warn',
                title: 'Most Skipped Habit',
                text: `"${worst.habit.name}" has the lowest completion at ${Math.round(worst.rate * 100)}%. Try setting a specific time for it.`
            });
        }

        // 3. Best performance day of week
        const dowTotals = [0, 0, 0, 0, 0, 0, 0];
        const dowDone = [0, 0, 0, 0, 0, 0, 0];
        stats.forEach(s => {
            for (let i = 0; i < 7; i++) { dowTotals[i] += s.dayOfWeekTotal[i]; dowDone[i] += s.dayOfWeekDone[i]; }
        });
        const dowRates = dowTotals.map((t, i) => t > 0 ? dowDone[i] / t : 0);
        const bestDow = dowRates.indexOf(Math.max(...dowRates));
        if (dowRates[bestDow] > 0) {
            insights.push({
                icon: '📅', type: 'info',
                title: 'Best Performance Day',
                text: `${DAY_NAMES[bestDow]} is your strongest day with ${Math.round(dowRates[bestDow] * 100)}% average completion.`
            });
        }

        // 4. Weakest day of week
        const validDowRates = dowRates.map((r, i) => dowTotals[i] > 0 ? r : Infinity);
        const worstDow = validDowRates.indexOf(Math.min(...validDowRates));
        if (worstDow !== bestDow && validDowRates[worstDow] < Infinity) {
            insights.push({
                icon: '📉', type: 'alert',
                title: 'Weakest Day',
                text: `${DAY_NAMES[worstDow]} is your weakest day (${Math.round(dowRates[worstDow] * 100)}%). Consider lighter goals for that day.`
            });
        }

        // 5. Category analysis
        const catRates = {};
        stats.forEach(s => {
            const cat = s.habit.category;
            if (!catRates[cat]) catRates[cat] = [];
            catRates[cat].push(s.rate);
        });
        const catAvgs = Object.entries(catRates).map(([cat, rates]) => ({
            cat, avg: rates.reduce((a, b) => a + b, 0) / rates.length
        }));
        if (catAvgs.length > 1) {
            const bestCat = catAvgs.reduce((a, b) => a.avg > b.avg ? a : b);
            insights.push({
                icon: '🏅', type: 'tip',
                title: 'Strongest Category',
                text: `You are most consistent with ${bestCat.cat} habits (${Math.round(bestCat.avg * 100)}% average).`
            });
        }

        // 6. Weekend vs weekday analysis
        const weekdayRate = [1, 2, 3, 4, 5].reduce((s, i) => s + dowRates[i], 0) / 5;
        const weekendRate = [0, 6].reduce((s, i) => s + dowRates[i], 0) / 2;
        if (weekendRate < weekdayRate * 0.7 && weekendRate < 1) {
            // find which categories are skipped on weekends
            const skippedCats = [];
            stats.forEach(s => {
                const wkendDone = s.dayOfWeekDone[0] + s.dayOfWeekDone[6];
                const wkendTotal = s.dayOfWeekTotal[0] + s.dayOfWeekTotal[6];
                if (wkendTotal > 0 && wkendDone / wkendTotal < 0.3) {
                    if (!skippedCats.includes(s.habit.category)) skippedCats.push(s.habit.category);
                }
            });
            const catText = skippedCats.length ? `, especially ${skippedCats.join(' and ')} habits` : '';
            insights.push({
                icon: '🗓️', type: 'warn',
                title: 'Weekend Dip',
                text: `You skip habits mostly on weekends${catText}. Try lighter weekend routines.`
            });
        }

        // 7. Sleep vs productivity correlation
        const sleepEntries = Object.keys(sleep).filter(ds => {
            const dt = new Date(ds + 'T12:00:00');
            return dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear() && sleep[ds].hours > 0;
        });
        if (sleepEntries.length >= 5) {
            // Compare completion on good sleep days vs bad sleep days
            let goodSleepComp = 0, goodCount = 0, badSleepComp = 0, badCount = 0;
            sleepEntries.forEach(ds => {
                const s = sleep[ds];
                let dayDone = 0;
                habits.forEach(h => { if (comps[h.id] && comps[h.id][ds]) dayDone++; });
                const dayRate = habits.length > 0 ? dayDone / habits.length : 0;
                if (s.hours >= 7 && s.slept) { goodSleepComp += dayRate; goodCount++; }
                else { badSleepComp += dayRate; badCount++; }
            });
            const goodAvg = goodCount > 0 ? goodSleepComp / goodCount : 0;
            const badAvg = badCount > 0 ? badSleepComp / badCount : 0;

            if (goodCount > 0 && badCount > 0 && goodAvg > badAvg * 1.2) {
                insights.push({
                    icon: '😴', type: 'info',
                    title: 'Sleep & Productivity',
                    text: `On well-rested days, your completion is ${Math.round(goodAvg * 100)}% vs ${Math.round(badAvg * 100)}% on poor sleep days. Prioritize consistent sleep!`
                });
            } else if (badCount > goodCount) {
                insights.push({
                    icon: '⚡', type: 'alert',
                    title: 'Sleep Affecting Habits',
                    text: `Inconsistent sleep may be affecting your habit streaks. Most of your days had below-optimal sleep.`
                });
            }
        }

        // 7b. Weekday vs weekend sleep pattern
        if (sleepEntries.length >= 4) {
            let wdH = 0, wdN = 0, weH = 0, weN = 0;
            sleepEntries.forEach(ds => {
                const dow = new Date(ds + 'T12:00:00').getDay();
                const h = sleep[ds].hours;
                if (dow === 0 || dow === 6) { weH += h; weN++; }
                else { wdH += h; wdN++; }
            });
            const wdAvg = wdN > 0 ? wdH / wdN : 0;
            const weAvg = weN > 0 ? weH / weN : 0;
            if (wdN > 0 && weN > 0 && Math.abs(wdAvg - weAvg) > 0.5) {
                const less = wdAvg < weAvg ? 'weekdays' : 'weekends';
                insights.push({
                    icon: '🌙', type: 'info',
                    title: 'Sleep Pattern',
                    text: `You sleep less on ${less} (${Math.min(wdAvg, weAvg).toFixed(1)}h vs ${Math.max(wdAvg, weAvg).toFixed(1)}h). Consistent sleep timing improves habit performance.`
                });
            }
            const totalAvg = (wdH + weH) / (wdN + weN);
            if (totalAvg > 0 && totalAvg < 7) {
                insights.push({
                    icon: '💤', type: 'warn',
                    title: 'Sleep Below Optimal',
                    text: `Your average sleep is ${totalAvg.toFixed(1)}h. Research shows 7-9 hours optimizes focus and habit consistency.`
                });
            }
        }

        // 8. Streak insight
        const streaks = habits.map(h => ({ name: h.name, streak: HabitManager.getStreak(h.id) }));
        const longestStreak = streaks.reduce((a, b) => a.streak > b.streak ? a : b, { streak: 0 });
        if (longestStreak.streak >= 3) {
            insights.push({
                icon: '🔥', type: 'tip',
                title: 'Streak Champion',
                text: `"${longestStreak.name}" has a ${longestStreak.streak}-day streak! Don't break the chain.`
            });
        }

        // 9. Overall progress
        const overallRate = stats.reduce((s, st) => s + st.rate, 0) / stats.length;
        if (overallRate >= 0.8) {
            insights.push({ icon: '🌟', type: 'tip', title: 'Outstanding!', text: `Your overall completion is ${Math.round(overallRate * 100)}%. You're crushing it!` });
        } else if (overallRate < 0.3 && day > 5) {
            insights.push({ icon: '💪', type: 'alert', title: 'Room to Grow', text: `Overall completion is ${Math.round(overallRate * 100)}%. Start with just one habit per day and build from there.` });
        }

        return insights;
    }

    /** Render insights to the page */
    function render() {
        const box = document.getElementById('insightsBox');
        const insights = analyze();

        if (!insights.length) {
            box.innerHTML = '<div class="no-data"><div style="font-size:3rem;margin-bottom:12px">🤖</div><h3>Not enough data yet</h3><p>Add some habits, log a few days, and come back for personalized insights!</p></div>';
            return;
        }

        box.innerHTML = insights.map((ins, i) => `
            <div class="insight-card ${ins.type}">
                <span class="ins-icon">${ins.icon}</span>
                <h4>${ins.title}</h4>
                <p>${ins.text}</p>
            </div>
        `).join('');

        // Trigger staggered reveal animation
        if (typeof UI !== 'undefined') UI.revealInsights();
    }

    return { render };
})();
