/**
 * Utility helpers used across all modules
 */
const Utils = (() => {
    /** Format a Date object as 'YYYY-MM-DD' in local timezone */
    function formatDate(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    /** Get today's date string */
    function today() { return formatDate(new Date()); }

    /** Show a toast notification */
    let toastTimer;
    function showToast(msg) {
        const el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
    }

    /** Get day of week name (short) */
    function dayName(dateStr) {
        return new Date(dateStr + 'T12:00:00').toLocaleDateString('en', { weekday: 'short' });
    }

    /** Motivational quotes */
    const QUOTES = [
        { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
        { text: "Small daily improvements are the key to staggering long-term results.", author: "Robin Sharma" },
        { text: "We are what we repeatedly do. Excellence is not an act, but a habit.", author: "Aristotle" },
        { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
        { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
        { text: "Your net worth to the world is usually determined by what remains after your bad habits are subtracted from your good ones.", author: "Benjamin Franklin" },
        { text: "Good habits formed at youth make all the difference.", author: "Aristotle" },
        { text: "Chains of habit are too light to be felt until they are too heavy to be broken.", author: "Warren Buffett" },
        { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
        { text: "It does not matter how slowly you go, as long as you do not stop.", author: "Confucius" },
        { text: "Drop by drop is the water pot filled.", author: "Buddha" },
        { text: "A journey of a thousand miles begins with a single step.", author: "Lao Tzu" }
    ];

    function randomQuote() {
        // Use the day of the year to provide a stable daily quote
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 0);
        const dayOfYear = Math.floor((now - start) / 86400000);
        return QUOTES[dayOfYear % QUOTES.length];
    }

    /** Category definitions with colors and icons */
    const CATEGORIES = {
        Study: { color: '#4361ee', icon: '📚', bg: 'rgba(67,97,238,0.12)' },
        Health: { color: '#06d6a0', icon: '💚', bg: 'rgba(6,214,160,0.12)' },
        Fitness: { color: '#ef476f', icon: '💪', bg: 'rgba(239,71,111,0.12)' },
        Custom: { color: '#7209b7', icon: '⭐', bg: 'rgba(114,9,183,0.12)' }
    };

    function getCat(name) { return CATEGORIES[name] || CATEGORIES.Custom; }

    return { formatDate, today, showToast, dayName, randomQuote, CATEGORIES, getCat };
})();
