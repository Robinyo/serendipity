import type { StatementRowDef } from '../../statement-types';

type CashFlowColLetter = 'D' | 'E';

function getRowNumberById(
  rows: readonly StatementRowDef[],
  id: string
): number | undefined {
  const idx = rows.findIndex((r) => r.id === id);
  return idx >= 0 ? idx + 1 : undefined;
}

function buildSectionSumFormula(
  rows: readonly StatementRowDef[],
  startSectionId: string,
  endSubtotalId: string,
  colLetter: CashFlowColLetter
): string {
  const startIdx = rows.findIndex((r) => r.id === startSectionId);
  const endIdx = rows.findIndex((r) => r.id === endSubtotalId);

  if (startIdx < 0 || endIdx <= startIdx + 1) return '=0';

  const refs = rows
    .slice(startIdx + 1, endIdx)
    .map((row, offset) => ({ row, rowNum: startIdx + 1 + offset + 1 }))
    .filter(({ row }) => row.kind === 'item')
    .map(({ row, rowNum }) =>
      row.direction === 'outflow' ? `-${colLetter}${rowNum}` : `+${colLetter}${rowNum}`
    );

  if (!refs.length) return '=0';
  const expr = refs.join('');
  return `=${expr.startsWith('+') ? expr.slice(1) : expr}`;
}

export function applyCashFlowsFormulas(
  rows: StatementRowDef[]
): StatementRowDef[] {
  const receiptsRow = getRowNumberById(rows, 'op-receipts');
  const paymentsRow = getRowNumberById(rows, 'op-payments-suppliers');
  const opRow = getRowNumberById(rows, 'op-cash-flow');
  const invRow = getRowNumberById(rows, 'inv-cash-flow');
  const finRow = getRowNumberById(rows, 'fin-cash-flow');
  const netChangeRow = getRowNumberById(rows, 'net-cash-change');
  const openCashRow = getRowNumberById(rows, 'cash-opening');

  const buildDiff = (
    col: CashFlowColLetter,
    inflowRow: number | undefined,
    outflowRow: number | undefined
  ): string => {
    if (inflowRow !== undefined && outflowRow !== undefined) {
      return `=${col}${inflowRow}-${col}${outflowRow}`;
    }
    if (inflowRow !== undefined) return `=${col}${inflowRow}`;
    if (outflowRow !== undefined) return `=-${col}${outflowRow}`;
    return '=0';
  };

  return rows.map((row) => {
    switch (row.id) {
      case 'op-payments-subtotal':
        return {
          ...row,
          col3: buildDiff('D', receiptsRow, paymentsRow),
          col4: buildDiff('E', receiptsRow, paymentsRow),
        };

      case 'op-cash-flow':
        return {
          ...row,
          col3: buildSectionSumFormula(rows, 'sec-op', 'op-cash-flow', 'D'),
          col4: buildSectionSumFormula(rows, 'sec-op', 'op-cash-flow', 'E'),
        };

      case 'inv-cash-flow':
        return {
          ...row,
          col3: buildSectionSumFormula(rows, 'sec-inv', 'inv-cash-flow', 'D'),
          col4: buildSectionSumFormula(rows, 'sec-inv', 'inv-cash-flow', 'E'),
        };

      case 'fin-cash-flow':
        return {
          ...row,
          col3: buildSectionSumFormula(rows, 'sec-fin', 'fin-cash-flow', 'D'),
          col4: buildSectionSumFormula(rows, 'sec-fin', 'fin-cash-flow', 'E'),
        };

      case 'net-cash-change': {
        const buildNet = (col: CashFlowColLetter): string => {
          const parts = [opRow, invRow, finRow]
            .filter((r): r is number => r !== undefined)
            .map((r) => `${col}${r}`);
          return parts.length ? `=${parts.join('+')}` : '=0';
        };
        return {
          ...row,
          col3: buildNet('D'),
          col4: buildNet('E'),
        };
      }

      case 'cash-closing': {
        const buildClosing = (col: CashFlowColLetter): string => {
          const parts = [netChangeRow, openCashRow]
            .filter((r): r is number => r !== undefined)
            .map((r) => `${col}${r}`);
          return parts.length ? `=${parts.join('+')}` : '=0';
        };
        return {
          ...row,
          col3: buildClosing('D'),
          col4: buildClosing('E'),
        };
      }

      default:
        return row;
    }
  });
}

/**
 * PwC AASB 1060 illustrative Statement of Cash Flows (sample values in $'000).
 * Column headers remain driven by AasbFinancialStatement (Deloitte column headers).
 */
export function buildCashFlowsRows(): StatementRowDef[] {
  return [
    // Operating activities
    {
      id: 'sec-op',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:67, 70(b), 73',
      label: 'Cash flows from operating activities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'op-receipts',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:67(a)',
      label: 'Receipts from customers (inclusive of GST)',
      notes: '',
      col3: 197050,
      col4: 184672,
    },
    {
      id: 'op-payments-suppliers',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:67(c), (d)',
      label: 'Payments to suppliers and employees (inclusive of GST)',
      notes: '',
      col3: 138813,
      col4: 143847,
    },
    {
      id: 'op-payments-subtotal',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: '',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'op-fvtpl-payments',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:67(f)',
      label: 'Payments for financial assets at FVTPL (held for trading purposes)',
      notes: '6(c)',
      col3: 135,
      col4: 1235,
    },
    {
      id: 'op-fvtpl-proceeds',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:67(f)',
      label: 'Proceeds from disposal of financial assets at FVTPL',
      notes: '',
      col3: 600,
      col4: 0,
    },
    {
      id: 'op-insurance-recovery',
      kind: 'item',
      direction: 'inflow',
      aasbRef: '',
      label: 'Insurance recovery relating to fire',
      notes: '1',
      col3: 300,
      col4: 0,
    },
    {
      id: 'op-acq-costs',
      kind: 'item',
      direction: 'outflow',
      aasbRef: '',
      label: 'Transaction costs relating to acquisition of subsidiary',
      notes: '10',
      col3: 750,
      col4: 0,
    },
    {
      id: 'op-other-rev',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:67(b)',
      label: 'Other revenue',
      notes: '',
      col3: 7490,
      col4: 7484,
    },
    {
      id: 'op-interest-paid',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:67(f), (83)',
      label: 'Interest paid',
      notes: '',
      col3: 6368,
      col4: 4507,
    },
    {
      id: 'op-tax-paid',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:67(e), (85)',
      label: 'Income taxes paid',
      notes: '',
      col3: 16411,
      col4: 12061,
    },
    {
      id: 'op-cash-flow',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Net cash inflow from operating activities',
      notes: '',
      col3: '',
      col4: '',
    },

    // Investing activities
    {
      id: 'sec-inv',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:68, 74',
      label: 'Cash flows from investing activities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'inv-acq-sub',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:68(c), (74)',
      label: 'Payment for acquisition of subsidiary, net of cash acquired',
      notes: '10',
      col3: 3940,
      col4: 0,
    },
    {
      id: 'inv-ppe',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:68(a)',
      label: 'Payments for property, plant and equipment',
      notes: '7(a)',
      col3: 24587,
      col4: 14409,
    },
    {
      id: 'inv-prop',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:68(a)',
      label: 'Payments for investment property',
      notes: '7(c)',
      col3: 1900,
      col4: 0,
    },
    {
      id: 'inv-fvtpl',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:68(c)',
      label: 'Payments for financial assets at FVTPL (not held for trading purposes)',
      notes: '6(c)',
      col3: 0,
      col4: 910,
    },
    {
      id: 'inv-other-fin',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:68(c)',
      label: 'Payments for other financial assets',
      notes: '',
      col3: 0,
      col4: 1265,
    },
    {
      id: 'inv-software',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:68(a)',
      label: 'Payment of software development costs',
      notes: '',
      col3: 735,
      col4: 765,
    },
    {
      id: 'inv-loans-paid',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:68(e)',
      label: 'Loans to related parties',
      notes: '',
      col3: 1180,
      col4: 730,
    },
    {
      id: 'inv-sale-sub',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:68(b), (74)',
      label: 'Proceeds from sale of subsidiary',
      notes: '11',
      col3: 3110,
      col4: 0,
    },
    {
      id: 'inv-sale-ppe',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:68(b)',
      label: 'Proceeds from sale of property, plant and equipment',
      notes: '',
      col3: 9585,
      col4: 639,
    },
    {
      id: 'inv-loans-repaid',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:68(f)',
      label: 'Repayment of loans by related parties',
      notes: '',
      col3: 469,
      col4: 626,
    },
    {
      id: 'inv-assoc-dist',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:82, (83)',
      label: 'Distributions received from associates',
      notes: '12(c)',
      col3: 160,
      col4: 220,
    },
    {
      id: 'inv-div-recv',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:82, (83)',
      label: 'Dividends received',
      notes: '',
      col3: 3300,
      col4: 4300,
    },
    {
      id: 'inv-int-recv',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:82, (83)',
      label: 'Interest received',
      notes: '',
      col3: 1399,
      col4: 1019,
    },
    {
      id: 'inv-cash-flow',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Net cash (outflow) from investing activities',
      notes: '',
      col3: '',
      col4: '',
    },

    // Financing activities
    {
      id: 'sec-fin',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:69, 74',
      label: 'Cash flows from financing activities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'fin-share-issue',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:69(a)',
      label: 'Proceeds from issues of shares and other equity securities',
      notes: '8(a)',
      col3: 10413,
      col4: 0,
    },
    {
      id: 'fin-borrowings-in',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:69(c)',
      label: 'Proceeds from borrowings',
      notes: '6(g)',
      col3: 25553,
      col4: 24746,
    },
    {
      id: 'fin-supplier-in',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:69(c)',
      label: 'Proceeds received under a supplier finance arrangement',
      notes: '6(f)',
      col3: 3070,
      col4: 2520,
    },
    {
      id: 'fin-share-costs',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:69(a)',
      label: 'Share issue transaction costs',
      notes: '8(a)',
      col3: 200,
      col4: 0,
    },
    {
      id: 'fin-borrowings-out',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:69(d)',
      label: 'Repayment of borrowings',
      notes: '6(g)',
      col3: 29879,
      col4: 22835,
    },
    {
      id: 'fin-supplier-out',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:69(d)',
      label: 'Repayments to a financial institution under a supplier finance arrangement',
      notes: '6(f)',
      col3: 2980,
      col4: 2550,
    },
    {
      id: 'fin-lease-out',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:69(e)',
      label: 'Principal elements of lease payments',
      notes: '7(b)',
      col3: 1942,
      col4: 1338,
    },
    {
      id: 'fin-dividends-out',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:84',
      label: "Dividends paid to company's shareholders",
      notes: '8(c)',
      col3: 25940,
      col4: 12865,
    },
    {
      id: 'fin-cash-flow',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Net cash inflow (outflow) from financing activities',
      notes: '',
      col3: '',
      col4: '',
    },

    // Cash reconciliation
    {
      id: 'net-cash-change',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Net increase (decrease) in cash and cash equivalents',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'cash-opening',
      kind: 'opening',
      direction: 'neutral',
      aasbRef: '',
      label: 'Cash and cash equivalents at the beginning of the financial year',
      notes: '',
      col3: 35536,
      col4: 28627,
    },
    {
      id: 'cash-closing',
      kind: 'total',
      direction: 'neutral',
      aasbRef: '',
      label: 'Cash and cash equivalents at end of year',
      notes: '6(a)',
      col3: '',
      col4: '',
    },
  ];
}
