import type { StatementRowDef } from '../../statement-types';

/**
 * PwC AASB 1060 illustrative Statement of Financial Position (sample values in $'000).
 * Column headers remain driven by AasbFinancialStatement (e.g. 30/6/2026 & 30/6/2025 restated*).
 */
export function buildFinancialPositionRows(): StatementRowDef[] {
  return [
    // ASSETS
    {
      id: 'sec-assets',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:36, 37',
      label: 'ASSETS',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'sec-curr-assets',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:38',
      label: 'Current assets',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'cash',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(a)',
      label: 'Cash and cash equivalents',
      notes: '6(a)',
      col3: 44925,
      col4: 37786,
    },
    {
      id: 'trade-receivables',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(b)',
      label: 'Trade and other receivables',
      notes: '6(b)',
      col3: 15662,
      col4: 8220,
    },
    {
      id: 'contract-assets',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:44(b), 159',
      label: 'Contract assets',
      notes: '3(b)',
      col3: 1831,
      col4: 3081,
    },
    {
      id: 'inventories',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(d)',
      label: 'Inventories',
      notes: '7(f)',
      col3: 22153,
      col4: 19672,
    },
    {
      id: 'other-fin-assets-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(c)',
      label: 'Other financial assets',
      notes: '6(c)',
      col3: 12400,
      col4: 11757,
    },
    {
      id: 'deriv-fin-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(c)',
      label: 'Derivative financial instruments',
      notes: '6(d)',
      col3: 145,
      col4: 97,
    },
    {
      id: 'prepayments',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:44',
      label: 'Prepayments',
      notes: '',
      col3: 491,
      col4: 428,
    },
    {
      id: 'curr-assets-ex-hfs',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Subtotal — current assets before held for sale',
      notes: '',
      col3: '=SUM(D4:D10)',
      col4: '=SUM(E4:E10)',
    },
    {
      id: 'assets-hfs',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(r)',
      label: 'Assets classified as held for sale',
      notes: '7(g), 11',
      col3: 250,
      col4: 4955,
    },
    {
      id: 'total-curr-assets',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total current assets',
      notes: '',
      col3: '=D11+D12',
      col4: '=E11+E12',
    },

    {
      id: 'sec-non-curr-assets',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:39',
      label: 'Non-current assets',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'assoc-equity',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(i)',
      label: 'Investments accounted for using the equity method',
      notes: '12(c)',
      col3: 3340,
      col4: 3160,
    },
    {
      id: 'deriv-fin-non-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(c)',
      label: 'Derivative financial instruments',
      notes: '6(d)',
      col3: 308,
      col4: 712,
    },
    {
      id: 'other-fin-assets-non-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(c), 113(b)',
      label: 'Other financial assets',
      notes: '6(c)',
      col3: 5886,
      col4: 3609,
    },
    {
      id: 'ppe',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(e)',
      label: 'Property, plant and equipment',
      notes: '7(a)',
      col3: 111207,
      col4: 91640,
    },
    {
      id: 'rou-assets',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(l)',
      label: 'Right-of-use assets',
      notes: '7(b)',
      col3: 9756,
      col4: 9508,
    },
    {
      id: 'inv-properties',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(f)',
      label: 'Investment properties',
      notes: '7(c)',
      col3: 13300,
      col4: 10050,
    },
    {
      id: 'intangibles',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(g)',
      label: 'Intangible assets',
      notes: '7(d)',
      col3: 24550,
      col4: 20945,
    },
    {
      id: 'total-non-curr-assets',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total non-current assets',
      notes: '',
      col3: '=SUM(D15:D21)',
      col4: '=SUM(E15:E21)',
    },
    {
      id: 'total-assets',
      kind: 'total',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total assets',
      notes: '',
      col3: '=D13+D22',
      col4: '=E13+E22',
    },

    // LIABILITIES
    {
      id: 'sec-liabilities',
      kind: 'section',
      direction: 'neutral',
      aasbRef: '',
      label: 'LIABILITIES',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'sec-curr-liab',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:40',
      label: 'Current liabilities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'trade-payables',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(k)',
      label: 'Trade and other payables',
      notes: '6(e)',
      col3: 15090,
      col4: 11243,
    },
    {
      id: 'supplier-finance',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(l), 113(d)',
      label: 'Liabilities under supplier finance arrangement',
      notes: '6(f)',
      col3: 670,
      col4: 480,
    },
    {
      id: 'contract-liab',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:44(d), 159',
      label: 'Contract liabilities',
      notes: '3(b)',
      col3: 1982,
      col4: 1525,
    },
    {
      id: 'borrowings-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(l), 113(d)',
      label: 'Borrowings',
      notes: '6(g)',
      col3: 8400,
      col4: 7995,
    },
    {
      id: 'lease-liab-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(l)',
      label: 'Lease liabilities',
      notes: '7(b)',
      col3: 3008,
      col4: 2777,
    },
    {
      id: 'deriv-liab-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(l), 113(c)',
      label: 'Derivative financial instruments',
      notes: '6(d)',
      col3: 766,
      col4: 777,
    },
    {
      id: 'curr-tax-liab',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(m)',
      label: 'Current tax liabilities',
      notes: '',
      col3: 1212,
      col4: 1108,
    },
    {
      id: 'emp-benefits-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:44(e)',
      label: 'Employee benefit obligations',
      notes: '7(h)',
      col3: 690,
      col4: 470,
    },
    {
      id: 'provisions-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(o), 44(e)',
      label: 'Provisions',
      notes: '7(i)',
      col3: 2697,
      col4: 1240,
    },
    {
      id: 'curr-liab-ex-hfs',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total current liabilities excluding liabilities relating to assets held for sale',
      notes: '',
      col3: '=SUM(D26:D34)',
      col4: '=SUM(E26:E34)',
    },
    {
      id: 'liab-hfs',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(s)',
      label: 'Liabilities relating to assets classified as held for sale',
      notes: '7(g), 11',
      col3: 0,
      col4: 500,
    },
    {
      id: 'total-curr-liab',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total current liabilities',
      notes: '',
      col3: '=D35+D36',
      col4: '=E35+E36',
    },

    {
      id: 'sec-non-curr-liab',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:41',
      label: 'Non-current liabilities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'borrowings-non-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(l), 113(d)',
      label: 'Borrowings',
      notes: '6(g)',
      col3: 72300,
      col4: 76600,
    },
    {
      id: 'lease-liab-non-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(l)',
      label: 'Lease liabilities',
      notes: '7(b)',
      col3: 8493,
      col4: 8514,
    },
    {
      id: 'deferred-tax-liab',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(n)',
      label: 'Deferred tax liabilities',
      notes: '7(e)',
      col3: 1300,
      col4: 786,
    },
    {
      id: 'emp-benefits-non-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:44(e)',
      label: 'Employee benefit obligations',
      notes: '7(h)',
      col3: 2358,
      col4: 2270,
    },
    {
      id: 'provisions-non-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(o), 44(e)',
      label: 'Provisions',
      notes: '7(i)',
      col3: 1573,
      col4: 1382,
    },
    {
      id: 'total-non-curr-liab',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total non-current liabilities',
      notes: '',
      col3: '=SUM(D40:D44)',
      col4: '=SUM(E40:E44)',
    },
    {
      id: 'total-liab',
      kind: 'total',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total liabilities',
      notes: '',
      col3: '=D37+D45',
      col4: '=E37+E45',
    },

    // NET ASSETS
    {
      id: 'net-assets',
      kind: 'balance',
      direction: 'neutral',
      aasbRef: '',
      label: 'Net assets',
      notes: '',
      col3: '=D23-D46',
      col4: '=E23-E46',
    },

    // EQUITY
    {
      id: 'sec-equity',
      kind: 'section',
      direction: 'neutral',
      aasbRef: '',
      label: 'EQUITY',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'share-capital',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(q)',
      label: 'Share capital',
      notes: '8(a)',
      col3: 87705,
      col4: 62619,
    },
    {
      id: 'hedging-reserve',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060:44(f)',
      label: 'Hedging reserve',
      notes: '8(b)',
      col3: -224,
      col4: 21,
    },
    {
      id: 'retained-earnings',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Retained earnings',
      notes: '',
      col3: 58184,
      col4: 45313,
    },
    {
      id: 'total-equity',
      kind: 'total',
      direction: 'neutral',
      aasbRef: 'AASB 1060:35(q)',
      label: 'Total equity',
      notes: '',
      col3: '=SUM(D50:D52)',
      col4: '=SUM(E50:E52)',
    },
  ];
}

export function applyFinancialPositionFormulas(
  rows: StatementRowDef[]
): StatementRowDef[] {
  const rowIndexById = new Map<string, number>();
  rows.forEach((row, idx) => rowIndexById.set(row.id, idx + 1)); // 1-based for HyperFormula

  const r = (id: string) => rowIndexById.get(id);

  const rangeFormula = (startId: string | undefined, endId: string | undefined, col: 'D' | 'E') => {
    const start = startId ? r(startId) : undefined;
    const end = endId ? r(endId) : undefined;
    return start && end ? `=SUM(${col}${start}:${col}${end})` : '=0';
  };

  const sumIds = (ids: string[], col: 'D' | 'E') => {
    const refs = ids
      .map((id) => r(id))
      .filter((rowNum): rowNum is number => rowNum !== undefined)
      .map((rowNum) => `${col}${rowNum}`);
    return refs.length ? `=${refs.join('+')}` : '=0';
  };

  return rows.map((row) => {
    switch (row.id) {
      case 'curr-assets-ex-hfs':
        return {
          ...row,
          col3: rangeFormula('cash', 'prepayments', 'D'),
          col4: rangeFormula('cash', 'prepayments', 'E'),
        };
      case 'total-curr-assets':
        return {
          ...row,
          col3: sumIds(['curr-assets-ex-hfs', 'assets-hfs'], 'D'),
          col4: sumIds(['curr-assets-ex-hfs', 'assets-hfs'], 'E'),
        };
      case 'total-non-curr-assets':
        return {
          ...row,
          col3: rangeFormula('assoc-equity', 'intangibles', 'D'),
          col4: rangeFormula('assoc-equity', 'intangibles', 'E'),
        };
      case 'total-assets':
        return {
          ...row,
          col3: sumIds(['total-curr-assets', 'total-non-curr-assets'], 'D'),
          col4: sumIds(['total-curr-assets', 'total-non-curr-assets'], 'E'),
        };
      case 'curr-liab-ex-hfs':
        return {
          ...row,
          col3: rangeFormula('trade-payables', 'provisions-curr', 'D'),
          col4: rangeFormula('trade-payables', 'provisions-curr', 'E'),
        };
      case 'total-curr-liab':
        return {
          ...row,
          col3: sumIds(['curr-liab-ex-hfs', 'liab-hfs'], 'D'),
          col4: sumIds(['curr-liab-ex-hfs', 'liab-hfs'], 'E'),
        };
      case 'total-non-curr-liab':
        return {
          ...row,
          col3: rangeFormula('borrowings-non-curr', 'provisions-non-curr', 'D'),
          col4: rangeFormula('borrowings-non-curr', 'provisions-non-curr', 'E'),
        };
      case 'total-liab':
        return {
          ...row,
          col3: sumIds(['total-curr-liab', 'total-non-curr-liab'], 'D'),
          col4: sumIds(['total-curr-liab', 'total-non-curr-liab'], 'E'),
        };
      case 'net-assets': {
        const assetsD = r('total-assets');
        const liabD = r('total-liab');
        const assetsE = r('total-assets');
        const liabE = r('total-liab');
        return {
          ...row,
          col3: assetsD && liabD ? `=D${assetsD}-D${liabD}` : '=0',
          col4: assetsE && liabE ? `=E${assetsE}-E${liabE}` : '=0',
        };
      }
      case 'total-equity':
        return {
          ...row,
          col3: rangeFormula('share-capital', 'retained-earnings', 'D'),
          col4: rangeFormula('share-capital', 'retained-earnings', 'E'),
        };
      default:
        return row;
    }
  });
}
