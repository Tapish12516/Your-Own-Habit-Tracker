# 🌿 HabitFlow — Premium Monthly Habit Tracker

**HabitFlow** is a modern, responsive, and visually stunning web application designed to help students and professionals build lasting habits. Built with **Vanilla JavaScript, CSS, and HTML**, it offers a premium user experience with glassmorphism design, smooth micro-interactions, and deep data insights.

![HabitFlow Hero](https://via.placeholder.com/800x400?text=HabitFlow+Dashboard+Preview)

---

## ✨ Key Features

### 📊 Comprehensive Dashboard
*   **Real-time Stats**: Total habits, completion percentage, current streak, and sleep consistency.
*   **Progress Visualization**: Animated radial progress bars and weekly completion charts.
*   **Daily Motivation**: Curated daily quotes provided by a stable rule-based engine.

### 🔥 Smart Tooltip System
*   **Global Tooltips**: Hover over any stat, button, or card for a one-line explanation.
*   **Interactive Design**: Dynamic positioning (auto-clamped to viewport) with smooth move/fade animations.

### 📅 Advanced Calendar Grid
*   **GitHub-Style HeatMap**: Visualization of habit completion intensity across the month.
*   **Daily Notes**: Log specific achievements or reflections for any day with a dedicated 📝 system.
*   **Tooltips & Status**: Hover over cells to see the exact date and completion status.
*   **Sleep Tracking**: Integrated row for logging sleep duration and quality.

### 🤖 AI-Driven Insights
*   **Rule-based Analysis**: Scans your habit and sleep data to provide personalized advice.
*   **Pattern Recognition**: Compares weekday vs. weekend performance and sleep-to-habit correlation.

### 🎨 Premium UI/UX
*   **Glassmorphism**: Elegant translucent cards with backdrop blur effects.
*   **Dynamic Background**: Floating animated gradient orbs for a lively feel.
*   **Dark Mode**: Native, high-contrast dark theme with system persistence.
*   **Micro-interactions**: Ripple effects on buttons, tick-glow animations on completion, and satisfying toast notifications.

---

## 🛠️ Tech Stack

*   **HTML5**: Semantic tags for accessibility and SEO.
*   **CSS3**: Custom variables, Flexbox/Grid, and complex animations.
*   **Vanilla JS**: Modular architecture (Storage, UI, Calendar, Habits, AI).
*   **Chart.js**: Rendered via CDN for lightweight habit analytics.
*   **LocalStorage**: 100% offline data persistence (no backend required).

---

## 📂 Project Structure

```text
Habit Tracker/
├── index.html         # Main app structure & modal definitions
├── css/
│   └── style.css      # Core styles, glassmorphism, & animations
└── js/
    ├── app.js         # App initialization & dashboard logic
    ├── calendar.js    # Grid rendering & habit/note toggling
    ├── habits.js      # Habit CRUD operations
    ├── storage.js     # LocalStorage persistence & data export
    ├── sleep.js       # Sleep tracking modal & logic
    ├── ai-insights.js # Analytical engine for user advice
    ├── charts.js      # Chart.js integration for analytics
    ├── ui.js          # Ripple, counters, and tooltip animations
    └── utils.js       # Date formatting & common helpers
```

---

## 🚀 How to Use

1.  **Clone/Download** the repository.
2.  Open `index.html` in any modern web browser.
3.  **No installation required** (Pure frontend).
4.  To host locally: Use a simple server like `npx http-server` or VS Code Live Server to ensure all script modules load correctly.

---

## 💾 Data Management
*   All your data stays in your browser's **LocalStorage**.
*   **Export**: Built-in JSON export feature to backup your habits and notes.
*   **Privacy**: Your data never leaves your device.

---

## 📜 License
Developed for personal productivity and portfolio demonstration. Built by **HabitFlow Team**.
