// Edit this file to change the visible demo data.
// Useful sections:
// - profile.name / profile.avatar
// - balances.available / checking / savings
// - accounts[]
// - recipients[]
// - activity[]
// - demoTransferDefaults
window.APP_DATA = {
  profile: {
    name: "Dzianis Shelkunov",
    avatar: "DS"
  },
  balances: {
    available: 32480.9,
    checking: 8240.9,
    savings: 4240.0
  },
  accounts: [
    { id: "checking", label: "Primary Checking" },
    { id: "savings", label: "Rainy Day Savings" }
  ],
  activity: [
    { initials: "MG", title: "Money received", subtitle: "Mia Gordon • Internal transfer", date: "Today, 14:20", amount: 1250, type: "positive" },
    { initials: "UT", title: "Utility payment", subtitle: "City Power • Scheduled", date: "Today, 09:15", amount: -124.38, type: "negative" },
    { initials: "RH", title: "Rent payment", subtitle: "Riverside Homes", date: "Yesterday, 18:40", amount: -860, type: "negative" },
    { initials: "DP", title: "Card deposit", subtitle: "Visa ending 1408", date: "May 14, 11:05", amount: 500, type: "positive" }
  ],
  demoTransferDefaults: {
    recipient: "",
    amount: "",
    note: "",
    accountId: "checking"
  }
};
