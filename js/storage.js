/**
 * Storage Module — Handles all localStorage persistence
 * Keys are namespaced with 'hf_' to avoid collisions
 */
const HabitStorage = (() => {
    const KEYS = {
        HABITS: 'hf_habits',
        COMPLETIONS: 'hf_completions',
        SLEEP: 'hf_sleep',
        SETTINGS: 'hf_settings',
        NOTES: 'hf_notes'
    };

    function get(key, fallback) {
        try {
            const d = localStorage.getItem(key);
            return d ? JSON.parse(d) : fallback;
        } catch { return fallback; }
    }

    function set(key, val) {
        try { localStorage.setItem(key, JSON.stringify(val)); }
        catch (e) { console.error('Storage error:', e); }
    }

    return {
        getHabits: () => get(KEYS.HABITS, []),
        saveHabits: (h) => set(KEYS.HABITS, h),
        getCompletions: () => get(KEYS.COMPLETIONS, {}),
        saveCompletions: (c) => set(KEYS.COMPLETIONS, c),
        getSleep: () => get(KEYS.SLEEP, {}),
        saveSleep: (s) => set(KEYS.SLEEP, s),
        getNotes: () => get(KEYS.NOTES, {}),
        saveNotes: (n) => set(KEYS.NOTES, n),
        getSettings: () => get(KEYS.SETTINGS, { theme: 'light' }),
        saveSettings: (s) => set(KEYS.SETTINGS, s),

        /** Export all data as JSON string */
        exportAll() {
            return JSON.stringify({
                habits: get(KEYS.HABITS, []),
                completions: get(KEYS.COMPLETIONS, {}),
                sleep: get(KEYS.SLEEP, {}),
                notes: get(KEYS.NOTES, {}),
                exportDate: new Date().toISOString()
            }, null, 2);
        }
    };
})();
