import type { StatementRowDef } from '../../statement-types';

/**
 * KPMG AASB 1060 illustrative Statement of Financial Position (sample values in $'000).
 * Column headers remain driven by AasbFinancialStatement (matching the Deloitte template).
 */
export function buildFinancialPositionRows(): StatementRowDef[] {
  return [
    // ASSETS
    {
      id: 'sec-assets',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060.20-21, 28-29,\n31(c)-(d), 36, 42, 92',
      label: 'Assets',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'cash',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(a)',
      label: 'Cash and cash equivalents',
      notes: '13',
      col3: 1504,
      col4: 1849,
    },
    {
      id: 'trade-receivables',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(b), 44(b)',
      label: 'Trade and other receivables',
      notes: '12',
      col3: 34119,
      col4: 24307,
    },
    {
      id: 'other-fin-assets-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(c)',
      label: 'Other financial assets',
      notes: '18',
      col3: 662,
      col4: 1032,
    },
    {
      id: 'inventories',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(d)',
      label: 'Inventories',
      notes: '11',
      col3: 12148,
      col4: 12119,
    },
    {
      id: 'curr-tax-assets',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(m)',
      label: 'Current tax assets',
      notes: '',
      col3: 34,
      col4: 60,
    },
    {
      id: 'assets-hfs',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(r),\nAASB 5.38, 40',
      label: 'Assets held for sale',
      notes: '14',
      col3: 14400,
      col4: 0,
    },
    {
      id: 'total-curr-assets',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 1060.37',
      label: 'Current assets',
      notes: '',
      col3: '',
      col4: '',
    },

    {
      id: 'other-fin-assets-non-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(c)',
      label: 'Other financial assets',
      notes: '18',
      col3: 2672,
      col4: 2497,
    },
    {
      id: 'ppe',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(e)',
      label: 'Property, plant and equipment',
      notes: '15',
      col3: 29090,
      col4: 33230,
    },
    {
      id: 'intangibles',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(g)',
      label: 'Intangible assets',
      notes: '16',
      col3: 6226,
      col4: 4661,
    },
    {
      id: 'assoc-equity',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(i), 125(b)',
      label: 'Investments in associates',
      notes: '17',
      col3: 272,
      col4: 900,
    },
    {
      id: 'deferred-tax-assets',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(n)',
      label: 'Deferred tax assets',
      notes: '10',
      col3: 1987,
      col4: 1954,
    },
    {
      id: 'total-non-curr-assets',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 1060.37',
      label: 'Non-current assets',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'total-assets',
      kind: 'total',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total assets',
      notes: '',
      col3: '',
      col4: '',
    },

    // LIABILITIES
    {
      id: 'sec-liabilities',
      kind: 'section',
      direction: 'neutral',
      aasbRef: '',
      label: 'Liabilities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'bank-overdraft',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Bank overdraft',
      notes: '13',
      col3: 334,
      col4: 282,
    },
    {
      id: 'trade-payables-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(k)',
      label: 'Trade and other payables',
      notes: '21',
      col3: 23976,
      col4: 21708,
    },
    {
      id: 'borrowings-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(l)',
      label: 'Loans and borrowings',
      notes: '20',
      col3: 3233,
      col4: 5546,
    },
    {
      id: 'curr-tax-liab',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(m)',
      label: 'Current tax liabilities',
      notes: '',
      col3: 4751,
      col4: 1693,
    },
    {
      id: 'provisions-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(o)',
      label: 'Provisions',
      notes: '23',
      col3: 680,
      col4: 1548,
    },
    {
      id: 'liab-hfs',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(s),\nAASB 5.38, 40',
      label: 'Liabilities directly associated with the assets held for sale',
      notes: '14',
      col3: 4410,
      col4: 0,
    },
    {
      id: 'total-curr-liab',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 1060.37',
      label: 'Current liabilities',
      notes: '',
      col3: '',
      col4: '',
    },

    {
      id: 'trade-payables-non-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(k)',
      label: 'Trade and other payables',
      notes: '21',
      col3: 440,
      col4: 0,
    },
    {
      id: 'borrowings-non-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(l)',
      label: 'Loans and borrowings',
      notes: '20',
      col3: 16672,
      col4: 9831,
    },
    {
      id: 'deferred-tax-liab',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(n)',
      label: 'Deferred tax liabilities',
      notes: '10',
      col3: 251,
      col4: 337,
    },
    {
      id: 'provisions-non-curr',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(o)',
      label: 'Provisions',
      notes: '23',
      col3: 1197,
      col4: 173,
    },
    {
      id: 'deferred-income',
      kind: 'item',
      direction: 'neutral',
      aasbRef: '',
      label: 'Deferred income',
      notes: '22',
      col3: 1424,
      col4: 1462,
    },
    {
      id: 'total-non-curr-liab',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 1060.37',
      label: 'Non-current liabilities',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'total-liab',
      kind: 'total',
      direction: 'neutral',
      aasbRef: '',
      label: 'Total liabilities',
      notes: '',
      col3: '',
      col4: '',
    },

    // NET ASSETS
    {
      id: 'net-assets',
      kind: 'balance',
      direction: 'neutral',
      aasbRef: '',
      label: 'Net assets',
      notes: '',
      col3: '',
      col4: '',
    },

    // EQUITY
    {
      id: 'sec-equity',
      kind: 'section',
      direction: 'neutral',
      aasbRef: '',
      label: 'Equity',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'share-capital',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.44(f)',
      label: 'Share capital',
      notes: '19',
      col3: 19600,
      col4: 18050,
    },
    {
      id: 'reserves',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.44(f)',
      label: 'Reserves',
      notes: '',
      col3: 22424,
      col4: 12974,
    },
    {
      id: 'retained-earnings',
      kind: 'item',
      direction: 'neutral',
      aasbRef: 'AASB 1060.44(f)',
      label: 'Retained earnings',
      notes: '',
      col3: 3722,
      col4: 9005,
    },
    {
      id: 'total-equity',
      kind: 'total',
      direction: 'neutral',
      aasbRef: 'AASB 1060.35(q)',
      label: 'Equity attributable to owners of the Company',
      notes: '19',
      col3: '',
      col4: '',
    },
  ];
}

export function applyFinancialPositionFormulas(
  rows: StatementRowDef[]
): StatementRowDef[] {
  const rowIndexById = new Map<string, number>();
  rows.forEach((row, idx) => rowIndexById.set(row.id, idx + 1)); // 1-based for HyperFormula

  const r = (id: string) => rowIndexById.get(id);

  const rangeFormula = (
    startId: string | undefined,
    endId: string | undefined,
    col: 'D' | 'E'
  ) => {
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
      case 'total-curr-assets':
        return {
          ...row,
          col3: rangeFormula('cash', 'assets-hfs', 'D'),
          col4: rangeFormula('cash', 'assets-hfs', 'E'),
        };
      case 'total-non-curr-assets':
        return {
          ...row,
          col3: rangeFormula('other-fin-assets-non-curr', 'deferred-tax-assets', 'D'),
          col4: rangeFormula('other-fin-assets-non-curr', 'deferred-tax-assets', 'E'),
        };
      case 'total-assets':
        return {
          ...row,
          col3: sumIds(['total-curr-assets', 'total-non-curr-assets'], 'D'),
          col4: sumIds(['total-curr-assets', 'total-non-curr-assets'], 'E'),
        };
      case 'total-curr-liab':
        return {
          ...row,
          col3: rangeFormula('bank-overdraft', 'liab-hfs', 'D'),
          col4: rangeFormula('bank-overdraft', 'liab-hfs', 'E'),
        };
      case 'total-non-curr-liab':
        return {
          ...row,
          col3: rangeFormula('trade-payables-non-curr', 'deferred-income', 'D'),
          col4: rangeFormula('trade-payables-non-curr', 'deferred-income', 'E'),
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
