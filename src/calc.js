// Pure calculation logic for M&A accretion/dilution analysis.
// Shares are expressed in millions; net income and prices produce values in $mm.
// All calculations ignore taxes, synergies, and transaction costs (see README).

/**
 * @typedef {Object} DealInputs
 * @property {number} acquirerPrice       Acquirer share price ($)
 * @property {number} acquirerShares      Acquirer diluted shares outstanding (mm)
 * @property {number} acquirerNetIncome   Acquirer net income ($mm)
 * @property {number} targetPrice         Target current share price ($)
 * @property {number} targetShares        Target diluted shares outstanding (mm)
 * @property {number} targetNetIncome     Target net income ($mm)
 * @property {number} offerPremiumPct     Offer premium over target price (%)
 * @property {number} cashPct             % of consideration paid in cash
 * @property {number} debtRatePct         Interest rate on new debt (%)
 */

/**
 * Compute the full accretion/dilution result for a single consideration mix.
 * @param {DealInputs} inputs
 */
export function computeDeal(inputs) {
  const {
    acquirerPrice,
    acquirerShares,
    acquirerNetIncome,
    targetPrice,
    targetShares,
    targetNetIncome,
    offerPremiumPct,
    cashPct,
    debtRatePct,
  } = inputs;

  const offerPricePerShare = targetPrice * (1 + offerPremiumPct / 100);
  const totalEquityValue = offerPricePerShare * targetShares;

  const cashFraction = cashPct / 100;
  const stockFraction = 1 - cashFraction;

  const cashConsideration = totalEquityValue * cashFraction;
  const stockConsideration = totalEquityValue * stockFraction;

  // The entire cash portion is funded with new debt (no balance-sheet cash used).
  const newDebt = cashConsideration;
  const newInterestExpense = newDebt * (debtRatePct / 100);

  // New acquirer shares issued to fund the stock portion, priced at the
  // acquirer's current share price.
  const newSharesIssued = acquirerPrice > 0 ? stockConsideration / acquirerPrice : 0;

  // No tax effects: interest is subtracted directly, with no tax shield.
  const proFormaNetIncome = acquirerNetIncome + targetNetIncome - newInterestExpense;
  const proFormaShares = acquirerShares + newSharesIssued;
  const proFormaEps = proFormaShares > 0 ? proFormaNetIncome / proFormaShares : 0;

  const acquirerStandaloneEps = acquirerShares > 0 ? acquirerNetIncome / acquirerShares : 0;
  const accretionDilutionPct =
    acquirerStandaloneEps !== 0 ? (proFormaEps / acquirerStandaloneEps - 1) * 100 : 0;

  return {
    offerPricePerShare,
    totalEquityValue,
    cashConsideration,
    stockConsideration,
    newDebt,
    newInterestExpense,
    newSharesIssued,
    proFormaNetIncome,
    proFormaShares,
    proFormaEps,
    acquirerStandaloneEps,
    accretionDilutionPct,
  };
}

/**
 * Build a sensitivity table across a set of cash-consideration percentages.
 * @param {DealInputs} inputs
 * @param {number[]} cashMixes - list of cash % values (default: 100, 50, 0)
 */
export function sensitivity(inputs, cashMixes = [100, 50, 0]) {
  return cashMixes.map((cashPct) => {
    const r = computeDeal({ ...inputs, cashPct });
    return {
      cashPct,
      stockPct: 100 - cashPct,
      proFormaEps: r.proFormaEps,
      accretionDilutionPct: r.accretionDilutionPct,
    };
  });
}
