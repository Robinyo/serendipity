# Configuration

We use **Handsontable** (with **HyperFormula** for spreadsheet formulas) and **Angular Signals** to support Australian Accounting Standards Board (AASB) financial statements—primarily **AASB 1060** (General Purpose Financial Statements – Simplified Disclosures) alongside **AASB 101 / AASB 107 / AASB 16** references used in the templates.

## Directory Structure

We split row templates and formula builders by statement type and model provider while keeping a single shared Handsontable component (`AasbFinancialStatement`):

```text
financial-statement/
├── aasb-financial-statement.ts          # Component, gridSettings, signals, afterChange normalization
├── statement-types.ts                   # StatementType, StatementTemplateId, RowDirection, RowKind, StatementRowDef, widths
├── aasb-numeric.renderer.ts             # aasbNumericRenderer + createNumericColumn
└── templates/
    ├── template-registry.ts             # Provider/statement lookup (deloitte & pwc) + resolveTemplateEntry
    ├── deloitte/
    │   ├── profit-or-loss.template.ts       # Initial rows + applyProfitOrLossFormulas + insert helper
    │   ├── financial-position.template.ts   # buildFinancialPositionRows + applyFinancialPositionFormulas
    │   ├── changes-in-equity.template.ts    # buildChangesInEquityRows + applyChangesInEquityFormulas
    │   └── cash-flows.template.ts           # buildCashFlowsRows + applyCashFlowsFormulas
    └── pwc/
        ├── profit-or-loss.template.ts       # Initial rows + applyProfitOrLossFormulas + insert helper
        ├── financial-position.template.ts   # buildFinancialPositionRows + applyFinancialPositionFormulas
        ├── changes-in-equity.template.ts    # buildChangesInEquityRows + applyChangesInEquityFormulas
        └── cash-flows.template.ts           # buildCashFlowsRows + applyCashFlowsFormulas
```

* **Why one component + separate templates:** Column widths, `hiddenColumns`, HyperFormula setup, accounting underlines, parentheses rendering, and edit normalisation are shared, while each statement has distinct row structures and subtotal rules.

## Core Design Decisions

### 1. Explicit `direction` Field & Magnitude Storage

* Each row carries `direction: 'inflow' | 'outflow' | 'neutral'` and a stable `id`, alongside `kind` (`section | item | subtotal | opening | balance | total`).
* Line-item amounts (`col3`–`col6`) are normalised to **non-negative magnitudes** (`Math.abs()`) in `onAfterChange` (ignoring `source === 'loadData'`) so users don't accidentally double-negate expenses during edits or copy/paste.
* **Signed-value exceptions (PwC templates):** Some sample rows carry signed values directly in their amount cells—for example, `Other gains/losses` (`-138` in `col4` with `direction: 'inflow'`), `Hedging reserve` (`-224` in the current-year sample column), and equity reserve/movement entries (`-312`, `-142`, `-12865`, `-431`, `-25940`). Relax `Math.abs()` normalization in `onAfterChange` for signed/gain-loss rows if users edit those cells.
* Formula builders apply signs dynamically from `direction` (and ID-based row lookups) rather than relying on hardcoded A1 ranges or manual minus signs.

### 2. Signal-Backed State & Dynamic Formulas (Add / Delete Ready)

* Row state lives in a writable Angular `signal<StatementRowDef[]>` and re-initialises in an `effect()` when `statementType()`, `templateId()`, or `yearEnded()` changes.
* `activeRowDefs()` computes formulas dynamically from the current row order before building `sheetData()` via `TEMPLATE_REGISTRY`:
* **Statement of Profit or Loss (Deloitte & PwC):** `applyProfitOrLossFormulas()` sums items before `pbt` using `direction`, then links `tax`, `cont-profit`, and `total-profit` (plus OCI/TCI in PwC).
* **Statement of Financial Position (Deloitte & PwC):** `applyFinancialPositionFormulas()` computes section `SUM` ranges, subtotals, totals, and `net-assets` dynamically by row ID.
* **Statement of Changes in Equity (Deloitte & PwC):** `applyChangesInEquityFormulas()` computes subtotals, closing balances, and `col6` row totals dynamically by row ID.
* **Statement of Cash Flows (Deloitte & PwC):** `applyCashFlowsFormulas()` sums each activity section between its section and subtotal rows, then computes net cash change and closing cash. In PwC, `op-payments-subtotal` is included as an unlabelled subtotal after `op-payments-suppliers` (`op-receipts - op-payments-suppliers`), and the calculated operating cash flow (`42,963` / `30,506`) reflects exact line-item arithmetic rather than the PwC model-book's printed totals (`43,054` / `30,476`).
* Summary, subtotal, opening, balance, and total rows are marked `readOnly` in amount columns.

### 3. Handsontable Integration & Styling Gotchas

* **Hooks in `settings`, not outputs:** `@handsontable/angular-wrapper` does not emit `(afterChange)` as an Angular output, so `afterChange` is passed inside `gridSettings()`.
* **Per-cell renderer & typing:** `aasbNumericRenderer` is attached in both `createNumericColumn()` and `cells()` (with `Partial<CellPropsWithDirection>` cast to `Handsontable.CellProperties` to avoid `TS2322`), strips commas before parsing formula/string values, and forces `text-align: right` so calculated rows align with input rows.
* **Accounting underlines:** CSS classes (`fs-underline-single`, `fs-underline-double`) are applied to subtotals, balances, and totals in amount columns.

## Use of Parentheses

Under AASB conventions, parentheses are the standard way to show negative figures across all four statements, though how they are triggered depends on the statement's layout and context.

### 1. Statement of Profit or Loss (AASB 1060 / AASB 101)

* **Expenses & outflows:** Line items with `direction === 'outflow'` (e.g., raw materials, employee benefits, finance costs, income tax expense) render in parentheses when non-zero, while the formula builder subtracts them to reach `Profit before tax` and `Profit for the year from continuing operations`.
* **Losses:** Any negative calculated result or net loss (e.g., a loss from discontinued operations or net loss for the year) renders in parentheses.

### 2. Statement of Financial Position (AASB 1060 / AASB 101)

* **Deficit balances & contra items:** Negative values (such as accumulated losses, deficit reserves, or contra balances) render in parentheses via `aasbNumericRenderer`.
* **Assets, liabilities & equity:** Standard balances are stored as positive magnitudes; currently `aasbDirection` is forced to `'neutral'` on Financial Position so parentheses only appear on negative values rather than treating liabilities as outflows.

### 3. Statement of Changes in Equity (AASB 1060 / AASB 101)

* **Transactions reducing equity:** Items like dividends (`direction: 'outflow'`) are tagged for future consistency, while `aasbDirection` is currently `'neutral'` in the grid so parentheses follow signed/negative values across columns (`col3`–`col6`).
* **Deficit balances:** Opening or closing balances in deficit are bracketed.

### 4. Statement of Cash Flows (AASB 1060 / AASB 107)

* **Cash outflows:** Operating, investing, and financing payments (`direction: 'outflow'`) render in parentheses and are subtracted in `applyCashFlowsFormulas()`.
* **Net decreases:** Negative subtotals/totals (e.g., net cash used in investing/financing activities, net decrease in cash, or negative FX impact) render in parentheses.

---

## Open Follow-Ups

* Add `insertCashFlowsLineItem()` / section-aware add & delete guards (similar to Profit or Loss).
* Update any callers/tests asserting `CreateFinancialStatementResult` to expect `templateId` (`'deloitte' | 'pwc'`), and keep `StatementTemplateId` aligned with `TEMPLATE_REGISTRY` keys.
* Confirm whether `onAfterChange` should exempt signed/gain-loss rows from `Math.abs()` normalization.
