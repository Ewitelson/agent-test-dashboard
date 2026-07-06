import assert from "node:assert/strict";
import { computeDeal, sensitivity } from "../src/calc.js";

// Sample scenario from the task specification.
const sample = {
  acquirerPrice: 50,
  acquirerShares: 100,
  acquirerNetIncome: 200,
  targetPrice: 20,
  targetShares: 50,
  targetNetIncome: 50,
  offerPremiumPct: 30,
  cashPct: 50,
  debtRatePct: 6,
};

let passed = 0;
function check(name, actual, expected, tol = 1e-6) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${name}: expected ${expected}, got ${actual}`,
  );
  passed++;
  console.log(`  ok  ${name} = ${actual}`);
}

console.log("Sample scenario (50% cash / 50% stock):");
const r = computeDeal(sample);
check("offerPricePerShare", r.offerPricePerShare, 26);
check("totalEquityValue", r.totalEquityValue, 1300);
check("cashConsideration", r.cashConsideration, 650);
check("stockConsideration", r.stockConsideration, 650);
check("newDebt", r.newDebt, 650);
check("newInterestExpense", r.newInterestExpense, 39);
check("newSharesIssued", r.newSharesIssued, 13);
check("proFormaNetIncome", r.proFormaNetIncome, 211);
check("proFormaShares", r.proFormaShares, 113);
check("acquirerStandaloneEps", r.acquirerStandaloneEps, 2);
check("proFormaEps", r.proFormaEps, 211 / 113);
check("accretionDilutionPct", r.accretionDilutionPct, (211 / 113 / 2 - 1) * 100);

console.log("\nSensitivity table:");
const rows = sensitivity(sample);
// 100% cash
check("100% cash EPS", rows[0].proFormaEps, 172 / 100);
check("100% cash A/D%", rows[0].accretionDilutionPct, (1.72 / 2 - 1) * 100);
// 50 / 50
check("50/50 EPS", rows[1].proFormaEps, 211 / 113);
// 100% stock
check("100% stock EPS", rows[2].proFormaEps, 250 / 126);
check("100% stock A/D%", rows[2].accretionDilutionPct, (250 / 126 / 2 - 1) * 100);

console.log(`\nAll ${passed} assertions passed.`);
