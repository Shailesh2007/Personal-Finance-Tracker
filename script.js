/* ===========================================================
   PERSONAL FINANCE TRACKER
   script.js - PART 1
   Author : ChatGPT
   Features:
   ✔ LocalStorage
   ✔ Budget Management
   ✔ Theme Toggle
   ✔ Utilities
   ✔ Initialization
===========================================================*/

// ===========================================================
// DOM ELEMENTS
// ===========================================================

const expenseForm = document.getElementById("expenseForm");

const expenseName = document.getElementById("expenseName");
const expenseAmount = document.getElementById("expenseAmount");
const expenseDate = document.getElementById("expenseDate");
const expenseCategory = document.getElementById("expenseCategory");
const expenseNote = document.getElementById("expenseNote");

const expenseTable = document.getElementById("expenseTable");

const searchExpense = document.getElementById("searchExpense");
const filterCategory = document.getElementById("filterCategory");

const budgetInput = document.getElementById("budgetInput");
const setBudgetBtn = document.getElementById("setBudget");

const budgetDisplay = document.getElementById("budgetDisplay");
const totalExpense = document.getElementById("totalExpense");
const remainingAmount = document.getElementById("remainingAmount");
const transactionCount = document.getElementById("transactionCount");

const highestExpense = document.getElementById("highestExpense");
const averageExpense = document.getElementById("averageExpense");
const monthExpense = document.getElementById("monthExpense");

const progressBar = document.getElementById("progressBar");
const budgetStatus = document.getElementById("budgetStatus");

const themeToggle = document.getElementById("themeToggle");

// ===========================================================
// GLOBAL VARIABLES
// ===========================================================

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

let monthlyBudget =
    Number(localStorage.getItem("monthlyBudget")) || 0;

let editingID = null;

let pieChart = null;
let barChart = null;

// ===========================================================
// LOCAL STORAGE FUNCTIONS
// ===========================================================

function saveExpenses() {

    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );

}

function saveBudget() {

    localStorage.setItem(
        "monthlyBudget",
        monthlyBudget
    );

}

function saveTheme(theme) {

    localStorage.setItem(
        "theme",
        theme
    );

}

function loadTheme() {

    const theme =
        localStorage.getItem("theme") || "light";

    document.body.classList.toggle(
        "dark",
        theme === "dark"
    );

    updateThemeIcon();

}

// ===========================================================
// CURRENCY FORMAT
// ===========================================================

function formatCurrency(value) {

    return "₹" + Number(value).toLocaleString("en-IN");

}

// ===========================================================
// GENERATE UNIQUE ID
// ===========================================================

function generateID() {

    return Date.now() + Math.floor(Math.random() * 1000);

}

// ===========================================================
// DATE FORMAT
// ===========================================================

function formatDate(dateString) {

    const date = new Date(dateString);

    return date.toLocaleDateString("en-IN", {

        day: "2-digit",
        month: "short",
        year: "numeric"

    });

}

// ===========================================================
// TOTAL EXPENSE
// ===========================================================

function getTotalExpense() {

    return expenses.reduce((sum, expense) => {

        return sum + Number(expense.amount);

    }, 0);

}

// ===========================================================
// REMAINING BUDGET
// ===========================================================

function getRemainingBudget() {

    return monthlyBudget - getTotalExpense();

}

// ===========================================================
// BUDGET SETUP
// ===========================================================

setBudgetBtn.addEventListener("click", () => {

    const amount = Number(budgetInput.value);

    if (amount <= 0) {

        alert("Enter a valid budget.");

        return;

    }

    monthlyBudget = amount;

    saveBudget();

    budgetInput.value = "";

    updateDashboard();

});

// ===========================================================
// THEME TOGGLE
// ===========================================================

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const darkMode =
        document.body.classList.contains("dark");

    saveTheme(
        darkMode ? "dark" : "light"
    );

    updateThemeIcon();

});

// ===========================================================
// THEME ICON
// ===========================================================

function updateThemeIcon() {

    const icon =
        themeToggle.querySelector("i");

    if (document.body.classList.contains("dark")) {

        icon.className = "fa-solid fa-sun";

    } else {

        icon.className = "fa-solid fa-moon";

    }

}

// ===========================================================
// RESET FORM
// ===========================================================

function resetForm() {

    expenseForm.reset();

    editingID = null;

    expenseForm.querySelector("button").textContent =
        "Add Expense";

}

// ===========================================================
// FIND EXPENSE
// ===========================================================

function getExpenseByID(id) {

    return expenses.find(expense => expense.id === id);

}

// ===========================================================
// DELETE EXPENSE
// ===========================================================

function removeExpense(id) {

    expenses = expenses.filter(expense => {

        return expense.id !== id;

    });

    saveExpenses();

}

// ===========================================================
// UPDATE DASHBOARD
// (Remaining implementation in Part 3)
// ===========================================================

function updateDashboard() {

    budgetDisplay.textContent =
        formatCurrency(monthlyBudget);

    totalExpense.textContent =
        formatCurrency(getTotalExpense());

    remainingAmount.textContent =
        formatCurrency(getRemainingBudget());

    transactionCount.textContent =
        expenses.length;

}

// ===========================================================
// LOAD SAVED DATA
// ===========================================================

function initializeApp() {

    loadTheme();

    updateDashboard();

}

// ===========================================================
// START APP
// ===========================================================

initializeApp();
/* ===========================================================
   PERSONAL FINANCE TRACKER
   script.js - PART 2
   Features:
   ✔ Add Expense
   ✔ Edit Expense
   ✔ Delete Expense
   ✔ Render Expense Table
   ✔ LocalStorage Updates
===========================================================*/

// ===========================================================
// ADD / UPDATE EXPENSE
// ===========================================================

expenseForm.addEventListener("submit", function (e) {

    e.preventDefault();

    const name = expenseName.value.trim();
    const amount = Number(expenseAmount.value);
    const date = expenseDate.value;
    const category = expenseCategory.value;
    const note = expenseNote.value.trim();

    if (name === "" || amount <= 0 || date === "") {
        alert("Please fill all required fields.");
        return;
    }

    // ==========================
    // EDIT
    // ==========================

    if (editingID !== null) {

        const index = expenses.findIndex(
            expense => expense.id === editingID
        );

        if (index !== -1) {

            expenses[index] = {
                id: editingID,
                name,
                amount,
                date,
                category,
                note
            };

        }

        editingID = null;

        expenseForm.querySelector("button").textContent =
            "Add Expense";

    }

    // ==========================
    // ADD
    // ==========================

    else {

        const expense = {

            id: generateID(),
            name,
            amount,
            date,
            category,
            note

        };

        expenses.push(expense);

    }

    saveExpenses();

    renderExpenses();

    updateDashboard();

    resetForm();

});

// ===========================================================
// RENDER TABLE
// ===========================================================

function renderExpenses(data = expenses) {

    expenseTable.innerHTML = "";

    if (data.length === 0) {

        expenseTable.innerHTML = `

        <tr>

            <td colspan="6"
                style="text-align:center;padding:20px;">

                No expenses found.

            </td>

        </tr>

        `;

        return;

    }

    // Latest first

    data.sort((a, b) => {

        return new Date(b.date) - new Date(a.date);

    });

    data.forEach(expense => {

        const row = document.createElement("tr");

        row.innerHTML = `

        <td>${formatDate(expense.date)}</td>

        <td>${expense.name}</td>

        <td>${expense.category}</td>

        <td>${formatCurrency(expense.amount)}</td>

        <td>${expense.note || "-"}</td>

        <td>

            <button
                class="edit-btn"
                onclick="editExpense(${expense.id})">

                <i class="fa-solid fa-pen"></i>

            </button>

            <button
                class="delete-btn"
                onclick="deleteExpense(${expense.id})">

                <i class="fa-solid fa-trash"></i>

            </button>

        </td>

        `;

        expenseTable.appendChild(row);

    });

}

// ===========================================================
// EDIT EXPENSE
// ===========================================================

function editExpense(id) {

    const expense = getExpenseByID(id);

    if (!expense) return;

    expenseName.value = expense.name;

    expenseAmount.value = expense.amount;

    expenseDate.value = expense.date;

    expenseCategory.value = expense.category;

    expenseNote.value = expense.note;

    editingID = id;

    expenseForm.querySelector("button").textContent =
        "Update Expense";

    expenseForm.scrollIntoView({

        behavior: "smooth"

    });

}

// ===========================================================
// DELETE EXPENSE
// ===========================================================

function deleteExpense(id) {

    const confirmDelete = confirm(
        "Delete this expense?"
    );

    if (!confirmDelete) return;

    removeExpense(id);

    renderExpenses();

    updateDashboard();

}

// ===========================================================
// LOAD SAVED EXPENSES
// ===========================================================

renderExpenses();
/* ===========================================================
   PERSONAL FINANCE TRACKER
   script.js - PART 3A
   Features:
   ✔ Dashboard Calculations
   ✔ Budget Progress Bar
   ✔ Monthly Summary
   ✔ Remaining Budget
===========================================================*/

// ===========================================================
// HIGHEST EXPENSE
// ===========================================================

function getHighestExpense() {

    if (expenses.length === 0) return 0;

    return Math.max(
        ...expenses.map(expense => Number(expense.amount))
    );

}

// ===========================================================
// AVERAGE EXPENSE
// ===========================================================

function getAverageExpense() {

    if (expenses.length === 0) return 0;

    return (
        getTotalExpense() /
        expenses.length
    );

}

// ===========================================================
// CURRENT MONTH EXPENSE
// ===========================================================

function getCurrentMonthExpense() {

    const today = new Date();

    const month = today.getMonth();

    const year = today.getFullYear();

    return expenses
        .filter(expense => {

            const expenseDate = new Date(expense.date);

            return (
                expenseDate.getMonth() === month &&
                expenseDate.getFullYear() === year
            );

        })
        .reduce((sum, expense) => {

            return sum + Number(expense.amount);

        }, 0);

}

// ===========================================================
// UPDATE BUDGET PROGRESS
// ===========================================================

function updateBudgetProgress() {

    if (monthlyBudget <= 0) {

        progressBar.style.width = "0%";

        progressBar.style.background = "#4CAF50";

        budgetStatus.textContent =
            "Please set your monthly budget.";

        return;

    }

    const spent = getTotalExpense();

    const percent = Math.min(
        (spent / monthlyBudget) * 100,
        100
    );

    progressBar.style.width = percent + "%";

    // Progress Bar Color

    if (percent < 50) {

        progressBar.style.background =
            "#4CAF50";

    }

    else if (percent < 80) {

        progressBar.style.background =
            "#ff9800";

    }

    else {

        progressBar.style.background =
            "#f44336";

    }

    // Budget Status

    if (spent > monthlyBudget) {

        budgetStatus.textContent =
            "⚠ Budget exceeded!";

    }

    else {

        budgetStatus.textContent =
            `${percent.toFixed(1)}% of budget used`;

    }

}

// ===========================================================
// UPDATE SUMMARY
// ===========================================================

function updateSummary() {

    highestExpense.textContent =
        formatCurrency(getHighestExpense());

    averageExpense.textContent =
        formatCurrency(getAverageExpense());

    monthExpense.textContent =
        formatCurrency(getCurrentMonthExpense());

}

// ===========================================================
// UPDATE DASHBOARD
// (Overrides previous function from Part 1)
// ===========================================================

function updateDashboard() {

    // Dashboard Cards

    budgetDisplay.textContent =
        formatCurrency(monthlyBudget);

    totalExpense.textContent =
        formatCurrency(getTotalExpense());

    remainingAmount.textContent =
        formatCurrency(getRemainingBudget());

    transactionCount.textContent =
        expenses.length;

    // Remaining Budget Color

    if (getRemainingBudget() < 0) {

        remainingAmount.style.color = "#ff4d4d";

    }

    else {

        remainingAmount.style.color = "#4CAF50";

    }

    // Summary

    updateSummary();

    // Progress Bar

    updateBudgetProgress();

    // Charts
    // (Implemented in Part 3B)

    if (typeof updatePieChart === "function") {

        updatePieChart();

    }

    if (typeof updateBarChart === "function") {

        updateBarChart();

    }

}

// ===========================================================
// INITIAL DASHBOARD REFRESH
// ===========================================================

updateDashboard();
/* ===========================================================
   PERSONAL FINANCE TRACKER
   script.js - PART 3B
   Features:
   ✔ Category Pie Chart
   ✔ Monthly Spending Bar Chart
   ✔ Auto Refresh Charts
   ✔ Chart.js Integration
===========================================================*/

// ===========================================================
// PIE CHART - CATEGORY WISE EXPENSES
// ===========================================================

function updatePieChart() {

    const categoryTotals = {};

    expenses.forEach(expense => {

        if (!categoryTotals[expense.category]) {
            categoryTotals[expense.category] = 0;
        }

        categoryTotals[expense.category] += Number(expense.amount);

    });

    const labels = Object.keys(categoryTotals);

    const values = Object.values(categoryTotals);

    const colors = [

        "#4F46E5",
        "#22C55E",
        "#F97316",
        "#EC4899",
        "#06B6D4",
        "#EAB308",
        "#EF4444",
        "#8B5CF6",
        "#14B8A6"

    ];

    const ctx = document
        .getElementById("pieChart")
        .getContext("2d");

    if (pieChart) {

        pieChart.destroy();

    }

    pieChart = new Chart(ctx, {

        type: "pie",

        data: {

            labels,

            datasets: [

                {

                    data: values,

                    backgroundColor: colors,

                    borderWidth: 2,

                    borderColor: "#ffffff"

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    position: "bottom"

                }

            }

        }

    });

}

// ===========================================================
// BAR CHART - MONTHLY SPENDING
// ===========================================================

function updateBarChart() {

    const monthlyTotals = new Array(12).fill(0);

    expenses.forEach(expense => {

        const month = new Date(expense.date).getMonth();

        monthlyTotals[month] += Number(expense.amount);

    });

    const ctx = document
        .getElementById("barChart")
        .getContext("2d");

    if (barChart) {

        barChart.destroy();

    }

    barChart = new Chart(ctx, {

        type: "bar",

        data: {

            labels: [

                "Jan",
                "Feb",
                "Mar",
                "Apr",
                "May",
                "Jun",
                "Jul",
                "Aug",
                "Sep",
                "Oct",
                "Nov",
                "Dec"

            ],

            datasets: [

                {

                    label: "Monthly Spending",

                    data: monthlyTotals,

                    backgroundColor: "#4F46E5",

                    borderRadius: 8,

                    borderSkipped: false

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {

                    beginAtZero: true

                }

            },

            plugins: {

                legend: {

                    display: false

                }

            }

        }

    });

}

// ===========================================================
// INITIALIZE CHARTS
// ===========================================================

updatePieChart();

updateBarChart();
/* ===========================================================
   PERSONAL FINANCE TRACKER
   script.js - PART 4
   Features:
   ✔ Live Search
   ✔ Category Filter
   ✔ Toast Notifications
   ✔ Export / Import Data
   ✔ Keyboard Shortcuts
   ✔ Final Initialization
===========================================================*/


// ===========================================================
// TOAST NOTIFICATION
// ===========================================================

function showToast(message, type = "success") {

    const toast = document.createElement("div");

    toast.className = `toast ${type}`;

    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {

        toast.classList.add("show");

    }, 100);

    setTimeout(() => {

        toast.classList.remove("show");

        setTimeout(() => toast.remove(), 300);

    }, 3000);

}


// ===========================================================
// LIVE SEARCH + FILTER
// ===========================================================

function applyFilters() {

    const keyword = searchExpense.value
        .trim()
        .toLowerCase();

    const category = filterCategory.value;

    const filtered = expenses.filter(expense => {

        const matchesSearch =

            expense.name.toLowerCase().includes(keyword) ||

            expense.note.toLowerCase().includes(keyword);

        const matchesCategory =

            category === "All" ||

            expense.category === category;

        return matchesSearch && matchesCategory;

    });

    renderExpenses(filtered);

}


// Search

searchExpense.addEventListener("input", applyFilters);


// Category

filterCategory.addEventListener("change", applyFilters);


// ===========================================================
// DEFAULT DATE = TODAY
// ===========================================================

window.addEventListener("DOMContentLoaded", () => {

    expenseDate.value =
        new Date().toISOString().split("T")[0];

});


// ===========================================================
// KEYBOARD SHORTCUT
// Ctrl + B -> Focus Budget
// ===========================================================

document.addEventListener("keydown", (e) => {

    if (e.ctrlKey && e.key.toLowerCase() === "b") {

        e.preventDefault();

        budgetInput.focus();

    }

});


// ===========================================================
// EXPORT DATA
// ===========================================================

function exportData() {

    const data = {

        budget: monthlyBudget,

        expenses: expenses

    };

    const blob = new Blob(

        [JSON.stringify(data, null, 2)],

        {

            type: "application/json"

        }

    );

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);

    link.download = "finance-tracker-data.json";

    link.click();

}


// ===========================================================
// IMPORT DATA
// ===========================================================

function importData(file) {

    const reader = new FileReader();

    reader.onload = function (event) {

        try {

            const data =
                JSON.parse(event.target.result);

            monthlyBudget =
                data.budget || 0;

            expenses =
                data.expenses || [];

            saveBudget();

            saveExpenses();

            renderExpenses();

            updateDashboard();

            showToast("Data Imported Successfully");

        }

        catch {

            showToast("Invalid File", "error");

        }

    };

    reader.readAsText(file);

}


// ===========================================================
// ENHANCED BUTTON FEEDBACK
// ===========================================================

document.querySelectorAll("button").forEach(btn => {

    btn.addEventListener("click", () => {

        btn.classList.add("clicked");

        setTimeout(() => {

            btn.classList.remove("clicked");

        }, 150);

    });

});


// ===========================================================
// OVERRIDE ALERTS WITH TOAST
// ===========================================================

// Replace these manually:
//
// alert("Please fill all required fields.");
//
// with
//
// showToast("Please fill all required fields.","error");
//
//
// Replace
//
// alert("Enter a valid budget.");
//
// with
//
// showToast("Enter a valid budget.","error");


// ===========================================================
// INITIAL LOAD
// ===========================================================

renderExpenses();

updateDashboard();

applyFilters();

showToast("Finance Tracker Loaded Successfully");
