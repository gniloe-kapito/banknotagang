const state = structuredClone(window.APP_DATA);

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2
});

const screens = {
  home: document.getElementById("screen-home"),
  send: document.getElementById("screen-send"),
  history: document.getElementById("screen-history")
};

const navTabs = Array.from(document.querySelectorAll(".nav-tab"));
const activityList = document.getElementById("activityList");
const historyList = document.getElementById("historyList");
const toast = document.getElementById("toast");
const editorSheet = document.getElementById("editorSheet");

const recipientInput = document.getElementById("recipientInput");
const amountInput = document.getElementById("amountInput");
const noteInput = document.getElementById("noteInput");
const accountSelect = document.getElementById("accountSelect");

function formatMoney(value) {
  return currency.format(value);
}

function getInitials(name) {
  const digits = name.replace(/\D/g, "");
  if (digits.length >= 2) {
    return digits.slice(-2);
  }
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function showScreen(name) {
  Object.entries(screens).forEach(([key, screen]) => {
    screen.classList.toggle("active", key === name);
  });
  navTabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.screen === name);
  });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

function renderHeader() {
  document.getElementById("profileName").textContent = state.profile.name;
  document.getElementById("profileAvatar").textContent = state.profile.avatar;
}

function renderBalances() {
  document.getElementById("balanceValue").textContent = formatMoney(state.balances.available);
  document.getElementById("checkingValue").textContent = formatMoney(state.balances.checking);
  document.getElementById("savingsValue").textContent = formatMoney(state.balances.savings);
  document.getElementById("availableNow").textContent = formatMoney(state.balances.available);
  updateAfterTransfer();
}

function renderActivity() {
  const markup = state.activity.map((entry) => {
    return `
      <div class="activity-item">
        <div class="activity-meta">
          <div class="activity-avatar">${entry.initials}</div>
          <div class="activity-copy">
            <strong>${entry.title}</strong>
            <span>${entry.subtitle}</span>
            <span>${entry.date || ""}</span>
          </div>
        </div>
        <strong class="activity-amount ${entry.type}">${formatMoney(entry.amount)}</strong>
      </div>
    `;
  }).join("");

  activityList.innerHTML = markup.slice(0);
  historyList.innerHTML = markup;
}

function renderAccounts() {
  accountSelect.innerHTML = "";
  state.accounts.forEach((account) => {
    const option = document.createElement("option");
    option.value = account.id;
    option.textContent = account.label;
    accountSelect.appendChild(option);
  });
}

function fillDefaults() {
  recipientInput.value = state.demoTransferDefaults.recipient;
  amountInput.value = state.demoTransferDefaults.amount;
  noteInput.value = state.demoTransferDefaults.note;
  accountSelect.value = state.demoTransferDefaults.accountId;
  updateAfterTransfer();
}

function updateAfterTransfer() {
  const amount = Number(amountInput.value) || 0;
  const after = state.balances.available - amount;
  document.getElementById("afterTransfer").textContent = formatMoney(after);
}

function createNewActivity(recipient, amount, note) {
  return {
    initials: getInitials(recipient || "NA"),
    title: "Money sent",
    subtitle: `Card ${recipient || "Unknown"}${note ? ` • ${note}` : " • Usa - Belarus transfer"}`,
    date: "Today, just now",
    amount: -Math.abs(amount),
    type: "negative"
  };
}

function applyTransfer() {
  const recipient = formatCardNumber(recipientInput.value.trim());
  const amount = Number(amountInput.value);
  const note = noteInput.value.trim();
  const accountId = accountSelect.value;

  if (!recipient || recipient.replace(/\D/g, "").length < 12) {
    showToast("Enter a valid card number.");
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    showToast("Enter a valid amount.");
    return;
  }

  state.balances.available -= amount;
  if (accountId === "checking") {
    state.balances.checking -= amount;
  }
  if (accountId === "savings") {
    state.balances.savings -= amount;
  }

  state.activity.unshift(createNewActivity(recipient, amount, note));

  renderBalances();
  renderActivity();
  showScreen("history");
  showToast(`Transfer sent: ${formatMoney(amount)} to ${recipient}`);
}

document.querySelectorAll("[data-action='send']").forEach((button) => {
  button.addEventListener("click", () => showScreen("send"));
});

document.querySelectorAll("[data-action='request']").forEach((button) => {
  button.addEventListener("click", () => showToast("Request flow is placeholder."));
});

document.querySelectorAll("[data-action='deposit']").forEach((button) => {
  button.addEventListener("click", () => showToast("Deposit flow is placeholder."));
});

navTabs.forEach((tab) => {
  tab.addEventListener("click", () => showScreen(tab.dataset.screen));
});

document.getElementById("backHome").addEventListener("click", () => showScreen("home"));
document.getElementById("sendNow").addEventListener("click", applyTransfer);
document.getElementById("openEditor").addEventListener("click", () => {
  editorSheet.classList.add("open");
  editorSheet.setAttribute("aria-hidden", "false");
});
document.getElementById("closeEditor").addEventListener("click", () => {
  editorSheet.classList.remove("open");
  editorSheet.setAttribute("aria-hidden", "true");
});

editorSheet.addEventListener("click", (event) => {
  if (event.target === editorSheet) {
    editorSheet.classList.remove("open");
    editorSheet.setAttribute("aria-hidden", "true");
  }
});

amountInput.addEventListener("input", updateAfterTransfer);
recipientInput.addEventListener("input", () => {
  const cursorAtEnd = recipientInput.selectionStart === recipientInput.value.length;
  recipientInput.value = formatCardNumber(recipientInput.value);
  if (cursorAtEnd) {
    recipientInput.setSelectionRange(recipientInput.value.length, recipientInput.value.length);
  }
  updateAfterTransfer();
});
accountSelect.addEventListener("change", updateAfterTransfer);

renderHeader();
renderAccounts();
fillDefaults();
renderBalances();
renderActivity();
showScreen("home");
