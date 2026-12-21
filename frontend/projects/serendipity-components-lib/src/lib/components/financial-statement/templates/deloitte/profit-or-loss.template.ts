import type { RowDirection, StatementRowDef } from '../../statement-types';

export function createInitialProfitOrLossRows(): StatementRowDef[] {
  return [
    { id: 'sec-cont', kind: 'section', direction: 'neutral', aasbRef: '', label: 'Continuing operations', notes: '', col3: '', col4: '' },
    { id: 'rev', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:52(a)', label: 'Revenue', notes: '4', col3: 0, col4: 0 },
    { id: 'inv-inc', kind: 'item', direction: 'inflow', aasbRef: '', label: 'Investment income', notes: '5', col3: 0, col4: 0 },
    { id: 'other-gains', kind: 'item', direction: 'inflow', aasbRef: '', label: 'Other gains and losses', notes: '6', col3: 0, col4: 0 },
    { id: 'assoc-profit', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:52(c)', label: 'Share of profits of associates and joint ventures', notes: '', col3: 0, col4: 0 },
    { id: 'inv-change', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:58(a)', label: 'Changes in inventories of finished goods and work in progress', notes: '', col3: 0, col4: 0 },
    { id: 'raw-mat', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:58(a)', label: 'Raw materials and consumables used', notes: '', col3: 0, col4: 0 },
    { id: 'da', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:58(a)', label: 'Depreciation and amortisation expenses', notes: '', col3: 0, col4: 0 },
    { id: 'emp-ben', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:58(a)', label: 'Employee benefits expense', notes: '', col3: 0, col4: 0 },
    { id: 'fin-costs', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:52(b)', label: 'Finance costs', notes: '5', col3: 0, col4: 0 },
    { id: 'consulting', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:58(a)', label: 'Consulting expense', notes: '', col3: 0, col4: 0 },
    { id: 'other-exp', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:58(a)', label: 'Other expenses', notes: '', col3: 0, col4: 0 },
    { id: 'pbt', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Profit before tax', notes: '', col3: '', col4: '' },
    { id: 'tax', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:52(d)\nAASB 112:77', label: 'Income tax expense', notes: '7', col3: 0, col4: 0 },
    { id: 'cont-profit', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Profit for the year from continuing operations', notes: '', col3: '', col4: '' },
    { id: 'sec-disc', kind: 'section', direction: 'neutral', aasbRef: 'AASB 5:33A', label: 'Discontinued operations', notes: '', col3: '', col4: '' },
    { id: 'disc-profit', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:52(e)', label: 'Profit (loss) for the year from discontinued operations', notes: '8', col3: 0, col4: 0 },
    { id: 'total-profit', kind: 'total', direction: 'neutral', aasbRef: 'AASB 1060:52(f)', label: 'PROFIT (LOSS) FOR THE YEAR', notes: '', col3: '', col4: '' },
  ];
}

export function applyProfitOrLossFormulas(rows: StatementRowDef[]): StatementRowDef[] {
  const col3Letter = 'D';
  const col4Letter = 'E';

  const pbtIdx = rows.findIndex((r) => r.id === 'pbt');
  const taxIdx = rows.findIndex((r) => r.id === 'tax');
  const contProfitIdx = rows.findIndex((r) => r.id === 'cont-profit');
  const discIdx = rows.findIndex((r) => r.id === 'disc-profit');
  const totalIdx = rows.findIndex((r) => r.id === 'total-profit');

  const pbtCutoff = pbtIdx >= 0 ? pbtIdx : rows.length;
  const itemEntries = rows
    .slice(0, pbtCutoff)
    .map((r, i) => ({ r, rowNum: i + 1 }))
    .filter(({ r }) => r.kind === 'item');

  const buildSum = (colLetter: string): string => {
    if (!itemEntries.length) return '=0';
    const terms = itemEntries.map(({ r, rowNum }) =>
      r.direction === 'outflow' ? `-${colLetter}${rowNum}` : `${colLetter}${rowNum}`
    );
    return `=${terms.join('+')}`;
  };

  return rows.map((row, idx) => {
    if (idx === pbtIdx) {
      return { ...row, col3: buildSum(col3Letter), col4: buildSum(col4Letter) };
    }

    if (idx === contProfitIdx && pbtIdx >= 0 && taxIdx >= 0) {
      const pbtR = pbtIdx + 1;
      const taxR = taxIdx + 1;
      const taxOp = rows[taxIdx].direction === 'outflow' ? '-' : '+';
      return {
        ...row,
        col3: `=${col3Letter}${pbtR}${taxOp}${col3Letter}${taxR}`,
        col4: `=${col4Letter}${pbtR}${taxOp}${col4Letter}${taxR}`,
      };
    }

    if (idx === totalIdx && contProfitIdx >= 0) {
      const contR = contProfitIdx + 1;
      const discOp =
        discIdx >= 0
          ? `${rows[discIdx].direction === 'outflow' ? '-' : '+'}${col3Letter}${discIdx + 1}`
          : '';
      const discOpPrior =
        discIdx >= 0
          ? `${rows[discIdx].direction === 'outflow' ? '-' : '+'}${col4Letter}${discIdx + 1}`
          : '';
      return {
        ...row,
        col3: `=${col3Letter}${contR}${discOp}`,
        col4: `=${col4Letter}${contR}${discOpPrior}`,
      };
    }

    return row;
  });
}

export function insertProfitOrLossLineItem(
  rows: StatementRowDef[],
  direction: Extract<RowDirection, 'inflow' | 'outflow'>,
  label: string,
  aasbRef = '',
  notes = ''
): StatementRowDef[] {
  const pbtIdx = rows.findIndex((r) => r.id === 'pbt');
  const insertAt = pbtIdx >= 0 ? pbtIdx : rows.length;
  const newRow: StatementRowDef = {
    id: `item-${crypto.randomUUID()}`,
    kind: 'item',
    direction,
    aasbRef,
    label,
    notes,
    col3: 0,
    col4: 0,
  };
  return [...rows.slice(0, insertAt), newRow, ...rows.slice(insertAt)];
}
