const STORAGE_KEY = "my-budget-entries";

const form = document.getElementById("entry-form");
const typeEl = document.getElementById("type");
const descEl = document.getElementById("description");
const amountEl = document.getElementById("amount");
const dateEl = document.getElementById("date");
const tbody = document.getElementById("entries-body");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const balanceEl = document.getElementById("balance");

let entries = [];

// Load/Save (unchanged)
function loadEntries() {
  const raw = localStorage.getItem(STORAGE_KEY);
  entries = raw ? JSON.parse(raw) : [];
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// Render (unchanged)
function render() {
  tbody.innerHTML = "";
  let totalIncome = 0, totalExpense = 0;

  entries.forEach((entry, index) => {
    if (entry.type === "income") totalIncome += entry.amount;
    else totalExpense += entry.amount;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="${entry.type === 'income' ? 'badge-income' : 'badge-expense'}">
        ${entry.type === 'income' ? 'הכנסה' : 'הוצאה'}
      </td>
      <td>${entry.description}</td>
      <td>${entry.amount.toFixed(2)} ₪</td>
      <td>${entry.date || ''}</td>
      <td>
        <button class="delete-btn" onclick="deleteEntry(${index})">מחק</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  totalIncomeEl.textContent = totalIncome.toFixed(2) + ' ₪';
  totalExpenseEl.textContent = totalExpense.toFixed(2) + ' ₪';
  
  const balance = totalIncome - totalExpense;
  balanceEl.textContent = balance.toFixed(2) + ' ₪';
  balanceEl.className = balance >= 0 ? 'positive' : 'negative';
}

// Delete function
window.deleteEntry = function(index) {
  entries.splice(index, 1);
  saveEntries();
  render();
};

// Form submit (unchanged)
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const type = typeEl.value;
  const description = descEl.value.trim();
  const amount = parseFloat(amountEl.value);
  const date = dateEl.value;

  if (!description || isNaN(amount) || amount <= 0) {
    alert("נא להזין תיאור וסכום תקינים.");
    return;
  }

  entries.push({ id: Date.now(), type, description, amount, date });
  saveEntries();
  render();
  form.reset();
  typeEl.value = "income";
});

// PWA Install
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  showInstallButton();
});

function showInstallButton() {
  const btn = document.createElement('button');
  btn.textContent = 'התקן אפליקציה';
  btn.style.cssText = `
    position: fixed; top: 20px; left: 20px; z-index: 1000;
    padding: 12px 20px; background: #4f46e5; color: white;
    border: none; border-radius: 50px; font-size: 1rem; cursor: pointer;
  `;
  btn.onclick = installApp;
  document.body.appendChild(btn);
}

async function installApp() {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;
  }
}

// Register Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}

// Init
loadEntries();
render();

