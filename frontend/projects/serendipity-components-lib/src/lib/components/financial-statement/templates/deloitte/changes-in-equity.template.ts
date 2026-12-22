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
  ids: readonly string[],
  colLetter: EquityColLetter
): string {
  const refs = ids
    .map((id) => getRowNumberById(rows, id))
    .filter((rowNum): rowNum is number => rowNum !== undefined)
    .map((rowNum) => `${colLetter}${rowNum}`);

  return refs.length ? `=${refs.join('+')}` : '=0';
}

export function applyChangesInEquityFormulas(
  rows: StatementRowDef[]
): StatementRowDef[] {
  const cols: readonly EquityColLetter[] = ['D', 'E', 'F'];

  // Pass 1: compute column formulas (D, E, F) for subtotals and balances
  const withColFormulas = rows.map((row) => {
    switch (row.id) {
      case 'eq-tci-1':
        return {
          ...row,
          col3: buildSumFormula(rows, ['eq-profit-1', 'eq-oci-1'], 'D'),
          col4: buildSumFormula(rows, ['eq-profit-1', 'eq-oci-1'], 'E'),
          col5: buildSumFormula(rows, ['eq-profit-1', 'eq-oci-1'], 'F'),
        };

      case 'eq-close-1':
        return {
          ...row,
          col3: buildSumFormula(
            rows,
            ['eq-open-1', 'eq-tci-1', 'eq-hedge-1', 'eq-div-1'],
            'D'
          ),
          col4: buildSumFormula(
            rows,
            ['eq-open-1', 'eq-tci-1', 'eq-hedge-1', 'eq-div-1'],
            'E'
          ),
          col5: buildSumFormula(
            rows,
            ['eq-open-1', 'eq-tci-1', 'eq-hedge-1', 'eq-div-1'],
            'F'
          ),
        };

      case 'eq-tci-2':
        return {
          ...row,
          col3: buildSumFormula(rows, ['eq-profit-2', 'eq-oci-2'], 'D'),
          col4: buildSumFormula(rows, ['eq-profit-2', 'eq-oci-2'], 'E'),
          col5: buildSumFormula(rows, ['eq-profit-2', 'eq-oci-2'], 'F'),
        };

      case 'eq-owners-tot-2':
        return {
          ...row,
          col3: buildSumFormula(rows, ['eq-contrib-2', 'eq-shares-2', 'eq-div-2'], 'D'),
          col4: buildSumFormula(rows, ['eq-contrib-2', 'eq-shares-2', 'eq-div-2'], 'E'),
          col5: buildSumFormula(rows, ['eq-contrib-2', 'eq-shares-2', 'eq-div-2'], 'F'),
        };

      case 'eq-close-2':
        return {
          ...row,
          col3: buildSumFormula(
            rows,
            ['eq-close-1', 'eq-tci-2', 'eq-hedge-2', 'eq-owners-tot-2'],
            'D'
          ),
          col4: buildSumFormula(
            rows,
            ['eq-close-1', 'eq-tci-2', 'eq-hedge-2', 'eq-owners-tot-2'],
            'E'
          ),
          col5: buildSumFormula(
            rows,
            ['eq-close-1', 'eq-tci-2', 'eq-hedge-2', 'eq-owners-tot-2'],
            'F'
          ),
        };

      default:
        return row;
    }
  });

  // Pass 2: compute row totals (col6) for every non-section row
  return withColFormulas.map((row, idx) => {
    if (row.kind === 'section') {
      return row;
    }
    const rowNum = idx + 1;
    const formula = `=SUM(${cols[0]}${rowNum}:${cols[cols.length - 1]}${rowNum})`;
    return {
      ...row,
      col6: formula,
    };
  });
}

export function buildChangesInEquityRows(yearEnded: number): StatementRowDef[] {
  const yMinus2 = yearEnded - 2;
  const yMinus1 = yearEnded - 1;
  const yCurrent = yearEnded;

  const rows: StatementRowDef[] = [
    { id: 'eq-open-1', kind: 'opening', direction: 'neutral', aasbRef: 'AASB1060(61)(c)', label: `Balance at 1 July ${yMinus2}`, notes: '5-7', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-profit-1', kind: 'item', direction: 'inflow', aasbRef: 'AASB1060(61)(c)(i)', label: 'Profit for the period', notes: '', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-oci-1', kind: 'item', direction: 'inflow', aasbRef: 'AASB1060(61)(c)(ii)', label: 'Other comprehensive income for the period', notes: '', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-tci-1', kind: 'subtotal', direction: 'neutral', aasbRef: 'AASB1060(61)(a)', label: 'Total comprehensive income for the period', notes: '', col3: '', col4: '', col5: '', col6: '' },
    { id: 'eq-hedge-1', kind: 'item', direction: 'neutral', aasbRef: '', label: 'Deferred hedging gains and losses and costs of hedging transferred to the carrying value of inventory purchased during the year (net of tax)', notes: '', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-sec-owners-1', kind: 'section', direction: 'neutral', aasbRef: 'AASB1060(61)(c)(iii)', label: 'Transactions with owners in their capacity as owners', notes: '', col3: '', col4: '', col5: '', col6: '' },
    { id: 'eq-div-1', kind: 'item', direction: 'outflow', aasbRef: '', label: 'Dividends provided for or paid', notes: '8(c)', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-close-1', kind: 'balance', direction: 'neutral', aasbRef: 'AASB1060(61)(c)', label: `Balance at 30 June ${yMinus1}`, notes: '', col3: '', col4: '', col5: '', col6: '' },
    { id: 'eq-profit-2', kind: 'item', direction: 'inflow', aasbRef: 'AASB1060(61)(c)(i)', label: 'Profit for the period', notes: '', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-oci-2', kind: 'item', direction: 'inflow', aasbRef: 'AASB1060(61)(c)(ii)', label: 'Other comprehensive income', notes: '', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-tci-2', kind: 'subtotal', direction: 'neutral', aasbRef: 'AASB1060(61)(a)', label: 'Total comprehensive income for the period', notes: '', col3: '', col4: '', col5: '', col6: '' },
    { id: 'eq-hedge-2', kind: 'item', direction: 'neutral', aasbRef: '', label: 'Deferred hedging gains and losses and costs of hedging transferred to the carrying value of inventory purchased during the year (net of tax)', notes: '', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-sec-owners-2', kind: 'section', direction: 'neutral', aasbRef: 'AASB1060(61)(c)(iii)', label: 'Transactions with owners in their capacity as owners', notes: '', col3: '', col4: '', col5: '', col6: '' },
    { id: 'eq-contrib-2', kind: 'item', direction: 'inflow', aasbRef: '', label: 'Contributions of equity, net of transaction costs and tax', notes: '8(a)', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-shares-2', kind: 'item', direction: 'inflow', aasbRef: '', label: 'Issue of ordinary shares as consideration for a business combination, net of transaction costs and tax', notes: '8(a),10', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-div-2', kind: 'item', direction: 'outflow', aasbRef: '', label: 'Dividends provided for or paid', notes: '8(c)', col3: 0, col4: 0, col5: 0, col6: '' },
    { id: 'eq-owners-tot-2', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: '', notes: '', col3: '', col4: '', col5: '', col6: '' },
    { id: 'eq-close-2', kind: 'total', direction: 'neutral', aasbRef: 'AASB1060(61)(c)', label: `Balance at 30 June ${yCurrent}`, notes: '', col3: '', col4: '', col5: '', col6: '' },
  ];

  return applyChangesInEquityFormulas(rows);
}
