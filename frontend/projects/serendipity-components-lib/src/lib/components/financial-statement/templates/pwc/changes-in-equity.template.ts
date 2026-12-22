import type { StatementRowDef } from '../../statement-types';

type EquityColLetter = 'D' | 'E' | 'F';

function getRowNumberById(
  rows: readonly StatementRowDef[],
  id: string
): number | undefined {
  const idx = rows.findIndex((r) => r.id === id);
  return idx >= 0 ? idx + 1 : undefined;
}

function buildSumFormula(
  rows: readonly StatementRowDef[],
  rowIds: readonly string[],
  colLetter: EquityColLetter
): string {
  const refs = rowIds
    .map((id) => getRowNumberById(rows, id))
    .filter((rowNum): rowNum is number => rowNum !== undefined)
    .map((rowNum) => `${colLetter}${rowNum}`);

  return refs.length ? `=${refs.join('+')}` : '=0';
}

function buildAddFormula(
  rows: readonly StatementRowDef[],
  rowIds: readonly string[],
  colLetter: EquityColLetter
): string {
  const refs = rowIds
    .map((id) => getRowNumberById(rows, id))
    .filter((rowNum): rowNum is number => rowNum !== undefined)
    .map((rowNum) => `${colLetter}${rowNum}`);

  return refs.length ? `=${refs.join('+')}` : '=0';
}

export function applyChangesInEquityFormulas(
  rows: StatementRowDef[]
): StatementRowDef[] {
  const priorYearMovements = [
    'py-tci',
    'py-hedge-transfer',
    'py-dividends',
  ] as const;

  const currentYearMovements = [
    'cy-tci',
    'cy-hedge-transfer',
    'cy-contrib-equity',
    'cy-bus-combo-shares',
    'cy-dividends',
  ] as const;

  const cols: readonly EquityColLetter[] = ['D', 'E', 'F'];

  // Pass 1: compute subtotal and closing-balance formulas for columns D, E, F
  const withComponentFormulas = rows.map((row) => {
    if (row.id === 'py-tci') {
      return {
        ...row,
        col3: buildAddFormula(rows, ['py-profit', 'py-oci'], 'D'),
        col4: buildAddFormula(rows, ['py-profit', 'py-oci'], 'E'),
        col5: buildAddFormula(rows, ['py-profit', 'py-oci'], 'F'),
      };
    }

    if (row.id === 'bal-py-end') {
      const colFormulas: Record<EquityColLetter, string> = { D: '', E: '', F: '' };
      for (const col of cols) {
        const startExpr = buildSumFormula(rows, ['bal-py-start'], col).slice(1);
        const moveExpr = buildSumFormula(rows, priorYearMovements, col).slice(1);
        colFormulas[col] = `=${startExpr}+${moveExpr}`;
      }
      return {
        ...row,
        col3: colFormulas.D,
        col4: colFormulas.E,
        col5: colFormulas.F,
      };
    }

    if (row.id === 'cy-tci') {
      return {
        ...row,
        col3: buildAddFormula(rows, ['cy-profit', 'cy-oci'], 'D'),
        col4: buildAddFormula(rows, ['cy-profit', 'cy-oci'], 'E'),
        col5: buildAddFormula(rows, ['cy-profit', 'cy-oci'], 'F'),
      };
    }

    if (row.id === 'bal-cy-end') {
      const colFormulas: Record<EquityColLetter, string> = { D: '', E: '', F: '' };
      for (const col of cols) {
        const startExpr = buildSumFormula(rows, ['bal-py-end'], col).slice(1);
        const moveExpr = buildSumFormula(rows, currentYearMovements, col).slice(1);
        colFormulas[col] = `=${startExpr}+${moveExpr}`;
      }
      return {
        ...row,
        col3: colFormulas.D,
        col4: colFormulas.E,
        col5: colFormulas.F,
      };
    }

    return row;
  });

  // Pass 2: compute Total equity (col6) for every non-section row by row index
  return withComponentFormulas.map((row, idx) => {
    if (row.kind === 'section') {
      return row;
    }
    const rowNum = idx + 1;
    return {
      ...row,
      col6: `=D${rowNum}+E${rowNum}+F${rowNum}`,
    };
  });
}

/**
 * PwC AASB 1060 illustrative Statement of Changes in Equity (sample values in $'000).
 * Column headers remain driven by AasbFinancialStatement (Deloitte column headers).
 */
export function buildChangesInEquityRows(yearEnded: number): StatementRowDef[] {
  const priorYear = yearEnded - 1;
  const twoYearsAgo = yearEnded - 2;

  const rows: StatementRowDef[] = [
    {
      id: 'bal-py-start',
      kind: 'opening',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(c)',
      label: `Balance at 1 July ${twoYearsAgo}`,
      notes: '',
      col3: 62619,
      col4: -312,
      col5: 28335,
      col6: 0,
    },
    {
      id: 'py-profit',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(c)(i)',
      label: 'Profit for the period',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 29843,
      col6: 0,
    },
    {
      id: 'py-oci',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(c)(ii)',
      label: 'Other comprehensive income for the period',
      notes: '',
      col3: 0,
      col4: -142,
      col5: 0,
      col6: 0,
    },
    {
      id: 'py-tci',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(a)',
      label: 'Total comprehensive income for the period',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
    },
    {
      id: 'py-hedge-transfer',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label:
        'Deferred hedging gains and losses and costs of hedging transferred to the carrying value of inventory purchased during the year (net of tax)',
      notes: '',
      col3: 0,
      col4: 475,
      col5: 0,
      col6: 0,
    },
    {
      id: 'sec-py-owners',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(c)(iii)',
      label: 'Transactions with owners in their capacity as owners:',
      notes: '',
      col3: '',
      col4: '',
      col5: '',
      col6: '',
    },
    {
      id: 'py-dividends',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Dividends provided for or paid',
      notes: '8(c)',
      col3: 0,
      col4: 0,
      col5: -12865,
      col6: 0,
    },
    {
      id: 'bal-py-end',
      kind: 'balance',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(c)',
      label: `Balance at 30 June ${priorYear}`,
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
    },
    {
      id: 'cy-profit',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(c)(i)',
      label: 'Profit for the period',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 38811,
      col6: 0,
    },
    {
      id: 'cy-oci',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(c)(ii)',
      label: 'Other comprehensive income',
      notes: '',
      col3: 0,
      col4: -431,
      col5: 0,
      col6: 0,
    },
    {
      id: 'cy-tci',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(a)',
      label: 'Total comprehensive income for the period',
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
    },
    {
      id: 'cy-hedge-transfer',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label:
        'Deferred hedging gains and losses and costs of hedging transferred to the carrying value of inventory purchased during the year (net of tax)',
      notes: '',
      col3: 0,
      col4: 186,
      col5: 0,
      col6: 0,
    },
    {
      id: 'sec-cy-owners',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(c)(iii)',
      label: 'Transactions with owners in their capacity as owners:',
      notes: '',
      col3: '',
      col4: '',
      col5: '',
      col6: '',
    },
    {
      id: 'cy-contrib-equity',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Contributions of equity, net of transaction costs and tax',
      notes: '8(a)',
      col3: 10305,
      col4: 0,
      col5: 0,
      col6: 0,
    },
    {
      id: 'cy-bus-combo-shares',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label:
        'Issue of ordinary shares as consideration for a business combination, net of transaction costs and tax',
      notes: '8(a), 10',
      col3: 14781,
      col4: 0,
      col5: 0,
      col6: 0,
    },
    {
      id: 'cy-dividends',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Dividends provided for or paid',
      notes: '8(c)',
      col3: 0,
      col4: 0,
      col5: -25940,
      col6: 0,
    },
    {
      id: 'bal-cy-end',
      kind: 'balance',
      direction: 'neutral',
      aasbRef: 'AASB 1060:61(c)',
      label: `Balance at 30 June ${yearEnded}`,
      notes: '',
      col3: 0,
      col4: 0,
      col5: 0,
      col6: 0,
    },
  ];

  return applyChangesInEquityFormulas(rows);
}
