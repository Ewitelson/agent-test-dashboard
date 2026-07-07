import { computeDeal, sensitivity } from "./calc.js";

const inputIds = [
  "acquirerPrice",
  "acquirerShares",
  "acquirerNetIncome",
  "targetPrice",
  "targetShares",
  "targetNetIncome",
  "offerPremiumPct",
  "cashPct",
  "debtRatePct",
];

const usd = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n);

const usdMM = (n) =>
  `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", {
    maximumFractionDigits: 1,
  })}mm`;

const eps = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(n);

const mm = (n) => `${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}mm`;

const pct = (n) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;

function readInputs() {
  const values = {};
  for (const id of inputIds) {
    const el = document.getElementById(id);
    const v = parseFloat(el.value);
    values[id] = Number.isFinite(v) ? v : 0;
  }
  values.cashPct = Math.min(100, Math.max(0, values.cashPct));
  return values;
}

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function classifyPct(n) {
  if (n > 0.0001) return "accretive";
  if (n < -0.0001) return "dilutive";
  return "neutral";
}

function render() {
  const inputs = readInputs();

  document.getElementById("mixHint").textContent = `${inputs.cashPct}% cash / ${
    100 - inputs.cashPct
  }% stock`;

  const r = computeDeal(inputs);

  setText("out-offerPricePerShare", usd(r.offerPricePerShare));
  setText("out-totalEquityValue", usdMM(r.totalEquityValue));
  setText("out-cashConsideration", usdMM(r.cashConsideration));
  setText("out-stockConsideration", usdMM(r.stockConsideration));
  setText("out-newSharesIssued", mm(r.newSharesIssued));
  setText("out-newInterestExpense", usdMM(r.newInterestExpense));

  setText("out-proFormaNetIncome", usdMM(r.proFormaNetIncome));
  setText("out-proFormaShares", mm(r.proFormaShares));
  setText("out-acquirerStandaloneEps", eps(r.acquirerStandaloneEps));
  setText("out-proFormaEps", eps(r.proFormaEps));

  const verdict = document.getElementById("out-verdict");
  const cls = classifyPct(r.accretionDilutionPct);
  verdict.className = `verdict verdict--${cls}`;
  const label =
    cls === "accretive" ? "Accretive" : cls === "dilutive" ? "Dilutive" : "Neutral";
  setText("out-accretionDilutionPct", `${pct(r.accretionDilutionPct)} (${label})`);

  const rows = sensitivity(inputs);
  const body = document.getElementById("sensitivity-body");
  body.innerHTML = "";
  for (const row of rows) {
    const tr = document.createElement("tr");
    const adCls = classifyPct(row.accretionDilutionPct);
    tr.innerHTML = `
      <td>${row.cashPct}%</td>
      <td>${row.stockPct}%</td>
      <td>${eps(row.proFormaEps)}</td>
      <td class="ad ad--${adCls}">${pct(row.accretionDilutionPct)}</td>
    `;
    body.appendChild(tr);
  }
}

for (const id of inputIds) {
  document.getElementById(id).addEventListener("input", render);
}

render();
