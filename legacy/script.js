const CATEGORIES = {
    food: { name: 'Food & Dining', icon: 'restaurant', color: '#FF6B6B' },
    transport: { name: 'Transport', icon: 'directions_car', color: '#4ECDC4' },
    shopping: { name: 'Shopping', icon: 'shopping_bag', color: '#45B7D1' },
    bills: { name: 'Bills & Utilities', icon: 'receipt_long', color: '#F9A03F' },
    entertainment: { name: 'Entertainment', icon: 'movie', color: '#9B59B6' },
    health: { name: 'Health', icon: 'local_hospital', color: '#F368E0' },
    education: { name: 'Education', icon: 'school', color: '#2C3E50' },
    other: { name: 'Other', icon: 'more_horiz', color: '#95A5A6' }
};

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

let state = {
    budget: 0,
    expenses: [],
    currency: 'Rs',
    currencyName: 'PKR',
    theme: 'dark',
    monthYear: new Date().getMonth(),
    currentYear: new Date().getFullYear(),
};

let expenseChart = null;

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadTelemetry();
    initRippleEffect();
    initThemeToggle();
    initMonthNavigation();
    renderAll();
    
    // Register Service Worker for PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('SW registered!', reg))
            .catch(err => console.log('SW registration failed', err));
    }
});

// --- Local Storage Logic ---
function loadTelemetry() {
    const saved = localStorage.getItem('royalPayData');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            state = { ...state, ...data };
            // Set current month to right now, not saved month
            state.monthYear = new Date().getMonth();
            state.currentYear = new Date().getFullYear();
        } catch (e) {
            console.error("Data parse error");
        }
    }
}

function saveTelemetry() {
    const dataToSave = {
        budget: state.budget,
        expenses: state.expenses,
        currency: state.currency,
        currencyName: state.currencyName,
        theme: state.theme
    };
    localStorage.setItem('royalPayData', JSON.stringify(dataToSave));
    renderAll();
}

// --- UI Mechanics ---
function initRippleEffect() {
    document.body.addEventListener('click', function (e) {
        const target = e.target.closest('.interactive');
        if (!target) return;
        const rect = target.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        ripple.style.left = `${e.clientX - rect.left}px`;
        ripple.style.top = `${e.clientY - rect.top}px`;
        target.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });
}

function initThemeToggle() {
    const btn = document.getElementById('theme-toggle-btn');
    const icon = document.getElementById('theme-icon');
    
    document.body.setAttribute('data-theme', state.theme);
    icon.textContent = state.theme === 'dark' ? 'light_mode' : 'dark_mode';

    btn.addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', state.theme);
        icon.textContent = state.theme === 'dark' ? 'light_mode' : 'dark_mode';
        saveTelemetry();
        showToast(`${state.theme.toUpperCase()} mode activated`);
    });
}

function switchTab(tabId, event) {
    if (event) event.stopPropagation();
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    if (event && event.currentTarget) event.currentTarget.classList.add('active');
    
    document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
    document.getElementById(tabId)?.classList.add('active');
}

// --- Master Renderer ---
function renderAll() {
    updateDashboardStats();
    renderExpenseList();
    renderCalendar();
    renderAnalytics();
    updateSettingsUI();
}

function formatCurr(amt) {
    return `${state.currency} ${Math.round(amt).toLocaleString()}`;
}

// --- Dashboard & Lists ---
function updateDashboardStats() {
    const m = state.monthYear;
    const y = state.currentYear;
    
    const monthlyExps = state.expenses.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === m && d.getFullYear() === y;
    });

    const totalSpent = monthlyExps.reduce((sum, exp) => sum + exp.amount, 0);
    const balance = state.budget - totalSpent;

    document.getElementById('display-budget').textContent = formatCurr(state.budget);
    document.getElementById('display-spent').textContent = formatCurr(totalSpent);
    document.getElementById('display-balance').textContent = formatCurr(balance);

    const pct = state.budget > 0 ? Math.min((totalSpent / state.budget) * 100, 100) : 0;
    const fill = document.getElementById('progress-fill');
    fill.style.width = `${pct}%`;
    fill.style.background = pct > 90 ? '#FF4D4D' : 'var(--gold)';
    fill.style.boxShadow = pct > 90 ? '0 0 10px #FF4D4D' : 'var(--glow-gold)';
}

function renderExpenseList() {
    const listEl = document.getElementById('expenses-list');
    listEl.innerHTML = '';
    
    if (state.expenses.length === 0) {
        listEl.innerHTML = '<p style="text-align:center; color: var(--text-muted); padding: 20px;">No transactions found.</p>';
        return;
    }

    const sorted = [...state.expenses].sort((a, b) => b.id - a.id);
    sorted.forEach(exp => {
        const catObj = CATEGORIES[exp.category] || CATEGORIES.other;
        const d = new Date(exp.date);
        const dateStr = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
        
        const el = document.createElement('div');
        el.className = 'expense-item';
        el.innerHTML = `
            <div style="display:flex; align-items:center;">
                <div class="expense-icon-box" style="color: ${catObj.color}; background: ${catObj.color}22">
                    <span class="material-icons">${catObj.icon}</span>
                </div>
                <div class="expense-info">
                    <span class="expense-title">${catObj.name}</span>
                    <span class="expense-date">${dateStr}</span>
                </div>
            </div>
            <div class="expense-amount-box">
                <span class="expense-amount">-${formatCurr(exp.amount)}</span>
                <span class="material-icons delete-btn" onclick="deleteExpense(${exp.id}, event)">delete</span>
            </div>
        `;
        listEl.appendChild(el);
    });
}

// --- Calendar System ---
function initMonthNavigation() {
    document.getElementById('prev-month-btn').addEventListener('click', () => changeMonth(-1));
    document.getElementById('next-month-btn').addEventListener('click', () => changeMonth(1));
}

function changeMonth(delta) {
    state.monthYear += delta;
    if (state.monthYear > 11) { state.monthYear = 0; state.currentYear++; }
    else if (state.monthYear < 0) { state.monthYear = 11; state.currentYear--; }
    renderAll();
}

function renderCalendar() {
    const m = state.monthYear;
    const y = state.currentYear;
    document.getElementById('month-year').textContent = `${MONTHS[m]} ${y}`;

    const calEl = document.getElementById('calendar-days');
    if (!calEl) return;
    calEl.innerHTML = '';

    const firstDay = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const expByDay = {};

    state.expenses.forEach(e => {
        const d = new Date(e.date);
        if (d.getMonth() === m && d.getFullYear() === y) {
            expByDay[d.getDate()] = true;
        }
    });

    for (let i = 0; i < firstDay; i++) {
        calEl.innerHTML += `<div class="calendar-cell" style="background:transparent; border:none;"></div>`;
    }

    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const isToday = today.getDate() === day && today.getMonth() === m && today.getFullYear() === y;
        const cls = isToday ? 'calendar-cell calendar-today' : 'calendar-cell interactive';
        const dot = expByDay[day] ? '<div class="calendar-dot"></div>' : '';
        calEl.innerHTML += `<div class="${cls}">${day}${dot}</div>`;
    }
}

// --- Analytics (Chart.js) ---
function renderAnalytics() {
    const m = state.monthYear;
    const y = state.currentYear;
    const totals = {};
    let grandTotal = 0;

    Object.keys(CATEGORIES).forEach(k => totals[k] = 0);
    
    state.expenses.forEach(e => {
        const d = new Date(e.date);
        if (d.getMonth() === m && d.getFullYear() === y) {
            const cat = e.category || 'other';
            totals[cat] = (totals[cat] || 0) + e.amount;
            grandTotal += e.amount;
        }
    });

    // Populate the Scanner Budget Summary
    document.getElementById('scan-budget').textContent = formatCurr(state.budget);
    document.getElementById('scan-spent').textContent = formatCurr(grandTotal);
    
    const pct = state.budget > 0 ? Math.min((grandTotal / state.budget) * 100, 100) : 0;
    const fill = document.getElementById('scan-progress-fill');
    if (fill) {
        fill.style.width = `${pct}%`;
        if (pct > 90) {
            fill.classList.add('danger');
        } else {
            fill.classList.remove('danger');
        }
    }

    const labels = [];
    const data = [];
    const colors = [];

    const legendEl = document.getElementById('chart-legend');
    legendEl.innerHTML = '';

    Object.entries(totals).filter(([,v]) => v > 0).sort((a,b) => b[1]-a[1]).forEach(([key, val]) => {
        const cat = CATEGORIES[key];
        const categoryPct = ((val / grandTotal) * 100).toFixed(1);
        
        labels.push(cat.name);
        data.push(val);
        colors.push(cat.color);

        legendEl.innerHTML += `
            <div class="legend-item interactive">
                <span class="legend-swatch" style="background:${cat.color}"></span>
                <span class="legend-name">${cat.name}</span>
                <span class="legend-val">${formatCurr(val)}</span>
                <span style="color:var(--text-muted); font-size: 12px; margin-left: 8px;">${categoryPct}%</span>
            </div>`;
    });

    const ctx = document.getElementById('expense-chart').getContext('2d');
    
    if (expenseChart) {
        expenseChart.destroy();
    }

    if (grandTotal === 0) {
        expenseChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['No Data'],
                datasets: [{ data: [1], backgroundColor: ['rgba(0, 209, 178, 0.1)'], borderWidth: 0 }]
            },
            options: { responsive: true, maintainAspectRatio: false, cutout: '75%', plugins: { tooltip: { enabled: false }, legend: { display: false } } }
        });
    } else {
        expenseChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: state.theme === 'dark' ? '#0B1D3A' : '#FFF',
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#162D50',
                        titleFont: { family: 'Outfit', size: 14 },
                        bodyFont: { family: 'Outfit', size: 14, weight: 'bold' },
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(context) {
                                return ' ' + formatCurr(context.raw);
                            }
                        }
                    }
                },
                animation: { animateScale: true, animateRotate: true }
            }
        });
    }
}

// --- Data Operations ---
function saveBudget() {
    const amt = parseFloat(document.getElementById('budget-input').value);
    if (!amt || amt < 0) return showToast('Invalid amount', 'error');
    
    state.budget = amt;
    saveTelemetry();
    closeModal('budgetModal');
    showToast('Budget updated successfully');
}

function saveExpense() {
    const cat = document.getElementById('expense-category').value;
    const amt = parseFloat(document.getElementById('exp-amount').value);
    const dateInput = document.getElementById('exp-date').value;

    if (!cat || !amt || amt <= 0 || !dateInput) {
        return showToast('Please fill all fields correctly', 'error');
    }
    
    const newExp = {
        id: Date.now(),
        category: cat,
        amount: amt,
        date: new Date(dateInput).toISOString()
    };
    
    state.expenses.push(newExp);
    saveTelemetry();
    closeModal('expense-modal');
    showToast('Transaction logged successfully');
}

function deleteExpense(id, e) {
    if (e) e.stopPropagation();
    state.expenses = state.expenses.filter(exp => exp.id !== id);
    saveTelemetry();
    showToast('Transaction deleted');
}

function setCurrency(sym, name) {
    state.currency = sym;
    state.currencyName = name;
    saveTelemetry();
    closeModal('currencyModal');
    showToast(`Currency changed to ${name}`);
}

function resetData() {
    if(confirm("CRITICAL: Permanently wipe all local data?")) {
        state.budget = 0;
        state.expenses = [];
        saveTelemetry();
        showToast('All local data purged');
    }
}

function updateSettingsUI() {
    document.getElementById('settings-budget').textContent = formatCurr(state.budget);
    document.getElementById('settings-currency').textContent = `${state.currency} ${state.currencyName}`;
    document.getElementById('budget-currency-symbol').textContent = state.currency;
    document.getElementById('exp-currency-symbol').textContent = state.currency;
}

// --- Modals ---
function openModal(id) { document.getElementById(id).classList.add('show'); }
function closeModal(id) { document.getElementById(id).classList.remove('show'); }
function closeModalOnOverlay(e, id) { if (e.target.classList.contains('modal-overlay')) closeModal(id); }

function openExpenseModal() {
    const grid = document.getElementById('category-grid');
    grid.innerHTML = '';
    Object.entries(CATEGORIES).forEach(([k, c]) => {
        const btn = document.createElement('div');
        btn.className = 'category-btn interactive';
        btn.innerHTML = `<span class="material-icons" style="color:${c.color}">${c.icon}</span><span>${c.name}</span>`;
        btn.onclick = () => {
            document.querySelectorAll('.category-btn').forEach(el => el.classList.remove('selected'));
            btn.classList.add('selected');
            document.getElementById('expense-category').value = k;
        };
        grid.appendChild(btn);
    });
    
    document.getElementById('exp-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('expense-category').value = 'other';
    document.getElementById('exp-amount').value = '';
    
    openModal('expense-modal');
}

function showToast(msg, type = 'success') {
    const t = document.getElementById('toast');
    const i = document.getElementById('toast-icon');
    document.getElementById('toast-message').textContent = msg;
    
    i.textContent = type === 'success' ? 'check_circle' : 'error_outline';
    t.style.background = type === 'success' ? 'var(--primary)' : '#FF4D4D';
    
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
}
