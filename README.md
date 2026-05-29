# FinFlow | Personal Finance Tracker

FinFlow is a premium, responsive, and interactive Personal Finance Tracker web application designed to help users manage their income, track expenses, and visualize their budget breakdowns in real-time. Built with a stunning dark/light glassmorphic layout, it delivers a state-of-the-art interface utilizing clean typography, custom neon alerts, and smooth micro-interactions.

---

## Key Features

1. **Transaction Management**: 
   - Add income with dedicated sources (Salary, Freelance, Investments, etc.).
   - Track expenses with a comprehensive set of categories (Food, Housing, Utilities, Transportation, Entertainment, Shopping, Health, and more).
   - Graceful delete options with slide-out animations.
2. **Interactive Visualizations**:
   - Dynamic **Category Breakdown** using a customized Chart.js doughnut chart.
   - Real-time **Expense-to-Income budget ratio indicator** with warning status feedback if spending exceeds 80% of income.
3. **Advanced Log Filtering**:
   - Instant search filtering by transaction description.
   - Dropdown filters to isolate logs by transaction type (Income/Expense), Category, or dynamic Date Month/Year blocks.
4. **Data Persistence**:
   - Synchronizes transaction data, filter states, and active theme automatically via browser `localStorage`.
5. **Dynamic Theming System**:
   - Toggle seamlessly between a dark theme (deep-space slate and glowing neon highlights) and a crisp, light glassmorphism theme.
6. **Fully Responsive Layout**:
   - Adaptive CSS Grid and Flexbox views optimized for mobile (375px), tablet (768px), and widescreen desktop layouts.

---

## File and Folder Structure

```
FinFlow/
├── index.html           # Main semantic HTML structure
├── css/
│   └── styles.css       # Design variables, themes, animations, & glassmorphism
└── js/
    └── app.js           # State management, filter logic, calculations, & Chart.js
```

---

## Technologies Used

- **Core**: HTML5, Vanilla CSS3 (Custom Properties, Backdrop Filters), ES6 JavaScript
- **Visuals & Iconography**: Font Awesome v6 (vector graphics), Google Fonts (Outfit, Plus Jakarta Sans)
- **Charts Engine**: Chart.js (via secure CDN link)

---

## Installation & Running Locally

FinFlow is built entirely with client-side vanilla technologies, meaning no build pipelines or npm installations are required to run the dashboard.

### Option 1: Direct File Open
1. Download or clone this repository to your computer.
2. Double-click the `index.html` file or drag it into any web browser (Chrome, Safari, Edge, Firefox).

### Option 2: Live Local Server (Recommended)
To run using a lightweight local web server:
- If you have **Node.js** installed, run:
  ```bash
  npx serve .
  ```
- If you have **Python** installed, run:
  ```bash
  python3 -m http.server 8000
  ```
Then visit `http://localhost:8000` (or the port specified) in your browser.

---

## Future Enhancements

- [ ] **Multi-Currency Support**: Allow users to toggle between different currency units ($, €, £, etc.) with automated conversion rates.
- [ ] **Budget Limit Alerts**: Set custom monthly budgets for specific categories (e.g. Shopping cap) and display visual warnings when nearing thresholds.
- [ ] **Recurring Transactions Scheduler**: Automate monthly entries like rent, subscriptions, or salaries.
- [ ] **Data Export**: Export transaction history to CSV or download clean monthly summary reports as PDF documents.
