import type { StatementRowDef } from '../../statement-types';

type BalanceColLetter = 'D' | 'E';

function getRowNumberById(
  rows: readonly StatementRowDef[],
  id: string
): number | undefined {
  const idx = rows.findIndex((r) => r.id === id);
  return idx >= 0 ? idx + 1 : undefined;
}

function buildSectionRangeSumFormula(
  rows: readonly StatementRowDef[],
  startSectionId: string,
  endSubtotalId: string,
  colLetter: BalanceColLetter,
  extraIds: readonly string[] = []
): string {
  const startIdx = rows.findIndex((r) => r.id === startSectionId);
  const endIdx = rows.findIndex((r) => r.id === endSubtotalId);

  if (startIdx < 0 || endIdx <= startIdx + 1) return '=0';

  const itemRowNums = rows
    .slice(startIdx + 1, endIdx)
    .map((row, offset) => ({ row, rowNum: startIdx + 1 + offset + 1 }))
    .filter(({ row }) => row.kind === 'item')
    .map(({ rowNum }) => rowNum);

  const terms: string[] = [];

  if (itemRowNums.length > 0) {
    const first = itemRowNums[0];
    const last = itemRowNums[itemRowNums.length - 1];
    terms.push(
      first === last ? `${colLetter}${first}` : `SUM(${colLetter}${first}:${colLetter}${last})`
    );
  }

  for (const id of extraIds) {
    const rowNum = getRowNumberById(rows, id);
    if (rowNum !== undefined) {
      terms.push(`${colLetter}${rowNum}`);
    }
  }

  return terms.length ? `=${terms.join('+')}` : '=0';
}

function buildAddFormula(
  rows: readonly StatementRowDef[],
  ids: readonly string[],
  colLetter: BalanceColLetter
): string {
  const refs = ids
    .map((id) => getRowNumberById(rows, id))
    .filter((rowNum): rowNum is number => rowNum !== undefined)
    .map((rowNum) => `${colLetter}${rowNum}`);

  return refs.length ? `=${refs.join('+')}` : '=0';
}

export function applyFinancialPositionFormulas(
  rows: StatementRowDef[]
): StatementRowDef[] {
  const cols: readonly BalanceColLetter[] = ['D', 'E'];

  return rows.map((row) => {
    switch (row.id) {
      case 'tot-cur-assets':
        return {
          ...row,
          col3: buildSectionRangeSumFormula(rows, 'sec-cur-assets', 'tot-cur-assets', 'D'),
          col4: buildSectionRangeSumFormula(rows, 'sec-cur-assets', 'tot-cur-assets', 'E'),
        };

      case 'tot-noncur-assets':
        return {
          ...row,
          col3: buildSectionRangeSumFormula(rows, 'sec-noncur-assets', 'tot-noncur-assets', 'D'),
          col4: buildSectionRangeSumFormula(rows, 'sec-noncur-assets', 'tot-noncur-assets', 'E'),
        };

      case 'tot-assets':
        return {
          ...row,
          col3: buildAddFormula(rows, ['tot-cur-assets', 'tot-noncur-assets'], 'D'),
          col4: buildAddFormula(rows, ['tot-cur-assets', 'tot-noncur-assets'], 'E'),
        };

      case 'tot-cur-liab':
        return {
          ...row,
          col3: buildSectionRangeSumFormula(rows, 'sec-cur-liab', 'tot-cur-liab', 'D'),
          col4: buildSectionRangeSumFormula(rows, 'sec-cur-liab', 'tot-cur-liab', 'E'),
        };

      case 'tot-noncur-liab':
        return {
          ...row,
          col3: buildSectionRangeSumFormula(rows, 'sec-noncur-liab', 'tot-noncur-liab', 'D'),
          col4: buildSectionRangeSumFormula(rows, 'sec-noncur-liab', 'tot-noncur-liab', 'E'),
        };

      case 'tot-liab':
        return {
          ...row,
          col3: buildAddFormula(rows, ['tot-cur-liab', 'tot-noncur-liab'], 'D'),
          col4: buildAddFormula(rows, ['tot-cur-liab', 'tot-noncur-liab'], 'E'),
        };

      case 'net-assets': {
        const assetsRow = getRowNumberById(rows, 'tot-assets');
        const liabRow = getRowNumberById(rows, 'tot-liab');
        const formulaFor = (col: BalanceColLetter) =>
          assetsRow !== undefined && liabRow !== undefined
            ? `=${col}${assetsRow}-${col}${liabRow}`
            : '=0';
        return {
          ...row,
          col3: formulaFor('D'),
          col4: formulaFor('E'),
        };
      }

      case 'eq-parent':
        return {
          ...row,
          col3: buildSectionRangeSumFormula(rows, 'sec-equity', 'eq-parent', 'D'),
          col4: buildSectionRangeSumFormula(rows, 'sec-equity', 'eq-parent', 'E'),
        };

      case 'tot-equity': {
        const byCol = cols.reduce(
          (acc, col) => {
            acc[col] = buildAddFormula(rows, ['eq-parent', 'eq-nci'], col);
            return acc;
          },
          { D: '=0', E: '=0' } as Record<BalanceColLetter, string>
        );
        return {
          ...row,
          col3: byCol.D,
          col4: byCol.E,
        };
      }

      default:
        return row;
    }
  });
}

export function buildFinancialPositionRows(): StatementRowDef[] {
  const rows: StatementRowDef[] = [
    { id: 'sec-assets', kind: 'section', direction: 'neutral', aasbRef: '', label: 'Assets', notes: '', col3: '', col4: '' },
    { id: 'sec-cur-assets', kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060:37', label: 'Current assets', notes: '', col3: '', col4: '' },

    { id: 'ca-cash', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(a)', label: 'Cash and bank balances', notes: '28', col3: 0, col4: 0 },
    { id: 'ca-recv', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(b)', label: 'Trade and other receivables', notes: '9', col3: 0, col4: 0 },
    { id: 'ca-lease', kind: 'item', direction: 'inflow', aasbRef: '', label: 'Finance lease receivables', notes: '10', col3: 0, col4: 0 },
    { id: 'ca-fin', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(c)', label: 'Other financial assets', notes: '11', col3: 0, col4: 0 },
    { id: 'ca-inv', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(d)', label: 'Inventories', notes: '12', col3: 0, col4: 0 },
    { id: 'ca-tax', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(m)', label: 'Current tax assets', notes: '', col3: 0, col4: 0 },
    { id: 'ca-other', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:36', label: 'Other assets', notes: '21', col3: 0, col4: 0 },
    { id: 'ca-hfs', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(r)\nAASB 5:38', label: 'Assets classified as held for sale', notes: '8', col3: 0, col4: 0 },

    { id: 'tot-cur-assets', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Total current assets', notes: '', col3: '', col4: '' },

    { id: 'sec-noncur-assets', kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060:37', label: 'Non-current assets', notes: '', col3: '', col4: '' },
    { id: 'nca-lease', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(c), 36', label: 'Finance lease receivables', notes: '10', col3: 0, col4: 0 },
    { id: 'nca-fin', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(c)', label: 'Other financial assets', notes: '11', col3: 0, col4: 0 },
    { id: 'nca-assoc', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(i)', label: 'Investments in associates', notes: '13', col3: 0, col4: 0 },
    { id: 'nca-jv', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(j)', label: 'Investments in joint ventures', notes: '14', col3: 0, col4: 0 },
    { id: 'nca-ppe', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(e)', label: 'Property, plant and equipment', notes: '15', col3: 0, col4: 0 },
    { id: 'nca-invprop', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(f)', label: 'Investment property', notes: '16', col3: 0, col4: 0 },
    { id: 'nca-rou', kind: 'item', direction: 'inflow', aasbRef: 'AASB 16:47', label: 'Right-of-use assets', notes: '17', col3: 0, col4: 0 },
    { id: 'nca-bio', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(h)', label: 'Biological assets', notes: '18', col3: 0, col4: 0 },
    { id: 'nca-gw', kind: 'item', direction: 'inflow', aasbRef: '', label: 'Goodwill', notes: '19', col3: 0, col4: 0 },
    { id: 'nca-intang', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(g)', label: 'Other intangible assets', notes: '20', col3: 0, col4: 0 },
    { id: 'nca-other', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:36', label: 'Other assets', notes: '21', col3: 0, col4: 0 },

    { id: 'tot-noncur-assets', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Total non-current assets', notes: '', col3: '', col4: '' },
    { id: 'tot-assets', kind: 'total', direction: 'neutral', aasbRef: '', label: 'Total assets', notes: '', col3: '', col4: '' },

    { id: 'sec-liab', kind: 'section', direction: 'neutral', aasbRef: '', label: 'Liabilities', notes: '', col3: '', col4: '' },
    { id: 'sec-cur-liab', kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060:37', label: 'Current liabilities', notes: '', col3: '', col4: '' },

    { id: 'cl-pay', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(k)', label: 'Trade and other payables', notes: '22', col3: 0, col4: 0 },
    { id: 'cl-lease', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Lease liabilities', notes: '23', col3: 0, col4: 0 },
    { id: 'cl-borr', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Other borrowings', notes: '24', col3: 0, col4: 0 },
    { id: 'cl-fin', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(l)', label: 'Other financial liabilities', notes: '25', col3: 0, col4: 0 },
    { id: 'cl-prov', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(o)', label: 'Provisions', notes: '26', col3: 0, col4: 0 },
    { id: 'cl-grants', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Deferred government grants', notes: '28', col3: 0, col4: 0 },
    { id: 'cl-tax', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(m)', label: 'Current tax liabilities', notes: '', col3: 0, col4: 0 },
    { id: 'cl-other', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Other liabilities', notes: '29', col3: 0, col4: 0 },
    { id: 'cl-hfs', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(s)\nAASB 5:38', label: 'Liabilities directly associated with assets classified as held for sale', notes: '8', col3: 0, col4: 0 },

    { id: 'tot-cur-liab', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Total current liabilities', notes: '', col3: '', col4: '' },

    { id: 'sec-noncur-liab', kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060:37', label: 'Non-current liabilities', notes: '', col3: '', col4: '' },
    { id: 'ncl-lease', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Lease liabilities', notes: '23', col3: 0, col4: 0 },
    { id: 'ncl-borr', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Borrowings', notes: '24', col3: 0, col4: 0 },
    { id: 'ncl-fin', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(l)', label: 'Other financial liabilities', notes: '25', col3: 0, col4: 0 },
    { id: 'ncl-prov', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(o)', label: 'Provisions', notes: '26', col3: 0, col4: 0 },
    { id: 'ncl-tax', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(n)', label: 'Deferred tax liabilities', notes: '27', col3: 0, col4: 0 },
    { id: 'ncl-grants', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36\nAASB 120:24', label: 'Deferred government grants', notes: '28', col3: 0, col4: 0 },
    { id: 'ncl-other', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Other liabilities', notes: '29', col3: 0, col4: 0 },

    { id: 'tot-noncur-liab', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Total non-current liabilities', notes: '', col3: '', col4: '' },
    { id: 'tot-liab', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Total liabilities', notes: '', col3: '', col4: '' },
    { id: 'net-assets', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Net assets', notes: '', col3: '', col4: '' },

    { id: 'sec-equity', kind: 'section', direction: 'neutral', aasbRef: '', label: 'Equity', notes: '', col3: '', col4: '' },
    { id: 'eq-cap', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:44(f)', label: 'Issued capital', notes: '30', col3: 0, col4: 0 },
    { id: 'eq-res', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:44(f)', label: 'Reserves', notes: '31', col3: 0, col4: 0 },
    { id: 'eq-re', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:44(f)', label: 'Retained earnings', notes: '', col3: 0, col4: 0 },

    { id: 'eq-parent', kind: 'subtotal', direction: 'neutral', aasbRef: 'AASB 1060:35(q)', label: 'Equity attributable to owners of the parent entity', notes: '', col3: '', col4: '' },
    { id: 'eq-nci', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(p)', label: 'Non-controlling interests', notes: '', col3: 0, col4: 0 },
    { id: 'tot-equity', kind: 'total', direction: 'neutral', aasbRef: '', label: 'Total equity', notes: '', col3: '', col4: '' },
  ];

  return applyFinancialPositionFormulas(rows);
}
