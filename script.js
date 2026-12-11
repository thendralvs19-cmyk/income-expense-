
const form = document.getElementById("transactionForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Set today's date
dateInput.value = new Date().toISOString().split("T")[0];

// Save transactions
const saveTransactions = () => {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
};

// Format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};

// Add transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validation
    if (
        !description ||
        !amountInput.value ||
        !type ||
        !category ||
        !date
    ) {
        errorMessage.textContent = "Please fill all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Amount must be greater than zero.";
        return;
    }

    if (date > new Date().toISOString().split("T")[0]) {
        errorMessage.textContent = "Future dates are not allowed.";
        return;
    }

    errorMessage.textContent = "";

    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);

    saveTransactions();

    displayTransactions();

    form.reset();

    dateInput.value = new Date().toISOString().split("T")[0];
});

// Display transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    if (transactions.length === 0) {

        transactionList.innerHTML = `
            <p class="empty-message">
                No transactions yet. Add your first transaction!
            </p>
        `;

    }

    transactions.forEach(({ id, description, amount, type, category, date }) => {

        const item = document.createElement("div");

        item.className = `transaction ${
            type === "income" ? "income-item" : "expense-item"
        }`;

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = description;

        const details = document.createElement("p");
        details.textContent = `${category} | ${date}`;

        const price = document.createElement("h3");
        price.className = type === "income"
            ? "income-text"
            : "expense-text";

        price.textContent =
            `${type === "income" ? "+" : "-"}${formatCurrency(amount)}`;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(id);
        });

        info.append(title, details);

        item.append(info, price, deleteButton);

        transactionList.appendChild(item);

    });

    updateSummary();
}

// Delete transaction
function deleteTransaction(id) {

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    saveTransactions();

    displayTransactions();
}

// Calculate summary
function updateSummary() {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const currentBalance = income - expense;

    totalIncome.textContent = formatCurrency(income);

    totalExpense.textContent = formatCurrency(expense);

    balance.textContent = formatCurrency(currentBalance);
}

// Dark mode
const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    localStorage.setItem("darkMode", isDark);

});

// Restore theme
if (localStorage.getItem("darkMode") === "true") {

    document.body.classList.add("dark");

    themeBtn.textContent = "☀️ Light Mode";

}

// Export CSV
document.getElementById("exportBtn").addEventListener("click", () => {

    if (transactions.length === 0) {
        alert("No transactions available to export.");
        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(item => [
        item.description,
        item.amount,
        item.type,
        item.category,
        item.date
    ]);

    const csv = [
        headers,
        ...rows
    ].map(row =>
        row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
    ).join("\n");

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "transactions.csv";

    link.click();

    URL.revokeObjectURL(url);

});

// Initial display
displayTransactions();
