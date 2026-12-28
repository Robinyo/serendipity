import {
  getRowColumnDirection,
  signedCellRef,
  type AmountColumnKey,
  type StatementRowDef,
} from '../../statement-types';

type CashFlowColLetter = 'D' | 'E';

const COL_KEY_BY_LETTER: Record<CashFlowColLetter, AmountColumnKey> = {
  D: 'col3',
  E: 'col4',
};

function getRowIndexById(rows: readonly StatementRowDef[], id: string): number {
  return rows.findIndex((r) => r.id === id);
}

function getRowNumberById(
  rows: readonly StatementRowDef[],
  id: string
): number | undefined {
  const idx = getRowIndexById(rows, id);
  return idx >= 0 ? idx + 1 : undefined;
}

function buildSectionSumFormula(
  rows: readonly StatementRowDef[],
  startSectionId: string,
  endSubtotalId: string,
  colLetter: CashFlowColLetter
): string {
  const startIdx = getRowIndexById(rows, startSectionId);
  const endIdx = getRowIndexById(rows, endSubtotalId);

  if (startIdx < 0 || endIdx <= startIdx + 1) return '=0';

  const colKey = COL_KEY_BY_LETTER[colLetter];
  const refs: string[] = [];

  for (let i = startIdx + 1; i < endIdx; i++) {
    const row = rows[i];
    if (row.kind !== 'item') continue;
    const ref = signedCellRef(row, i, colKey);
    refs.push(ref.startsWith('-') ? ref : `+${ref}`);
  }

  if (!refs.length) return '=0';
  const expr = refs.join('');
  return `=${expr.startsWith('+') ? expr.slice(1) : expr}`;
}

export function applyCashFlowsFormulas(
  rows: StatementRowDef[]
): StatementRowDef[] {
  const receiptsIdx = getRowIndexById(rows, 'op-receipts');
  const paymentsIdx = getRowIndexById(rows, 'op-payments-suppliers');
  const opCashRow = getRowNumberById(rows, 'op-cash-flow');
  const invCashRow = getRowNumberById(rows, 'inv-cash-flow');
  const finCashRow = getRowNumberById(rows, 'fin-cash-flow');
  const netChangeRow = getRowNumberById(rows, 'net-cash-change');
  const openCashRow = getRowNumberById(rows, 'cash-opening');
  const fxCashRow = getRowNumberById(rows, 'cash-fx');

  const buildOperatingSubtotal = (col: CashFlowColLetter): string => {
    const colKey = COL_KEY_BY_LETTER[col];
    const parts: string[] = [];

    if (receiptsIdx >= 0) {
      const ref = signedCellRef(rows[receiptsIdx], receiptsIdx, colKey);
      parts.push(ref.startsWith('-') ? ref : `+${ref}`);
    }
    if (paymentsIdx >= 0) {
      const ref = signedCellRef(rows[paymentsIdx], paymentsIdx, colKey);
      parts.push(ref.startsWith('-') ? ref : `+${ref}`);
    }

    if (!parts.length) return '=0';
    const expr = parts.join('');
    return `=${expr.startsWith('+') ? expr.slice(1) : expr}`;
  };

  const buildOperatingNet = (col: CashFlowColLetter): string => {
    const generatedRow = getRowNumberById(rows, 'op-cash-generated');
    const interestIdx = getRowIndexById(rows, 'op-interest-paid');
    const taxIdx = getRowIndexById(rows, 'op-tax-paid');
    const colKey = COL_KEY_BY_LETTER[col];
    const parts: string[] = [];

    if (generatedRow !== undefined) {
      parts.push(`${col}${generatedRow}`);
    }
    for (const idx of [interestIdx, taxIdx]) {
      if (idx >= 0) {
        const ref = signedCellRef(rows[idx], idx, colKey);
        parts.push(ref.startsWith('-') ? ref : `+${ref}`);
      }
    }
    return parts.length ? `=${parts.join('+')}` : '=0';
  };

  return rows.map((row) => {
    switch (row.id) {
      case 'op-cash-generated':
        return {
          ...row,
          col3: buildOperatingSubtotal('D'),
          col4: buildOperatingSubtotal('E'),
        };

      case 'op-cash-flow':
        return {
          ...row,
          col3: buildOperatingNet('D'),
          col4: buildOperatingNet('E'),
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
          const parts = [opCashRow, invCashRow, finCashRow]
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
          const colKey = COL_KEY_BY_LETTER[col];
          const parts: string[] = [];
          if (netChangeRow !== undefined) parts.push(`${col}${netChangeRow}`);
          if (openCashRow !== undefined) parts.push(`${col}${openCashRow}`);
          if (fxCashRow !== undefined) {
            const fxIdx = getRowIndexById(rows, 'cash-fx');
            const dir = getRowColumnDirection(rows[fxIdx], colKey);
            const ref = `${col}${fxCashRow}`;
            parts.push(dir === 'outflow' ? `-${ref}` : `+${ref}`);
          }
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
 * KPMG AASB 1060 illustrative Statement of Cash Flows (sample values in $'000).
 * Column headers remain driven by AasbFinancialStatement (matching the Deloitte template).
 */
export function buildCashFlowsRows(): StatementRowDef[] {
  return [
    // Operating activities
    {
      id: 'sec-op',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060.70(a)',
      label: 'Cash flows from operating activities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'op-receipts',
      kind: 'item',
      direction: 'inflow',
      aasbRef: '',
      label: 'Cash receipts from customers',
      notes: '',
      col3: 94352,
      col4: 97996,
    },
    {
      id: 'op-payments-suppliers',
      kind: 'item',
      direction: 'outflow',
      aasbRef: '',
      label: 'Cash paid to suppliers and employees',
      notes: '',
      col3: 90377,
      col4: 94149,
    },
    {
      id: 'op-cash-generated',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Cash generated from operating activities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'op-interest-paid',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060.82-83',
      label: 'Interest paid',
      notes: '',
      col3: 1609,
      col4: 1289,
    },
    {
      id: 'op-tax-paid',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060.85',
      label: 'Income taxes paid',
      notes: '',
      col3: 400,
      col4: 1913,
    },
    {
      id: 'op-cash-flow',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 1060.71',
      label: 'Net cash from operating activities',
      notes: '',
      col3: '',
      col4: '',
    },

    // Investing activities
    {
      id: 'sec-inv',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060.74, 86',
      label: 'Cash flows from investing activities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'inv-ppe',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060.68(a)',
      label: 'Acquisition of property, plant and equipment',
      notes: '15(A)',
      col3: 15657,
      col4: 3690,
    },
    {
      id: 'inv-dev',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060.68(a)',
      label: 'Development expenditure',
      notes: '16(A)',
      col3: 1235,
      col4: 503,
    },
    {
      id: 'inv-sale-ppe',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060.68(b)',
      label: 'Proceeds from sale of property, plant and equipment',
      notes: '',
      col3: 3085,
      col4: 397,
    },
    {
      id: 'inv-disposal-disc',
      kind: 'item',
      direction: 'inflow',
      aasbRef: '',
      label: 'Disposal of discontinued operation, net of cash disposed of',
      notes: '',
      col3: 10890,
      col4: 0,
    },
    {
      id: 'inv-acq-other',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060.68(c), (g)',
      label: 'Acquisition of other investments',
      notes: '',
      col3: 602,
      col4: 363,
    },
    {
      id: 'inv-sale-other',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060.68(d), (h)',
      label: 'Proceeds from sale of investments',
      notes: '',
      col3: 1589,
      col4: 534,
    },
    {
      id: 'inv-acq-sub',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060.74',
      label: 'Acquisition of subsidiary, net of cash acquired',
      notes: '26',
      col3: 2560,
      col4: 0,
    },
    {
      id: 'inv-int-recv',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060.82-83',
      label: 'Interest received',
      notes: '',
      col3: 6,
      col4: 19,
    },
    {
      id: 'inv-div-recv',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060.82-83',
      label: 'Dividends received',
      notes: '',
      col3: 26,
      col4: 32,
    },
    {
      id: 'inv-gov-grant',
      kind: 'item',
      direction: 'inflow',
      aasbRef: '',
      label: 'Receipt of government grant',
      notes: '',
      col3: 130,
      col4: 1462,
    },
    {
      id: 'inv-cash-flow',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Net cash used in investing activities',
      notes: '',
      col3: '',
      col4: '',
    },

    // Financing activities
    {
      id: 'sec-fin',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060.74, 86',
      label: 'Cash flows from financing activities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'fin-share-issue',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060.69(a)',
      label: 'Proceeds from issue of share capital',
      notes: '19(A)',
      col3: 1550,
      col4: 0,
    },
    {
      id: 'fin-conv-notes',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060.69(c)',
      label: 'Proceeds from issue of convertible notes',
      notes: '20(C)',
      col3: 5000,
      col4: 0,
    },
    {
      id: 'fin-pref-shares',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060.69(c)',
      label: 'Proceeds from issue of redeemable preference shares',
      notes: '20(D)',
      col3: 2000,
      col4: 0,
    },
    {
      id: 'fin-borrowings-in',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060.69(c)',
      label: 'Proceeds from loans and borrowings',
      notes: '',
      col3: 591,
      col4: 4439,
    },
    {
      id: 'fin-borrowings-costs',
      kind: 'item',
      direction: 'outflow',
      aasbRef: '',
      label: 'Transaction costs related to loans and borrowings',
      notes: '20(C)-(D)',
      col3: 311,
      col4: 0,
    },
    {
      id: 'fin-borrowings-out',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060.69(d)',
      label: 'Repayment of borrowings',
      notes: '',
      col3: 5055,
      col4: 2445,
    },
    {
      id: 'fin-lease-out',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060.69(e)',
      label: 'Payment of lease liabilities',
      notes: '',
      col3: 554,
      col4: 590,
    },
    {
      id: 'fin-dividends-out',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060.82, 84',
      label: 'Dividends paid',
      notes: '',
      col3: 1243,
      col4: 571,
    },
    {
      id: 'fin-cash-flow',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Net cash from financing activities',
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
      label: 'Net decrease in cash and cash equivalents',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'cash-opening',
      kind: 'opening',
      direction: 'neutral',
      aasbRef: 'AASB 1060.88',
      label: 'Cash and cash equivalents at 1 July',
      notes: '',
      col3: 1567,
      col4: 2226,
    },
    {
      id: 'cash-fx',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060.81',
      label: 'Effect of movements in exchange rates on cash held',
      notes: '',
      col3: 13,
      col4: 25,
    },
    {
      id: 'cash-closing',
      kind: 'total',
      direction: 'neutral',
      aasbRef: 'AASB 1060.88',
      label: 'Cash and cash equivalents at 30 June',
      notes: '13',
      col3: '',
      col4: '',
    },
  ];
}
