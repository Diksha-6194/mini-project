/* ==========================================================================
   FINFLOW - APPLICATION LOGIC
   ========================================================================== */

// 1. App Categories Configuration
const CATEGORIES = {
    expense: [
        { id: 'food', label: 'Food & Dining', icon: 'fa-solid fa-utensils', color: '#f39c12' },
        { id: 'housing', label: 'Housing & Rent', icon: 'fa-solid fa-house', color: '#3498db' },
        { id: 'utilities', label: 'Utilities & Bills', icon: 'fa-solid fa-bolt', color: '#9b59b6' },
        { id: 'transport', label: 'Transportation', icon: 'fa-solid fa-car', color: '#1abc9c' },
        { id: 'entertainment', label: 'Entertainment', icon: 'fa-solid fa-film', color: '#e74c3c' },
        { id: 'shopping', label: 'Shopping', icon: 'fa-solid fa-bag-shopping', color: '#e84393' },
        { id: 'health', label: 'Health & Medical', icon: 'fa-solid fa-heart-pulse', color: '#2ecc71' },
        { id: 'other', label: 'Other Expenses', icon: 'fa-solid fa-circle-question', color: '#95a5a6' }
    ],
    income: [
        { id: 'salary', label: 'Salary & Wage', icon: 'fa-solid fa-briefcase', color: '#2ecc71' },
        { id: 'freelance', label: 'Freelance & Side Gig', icon: 'fa-solid fa-laptop-code', color: '#1dd1a1' },
        { id: 'investment', label: 'Investments', icon: 'fa-solid fa-chart-line', color: '#00d2d3' },
        { id: 'gift', label: 'Gifts & Awards', icon: 'fa-solid fa-gift', color: '#ff9ff3' },
        { id: 'other', label: 'Other Income', icon: 'fa-solid fa-wallet', color: '#7f8c8d' }
    ]
};

// 2. Application State
let state = {
    transactions: [],
    currentType: 'expense', // 'expense' or 'income' for form toggling
    filters: {
        search: '',
        type: 'all',
        category: 'all',
        month: 'all'
    },
    theme: 'dark'
};

// Global Chart Object
let categoryChart = null;

// ==========================================================================
// INITIALIZATION
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // A. Load state from LocalStorage
    const savedTransactions = localStorage.getItem('finflow_transactions');
    if (savedTransactions) {
        state.transactions = JSON.parse(savedTransactions);
    } else {
        // Seed default template data for visual excellence if empty
        state.transactions = getMockData();
        saveTransactionsToStorage();
    }

    const savedTheme = localStorage.getItem('finflow_theme');
    if (savedTheme) {
        state.theme = savedTheme;
    }
    
    // B. Set theme attribute and setup theme toggle click handler
    document.documentElement.setAttribute('data-theme', state.theme);
    const themeBtn = document.getElementById('theme-toggle');
    themeBtn.addEventListener('click', toggleTheme);

    // C. Set Default Date input value to Today
    const dateInput = document.getElementById('date-input');
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;

    // D. Display Today's Formatted Date in Header
    displayHeaderDate();

    // E. Populate inputs and dynamic options
    setTransactionType('expense'); // Default to expense form
    populateCategoryFilters();
    updateMonthFilterOptions();

    // F. Setup Initial Chart and calculations
    updateOverview();
    renderTransactionsList();
    initChart();
}

// Helper: Seed initial mock data for immediate user satisfaction
function getMockData() {
    const today = new Date();
    const formatDate = (daysAgo) => {
        const d = new Date(today);
        d.setDate(today.getDate() - daysAgo);
        return d.toISOString().split('T')[0];
    };
    
    return [
        { id: 'm1', description: 'Monthly Salary Payment', amount: 3500.00, type: 'income', category: 'salary', date: formatDate(10) },
        { id: 'm2', description: 'Apartment Rent Payment', amount: 1200.00, type: 'expense', category: 'housing', date: formatDate(9) },
        { id: 'm3', description: 'Whole Foods Grocery Run', amount: 154.20, type: 'expense', category: 'food', date: formatDate(6) },
        { id: 'm4', description: 'Upwork Web Design contract', amount: 650.00, type: 'income', category: 'freelance', date: formatDate(4) },
        { id: 'm5', description: 'Utility Gas & Power Bill', amount: 85.50, type: 'expense', category: 'utilities', date: formatDate(3) },
        { id: 'm6', description: 'Movie Ticket & Snacks Combo', amount: 24.00, type: 'expense', category: 'entertainment', date: formatDate(1) }
    ];
}

// ==========================================================================
// STATE & STORAGE UTILITIES
// ==========================================================================
function saveTransactionsToStorage() {
    localStorage.setItem('finflow_transactions', JSON.stringify(state.transactions));
}

// ==========================================================================
// THEME & VIEW ADJUSTMENTS
// ==========================================================================
function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    localStorage.setItem('finflow_theme', state.theme);
    
    // Update chart design text/grid color if active
    if (categoryChart) {
        updateChartThemeSettings();
    }
}

function displayHeaderDate() {
    const dateEl = document.getElementById('current-date');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = new Date().toLocaleDateString('en-US', options);
}

// ==========================================================================
// TRANSACTION FORM LOGIC
// ==========================================================================
function setTransactionType(type) {
    state.currentType = type;
    
    // Toggle active state classes on form header buttons
    const expenseBtn = document.getElementById('type-expense-btn');
    const incomeBtn = document.getElementById('type-income-btn');
    
    if (type === 'expense') {
        expenseBtn.classList.add('active');
        incomeBtn.classList.remove('active');
    } else {
        incomeBtn.classList.add('active');
        expenseBtn.classList.remove('active');
    }

    // Refresh Category Dropdown for form input based on choice
    const categorySelect = document.getElementById('category-input');
    categorySelect.innerHTML = '';
    
    CATEGORIES[type].forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.label;
        categorySelect.appendChild(option);
    });
}

function handleFormSubmit(event) {
    event.preventDefault();
    
    const descInput = document.getElementById('desc-input');
    const amountInput = document.getElementById('amount-input');
    const dateInput = document.getElementById('date-input');
    const categoryInput = document.getElementById('category-input');

    const desc = descInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const date = dateInput.value;
    const category = categoryInput.value;

    if (!desc || isNaN(amount) || amount <= 0 || !date || !category) {
        alert('Please fill out all fields with valid data.');
        return;
    }

    // Create custom Transaction object
    const newTransaction = {
        id: Date.now().toString(),
        description: desc,
        amount: amount,
        type: state.currentType,
        category: category,
        date: date
    };

    // Update state and storage
    state.transactions.unshift(newTransaction);
    saveTransactionsToStorage();

    // Reset Inputs (keep date as today)
    descInput.value = '';
    amountInput.value = '';
    
    // Refresh calculations and UI views
    updateOverview();
    updateMonthFilterOptions();
    triggerFilters(); // Refreshes filters list and matching chart dataset
}

// Delete item with graceful animation delay
function deleteTransaction(id) {
    const listEl = document.querySelector(`[data-id="${id}"]`);
    if (!listEl) return;
    
    listEl.classList.add('removing');
    
    // Wait for the slide/fade-out animation before clearing item
    setTimeout(() => {
        state.transactions = state.transactions.filter(t => t.id !== id);
        saveTransactionsToStorage();
        
        updateOverview();
        updateMonthFilterOptions();
        triggerFilters();
    }, 400); // matches transition time
}

// ==========================================================================
// CALCULATIONS & BALANCES
// ==========================================================================
function updateOverview() {
    let totalIncome = 0;
    let totalExpense = 0;

    // Use full list of transactions for primary metric indicators
    state.transactions.forEach(t => {
        if (t.type === 'income') {
            totalIncome += t.amount;
        } else if (t.type === 'expense') {
            totalExpense += t.amount;
        }
    });

    const netBalance = totalIncome - totalExpense;

    // Format options: Clean currency display
    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(val);
    };

    // Update DOM Text Content
    const balanceEl = document.getElementById('balance-amount');
    const incomeEl = document.getElementById('income-amount');
    const expenseEl = document.getElementById('expense-amount');

    balanceEl.textContent = formatCurrency(netBalance);
    incomeEl.textContent = formatCurrency(totalIncome);
    expenseEl.textContent = formatCurrency(totalExpense);

    // Style adjustments for Negative/Positive Balances
    if (netBalance < 0) {
        balanceEl.style.color = 'var(--expense)';
    } else if (netBalance > 0) {
        balanceEl.style.color = 'var(--income)';
    } else {
        balanceEl.style.color = '';
    }

    // Budget ratio computation
    updateRatioProgressBar(totalIncome, totalExpense);
}

function updateRatioProgressBar(income, expense) {
    const ratioPercentageEl = document.getElementById('ratio-percentage');
    const progressFill = document.getElementById('ratio-progress-fill');
    const statusText = document.getElementById('ratio-status-text');

    if (income === 0) {
        ratioPercentageEl.textContent = expense > 0 ? '100%+' : '0%';
        progressFill.style.width = expense > 0 ? '100%' : '0%';
        progressFill.className = 'progress-bar-fill warning';
        statusText.textContent = expense > 0 ? 'Warning: Expenses without active income.' : 'Add some income to verify budget ratios.';
        return;
    }

    const ratio = Math.min(Math.round((expense / income) * 100), 100);
    ratioPercentageEl.textContent = `${ratio}%`;
    progressFill.style.width = `${ratio}%`;

    // Apply warn status design if ratio > 80%
    if (ratio > 80) {
        progressFill.className = 'progress-bar-fill warning';
        statusText.textContent = `Caution: Spending is very high at ${ratio}% of your income!`;
    } else {
        progressFill.className = 'progress-bar-fill';
        statusText.textContent = `Solid status! You've saved ${100 - ratio}% of your income this cycle.`;
    }
}

// ==========================================================================
// FILTERS & DISPLAY MECHANISM
// ==========================================================================
function populateCategoryFilters() {
    const filterCat = document.getElementById('category-filter');
    filterCat.innerHTML = '<option value="all">All Categories</option>';

    // Merge both list categories for comprehensive filter options
    const allUniqueCats = [...CATEGORIES.expense, ...CATEGORIES.income];
    
    // Keep track of added options to avoid duplicates
    const addedIds = new Set();
    allUniqueCats.forEach(cat => {
        if (!addedIds.has(cat.id)) {
            addedIds.add(cat.id);
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.label;
            filterCat.appendChild(option);
        }
    });
}

function updateMonthFilterOptions() {
    const monthFilter = document.getElementById('month-filter');
    const previousSelection = monthFilter.value;
    
    monthFilter.innerHTML = '<option value="all">All Months</option>';
    
    // Retrieve all dates and convert to unique "Month YYYY" categories
    const monthsSet = new Set();
    const monthsArray = [];

    state.transactions.forEach(t => {
        if (!t.date) return;
        const [year, month] = t.date.split('-');
        const dateObj = new Date(year, month - 1, 1);
        const label = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        const value = `${year}-${month}`;

        if (!monthsSet.has(value)) {
            monthsSet.add(value);
            monthsArray.push({ value, label, sortKey: new Date(year, month - 1).getTime() });
        }
    });

    // Sort months descending (newest months first)
    monthsArray.sort((a, b) => b.sortKey - a.sortKey);

    monthsArray.forEach(m => {
        const option = document.createElement('option');
        option.value = m.value;
        option.textContent = m.label;
        monthFilter.appendChild(option);
    });

    // Restore selected index value if it still exists in updated dropdown options
    if (monthsSet.has(previousSelection)) {
        monthFilter.value = previousSelection;
    }
}

function triggerFilters() {
    const searchVal = document.getElementById('search-filter').value.toLowerCase().trim();
    const typeVal = document.getElementById('type-filter').value;
    const categoryVal = document.getElementById('category-filter').value;
    const monthVal = document.getElementById('month-filter').value;

    state.filters = {
        search: searchVal,
        type: typeVal,
        category: categoryVal,
        month: monthVal
    };

    renderTransactionsList();
    updateChartData();
}

function getFilteredTransactions() {
    return state.transactions.filter(t => {
        // A. Search Description
        const matchesSearch = t.description.toLowerCase().includes(state.filters.search);
        
        // B. Transaction Type
        const matchesType = state.filters.type === 'all' || t.type === state.filters.type;
        
        // C. Category
        const matchesCategory = state.filters.category === 'all' || t.category === state.filters.category;
        
        // D. Month
        let matchesMonth = true;
        if (state.filters.month !== 'all') {
            const [year, month] = t.date.split('-');
            const val = `${year}-${month}`;
            matchesMonth = val === state.filters.month;
        }

        return matchesSearch && matchesType && matchesCategory && matchesMonth;
    });
}

function renderTransactionsList() {
    const listEl = document.getElementById('transaction-list');
    const emptyStateEl = document.getElementById('list-empty-state');
    const countEl = document.getElementById('transaction-count');
    
    listEl.innerHTML = '';
    const filtered = getFilteredTransactions();

    countEl.textContent = `${filtered.length} item${filtered.length !== 1 ? 's' : ''}`;

    if (filtered.length === 0) {
        emptyStateEl.style.opacity = '1';
        emptyStateEl.style.pointerEvents = 'auto';
        return;
    } else {
        emptyStateEl.style.opacity = '0';
        emptyStateEl.style.pointerEvents = 'none';
    }

    filtered.forEach(t => {
        // Find category configuration details
        const catConfig = CATEGORIES[t.type].find(c => c.id === t.category) || 
                          CATEGORIES.expense.find(c => c.id === t.category) ||
                          CATEGORIES.income.find(c => c.id === t.category) ||
                          { icon: 'fa-solid fa-tags', color: '#95a5a6', label: 'Other' };

        const listItem = document.createElement('li');
        listItem.className = 'list-item';
        listItem.setAttribute('data-id', t.id);

        const formatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
        const displayDate = new Date(t.date).toLocaleDateString('en-US', formatOptions);

        listItem.innerHTML = `
            <div class="item-left">
                <div class="category-icon-badge" style="background-color: ${catConfig.color}">
                    <i class="${catConfig.icon}"></i>
                </div>
                <div class="item-details">
                    <span class="item-title" title="${escapeHtml(t.description)}">${escapeHtml(t.description)}</span>
                    <div class="item-meta">
                        <span class="item-date">${displayDate}</span>
                        <span class="item-category-tag" style="background-color: ${catConfig.color}25; color: ${catConfig.color}">${catConfig.label}</span>
                    </div>
                </div>
            </div>
            
            <div class="item-right">
                <span class="item-amount ${t.type === 'income' ? 'income-type' : 'expense-type'}">
                    ${t.type === 'income' ? '+' : '-'}$${t.amount.toFixed(2)}
                </span>
                <button class="delete-btn" onclick="deleteTransaction('${t.id}')" aria-label="Delete transaction">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        `;

        listEl.appendChild(listItem);
    });
}

// XSS Sanitizer Helper
function escapeHtml(str) {
    return str.replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;")
              .replace(/"/g, "&quot;")
              .replace(/'/g, "&#039;");
}

// ==========================================================================
// CHART.JS INTEGRATION & VISUAL BREAKDOWNS
// ==========================================================================
function initChart() {
    const ctx = document.getElementById('category-chart').getContext('2d');
    
    // Gather matching styling configs for dark/light themes
    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim();

    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [],
                borderWidth: state.theme === 'dark' ? 2 : 1,
                borderColor: state.theme === 'dark' ? '#141423' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: textColor,
                        font: {
                            family: 'Plus Jakarta Sans',
                            size: 11,
                            weight: '500'
                        },
                        padding: 15,
                        boxWidth: 12,
                        boxHeight: 12,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    padding: 10,
                    titleFont: { family: 'Outfit', size: 13, weight: 'bold' },
                    bodyFont: { family: 'Plus Jakarta Sans', size: 12 },
                    callbacks: {
                        label: function(context) {
                            const val = context.raw;
                            return ` Total Spent: $${val.toFixed(2)}`;
                        }
                    }
                }
            },
            cutout: '68%'
        }
    });

    updateChartData();
}

function updateChartData() {
    if (!categoryChart) return;

    // Compile expense data breakdown from active filtered transaction list
    const filtered = getFilteredTransactions();
    const expenses = filtered.filter(t => t.type === 'expense');

    const emptyState = document.getElementById('chart-empty-state');
    const canvas = document.getElementById('category-chart');

    if (expenses.length === 0) {
        // Hide canvas view and reveal helper placeholder
        canvas.style.opacity = '0';
        emptyState.style.opacity = '1';
        emptyState.style.pointerEvents = 'auto';
        return;
    } else {
        canvas.style.opacity = '1';
        emptyState.style.opacity = '0';
        emptyState.style.pointerEvents = 'none';
    }

    // Accumulate sums by Category label IDs
    const categoryTotals = {};
    expenses.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    const labels = [];
    const data = [];
    const colors = [];

    // Map labels, datasets, and standard custom hex colors
    Object.keys(categoryTotals).forEach(catId => {
        const catConfig = CATEGORIES.expense.find(c => c.id === catId) || { label: 'Other', color: '#95a5a6' };
        labels.push(catConfig.label);
        data.push(categoryTotals[catId]);
        colors.push(catConfig.color);
    });

    categoryChart.data.labels = labels;
    categoryChart.data.datasets[0].data = data;
    categoryChart.data.datasets[0].backgroundColor = colors;
    
    // Update border parameters for clean edges
    categoryChart.data.datasets[0].borderColor = state.theme === 'dark' ? '#141423' : '#ffffff';
    categoryChart.data.datasets[0].borderWidth = state.theme === 'dark' ? 2 : 1;

    categoryChart.update();
}

function updateChartThemeSettings() {
    const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim();
    
    // Refresh chart layout texts and border colors
    categoryChart.options.plugins.legend.labels.color = textColor;
    categoryChart.data.datasets[0].borderColor = state.theme === 'dark' ? '#141423' : '#ffffff';
    categoryChart.data.datasets[0].borderWidth = state.theme === 'dark' ? 2 : 1;
    
    categoryChart.update();
}
