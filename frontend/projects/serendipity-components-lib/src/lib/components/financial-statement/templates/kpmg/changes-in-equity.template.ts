import type { StatementRowDef } from '../../statement-types';

type EquityColKey = 'col3' | 'col4' | 'col5' | 'col6' | 'col7' | 'col8';
type EquityColLetter = 'D' | 'E' | 'F' | 'G' | 'H' | 'I';

const EQUITY_COLS: readonly { key: EquityColKey; letter: EquityColLetter }[] = [
  { key: 'col3', letter: 'D' }, // Share capital
  { key: 'col4', letter: 'E' }, // Translation reserve
  { key: 'col5', letter: 'F' }, // Hedging reserve
  { key: 'col6', letter: 'G' }, // Profits reserve
  { key: 'col7', letter: 'H' }, // Convertible notes
  { key: 'col8', letter: 'I' }, // Retained earnings
];

function getRowNumberById(
  rows: readonly StatementRowDef[],
  id: string
): number | undefined {
  const idx = rows.findIndex((r) => r.id === id);
  return idx >= 0 ? idx + 1 : undefined;
}

function buildSumByIdsFormula(
  rows: readonly StatementRowDef[],
  rowIds: readonly string[],
  letter: EquityColLetter
): string {
  const refs = rowIds
    .map((id) => getRowNumberById(rows, id))
    .filter((rowNum): rowNum is number => rowNum !== undefined)
    .map((rowNum) => `${letter}${rowNum}`);

  return refs.length ? `=${refs.join('+')}` : '=0';
}

export function applyChangesInEquityFormulas(
  rows: StatementRowDef[]
): StatementRowDef[] {
  const pyMovements = [
    'py-tci',
    'py-transfer-profits',
    'py-dividends',
  ] as const;

  const cyMovements = [
    'cy-tci',
    'cy-hedge-transfer',
    'cy-issue-shares',
    'cy-issue-notes',
    'cy-transfer-profits',
    'cy-dividends',
  ] as const;

  // Pass 1: subtotals and closing balances across columns D..I (col3..col8)
  const withComponentFormulas = rows.map((row) => {
    if (row.id === 'py-tci') {
      const patch: Partial<StatementRowDef> = {};
      for (const { key, letter } of EQUITY_COLS) {
        patch[key] = buildSumByIdsFormula(rows, ['py-profit', 'py-oci'], letter);
      }
      return { ...row, ...patch };
    }

    if (row.id === 'bal-py-end') {
      const patch: Partial<StatementRowDef> = {};
      for (const { key, letter } of EQUITY_COLS) {
        const startExpr = buildSumByIdsFormula(rows, ['bal-py-start'], letter).slice(1);
        const moveExpr = buildSumByIdsFormula(rows, pyMovements, letter).slice(1);
        patch[key] = `=${startExpr}+${moveExpr}`;
      }
      return { ...row, ...patch };
    }

    if (row.id === 'cy-tci') {
      const patch: Partial<StatementRowDef> = {};
      for (const { key, letter } of EQUITY_COLS) {
        patch[key] = buildSumByIdsFormula(rows, ['cy-profit', 'cy-oci'], letter);
      }
      return { ...row, ...patch };
    }

    if (row.id === 'bal-cy-end') {
      const patch: Partial<StatementRowDef> = {};
      for (const { key, letter } of EQUITY_COLS) {
        const startExpr = buildSumByIdsFormula(rows, ['bal-py-end'], letter).slice(1);
        const moveExpr = buildSumByIdsFormula(rows, cyMovements, letter).slice(1);
        patch[key] = `=${startExpr}+${moveExpr}`;
      }
      return { ...row, ...patch };
    }

    return row;
  });

  // Pass 2: Total equity (col9 / J) = sum of D..I on every non-section row
  return withComponentFormulas.map((row, idx) => {
    if (row.kind === 'section') {
      return row;
    }
    const rowNum = idx + 1;
    return {
      ...row,
      col9: `=SUM(D${rowNum}:I${rowNum})`,
    };
  });
}

/**
 * KPMG AASB 1060 illustrative Statement of Changes in Equity (sample values in $'000).
 * Column headers remain driven by AasbFinancialStatement (matching the Deloitte template).
 */
export function buildChangesInEquityRows(yearEnded: number): StatementRowDef[] {
  const priorYear = yearEnded - 1;
  const twoYearsAgo = yearEnded - 2;

  const rows: StatementRowDef[] = [
    {
      id: 'bal-py-start',
      kind: 'opening',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(c)',
      label: `Balance at 1 July ${twoYearsAgo}`,
      notes: '',
      col3: 18050,
      col4: -119,
      col5: 399,
      col6: 3521,
      col7: 0,
      col8: 12900,
      col9: 0,
    },
    {
      id: 'sec-py-tci',
      kind: 'section',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total comprehensive income',
      notes: '',
      col3: '',
      col4: '',
      col5: '',
      col6: '',
      col7: '',
      col8: '',
      col9: '',
    },
    {
      id: 'py-profit',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(c)(i)',
      label: 'Profit for the period',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
      col7: 0,
      col8: 5490,
      col9: 0,
    },
    {
      id: 'py-oci',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(c)(ii)',
      label: 'OCI for the period',
      notes: '',
      col3: 0,
      col4: 297,
      col5: 65,
      col6: 0,
      col7: 0,
      col8: -3,
      col9: 0,
    },
    {
      id: 'py-tci',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(a)',
      label: 'Total comprehensive income for the period',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
      col7: 0,
      col8: 0,
      col9: 0,
    },
    {
      id: 'sec-py-owners',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(c)(iii)',
      label: 'Transactions with owners of the Company — Contributions and distributions',
      notes: '',
      col3: '',
      col4: '',
      col5: '',
      col6: '',
      col7: '',
      col8: '',
      col9: '',
    },
    {
      id: 'py-transfer-profits',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Transfer to profits reserve',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 9382,
      col7: 0,
      col8: -9382,
      col9: 0,
    },
    {
      id: 'py-dividends',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Dividends',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: -571,
      col7: 0,
      col8: 0,
      col9: 0,
    },
    {
      id: 'bal-py-end',
      kind: 'balance',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(c)',
      label: `Balance at 30 June ${priorYear}`,
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
      col7: 0,
      col8: 0,
      col9: 0,
    },
    {
      id: 'sec-cy-tci',
      kind: 'section',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total comprehensive income',
      notes: '',
      col3: '',
      col4: '',
      col5: '',
      col6: '',
      col7: '',
      col8: '',
      col9: '',
    },
    {
      id: 'cy-profit',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(c)(i)',
      label: 'Profit for the period',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
      col7: 0,
      col8: 4830,
      col9: 0,
    },
    {
      id: 'cy-oci',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(c)(ii)',
      label: 'OCI for the period',
      notes: '',
      col3: 0,
      col4: 485,
      col5: -35,
      col6: 0,
      col7: 0,
      col8: 13,
      col9: 0,
    },
    {
      id: 'cy-tci',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(a)',
      label: 'Total comprehensive income for the period',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
      col7: 0,
      col8: 0,
      col9: 0,
    },
    {
      id: 'cy-hedge-transfer',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Hedging gains and losses and costs of hedging transferred to the cost of inventory',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 8,
      col6: 0,
      col7: 0,
      col8: 0,
      col9: 0,
    },
    {
      id: 'sec-cy-owners',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(c)(iii)',
      label: 'Transactions with owners of the Company — Contributions and distributions',
      notes: '',
      col3: '',
      col4: '',
      col5: '',
      col6: '',
      col7: '',
      col8: '',
      col9: '',
    },
    {
      id: 'cy-issue-shares',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Issue of ordinary shares',
      notes: '19(A)',
      col3: 1550,
      col4: 0,
      col5: 0,
      col6: 0,
      col7: 0,
      col8: 0,
      col9: 0,
    },
    {
      id: 'cy-issue-notes',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Issue of convertible notes',
      notes: '20(C)',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
      col7: 109,
      col8: 0,
      col9: 0,
    },
    {
      id: 'cy-transfer-profits',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Transfer to profits reserve',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 10126,
      col7: 0,
      col8: -10126,
      col9: 0,
    },
    {
      id: 'cy-dividends',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Dividends',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: -1243,
      col7: 0,
      col8: 0,
      col9: 0,
    },
    {
      id: 'bal-cy-end',
      kind: 'balance',
      direction: 'neutral',
      aasbRef: 'AASB 1060.61(c)',
      label: `Balance at 30 June ${yearEnded}`,
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
      col7: 0,
      col8: 0,
      col9: 0,
    },
  ];

  return applyChangesInEquityFormulas(rows);
}
