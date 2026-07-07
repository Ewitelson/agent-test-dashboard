# M&A Accretion / Dilution Calculator

A single-page web calculator for merger & acquisition accretion/dilution
analysis. Enter the acquirer and target financials plus the deal terms, and the
app computes the pro forma EPS impact of the acquisition, including a sensitivity
table across different cash/stock consideration mixes.

The calculation logic lives in [`src/calc.js`](src/calc.js) as pure functions so
it can be reused and tested independently of the UI.

## Running locally

No build step or dependencies are required — it is plain HTML/CSS/JavaScript.

**Option A — with the bundled dev server (Python 3):**

```bash
npm start        # serves the current directory at http://localhost:8000
```

Then open http://localhost:8000 in your browser.

**Option B — open the file directly:**

Because the app loads JavaScript as ES modules, most browsers block
`file://` module imports. Prefer serving it over HTTP with any static server,
e.g.:

```bash
python3 -m http.server 8000     # or: npx serve
```

## Running the tests

A small Node test validates the math against the sample scenario below (no
dependencies, uses the built-in test assertions):

```bash
npm test
```

## Inputs

- **Acquirer:** share price, diluted shares outstanding (mm), net income ($mm)
- **Target:** current share price, diluted shares outstanding (mm), net income ($mm)
- **Deal terms:**
  - offer premium (%) over the target's current share price
  - % of consideration paid in cash vs. stock
  - interest rate (%) on the new debt used to fund the cash portion

Shares are entered in millions and net income in millions of dollars.

## Outputs

- Offer price per share and total target equity value
- New shares issued to fund the stock portion
- New interest expense from the debt portion
- Pro forma combined net income
- Pro forma diluted share count
- Pro forma EPS
- Accretion / (dilution) to the acquirer's standalone EPS, shown as a percentage
- A sensitivity table showing accretion/dilution at several cash/stock mixes
  (100% cash, 50/50, 100% stock)

## How it works

Given the inputs, the model computes:

```
offer price per share = target price × (1 + offer premium %)
total equity value     = offer price per share × target diluted shares
cash consideration     = total equity value × cash %
stock consideration    = total equity value × (1 − cash %)

new debt               = cash consideration        (entire cash portion is debt-funded)
new interest expense   = new debt × debt rate %
new shares issued      = stock consideration ÷ acquirer share price

pro forma net income   = acquirer NI + target NI − new interest expense
pro forma shares       = acquirer diluted shares + new shares issued
pro forma EPS          = pro forma net income ÷ pro forma shares

acquirer standalone EPS = acquirer NI ÷ acquirer diluted shares
accretion / (dilution) % = (pro forma EPS ÷ acquirer standalone EPS − 1) × 100
```

A positive percentage is **accretive** (EPS goes up); a negative percentage is
**dilutive** (EPS goes down).

## Simplifying assumptions

These assumptions are intentional and apply throughout the model:

- **No tax effects.** Taxes are ignored entirely — there is no tax shield on the
  new interest expense and no tax adjustments anywhere in the calculation.
- **No synergies.** The base case assumes no revenue or cost synergies.
- **Instant, frictionless close.** The deal is assumed to close instantly with no
  transaction costs.
- **Cash portion is fully debt-funded.** The entire cash portion of the
  consideration is funded with new debt; no existing balance-sheet cash is used.
- **Stock issued at current price.** New acquirer shares issued to fund the stock
  portion are priced at the acquirer's current share price.

## Sample scenario

The app loads with this scenario pre-filled:

| Input | Value |
| --- | --- |
| Acquirer share price | $50 |
| Acquirer diluted shares | 100mm |
| Acquirer net income | $200mm |
| Target share price | $20 |
| Target diluted shares | 50mm |
| Target net income | $50mm |
| Offer premium | 30% |
| Consideration mix | 50% cash / 50% stock |
| Debt interest rate | 6% |

Expected results (50% cash / 50% stock):

| Output | Value |
| --- | --- |
| Offer price per share | $26.00 |
| Total target equity value | $1,300mm |
| Cash consideration (new debt) | $650mm |
| Stock consideration | $650mm |
| New shares issued | 13mm |
| New interest expense | $39mm |
| Pro forma combined net income | $211mm |
| Pro forma diluted share count | 113mm |
| Acquirer standalone EPS | $2.00 |
| Pro forma EPS | ~$1.867 |
| **Accretion / (dilution)** | **≈ −6.64% (dilutive)** |

Sensitivity across consideration mixes:

| Cash | Stock | Pro forma EPS | Accretion / (Dilution) |
| --- | --- | --- | --- |
| 100% | 0% | $1.72 | −14.00% |
| 50% | 50% | ~$1.867 | −6.64% |
| 0% | 100% | ~$1.984 | −0.79% |
