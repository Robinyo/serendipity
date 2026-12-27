import {
  getRowColumnDirection,
  signedCellRef,
  sumRangeForColumn,
  type AmountColumnKey,
  type RowDirection,
  type StatementRowDef,
} from '../../statement-types';

const signedTerm = (
  rows: StatementRowDef[],
  idx: number,
  colKey: AmountColumnKey
): string => {
  if (idx < 0) return '';
  const dir = getRowColumnDirection(rows[idx], colKey);
  const ref = signedCellRef(rows[idx], idx, colKey);
  // signedCellRef already prepends '-' when dir === 'outflow'
  if (dir === 'outflow') return `+${ref}`;
  return `+${ref}`;
};

export function createInitialProfitOrLossRows(): StatementRowDef[] {
  return [
    { id: 'sec-cont', kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060.31(c)', label: 'Continuing operations', notes: '', col3: '', col4: '' },
    { id: 'rev', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060.52(a)', label: 'Revenue', notes: '6', col3: 102400, col4: 96417 },
    { id: 'cos', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.58(b)', label: 'Cost of sales', notes: '', col3: 57461, col4: 56186 },
    { id: 'gross-profit', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Gross profit', notes: '', col3: '', col4: '' },

    { id: 'other-inc', kind: 'item', direction: 'inflow', aasbRef: '', label: 'Other income', notes: '7(A)', col3: 264, col4: 16 },
    { id: 'selling-dist', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.58(b)', label: 'Selling and distribution expenses', notes: '', col3: 18322, col4: 15865 },
    { id: 'admin-exp', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.58(b)', label: 'Administrative expenses', notes: '', col3: 17732, col4: 14428 },
    { id: 'rd-exp', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.58(b), 139', label: 'Research and development expenses', notes: '', col3: 1109, col4: 697 },
    { id: 'other-exp', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.58(b)', label: 'Other expenses', notes: '7(B)', col3: 870, col4: 190 },
    { id: 'operating-profit', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Operating profit', notes: '', col3: '', col4: '' },

    { id: 'fin-inc', kind: 'item', direction: 'inflow', aasbRef: '', label: 'Finance income', notes: '', col3: 1034, col4: 369 },
    { id: 'fin-costs', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.52(b)', label: 'Finance costs', notes: '', col3: 1867, col4: 1616 },
    { id: 'net-fin-costs', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Net finance costs', notes: '8', col3: '', col4: '' },

    {
      id: 'assoc-profit',
      kind: 'item',
      direction: 'inflow',
      columnDirections: { col3: 'outflow', col4: 'inflow' },
      aasbRef: 'AASB 1060.52(c)',
      label: 'Share of profit of associates, net of tax',
      notes: '17',
      col3: 49,
      col4: 315,
    },
    { id: 'pbt', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Profit before tax', notes: '', col3: '', col4: '' },

    { id: 'tax', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.52(d)\nAASB 112.77', label: 'Income tax expense', notes: '10', col3: 1837, col4: 2223 },
    { id: 'cont-profit', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Profit from continuing operations', notes: '', col3: '', col4: '' },

    { id: 'sec-disc', kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060.52(e)', label: 'Discontinued operation', notes: '', col3: '', col4: '' },
    {
      id: 'disc-profit',
      kind: 'item',
      direction: 'inflow',
      columnDirections: { col3: 'inflow', col4: 'outflow' },
      aasbRef: 'AASB 1060.52(e)',
      label: 'Profit (loss) from discontinued operation, net of tax',
      notes: '',
      col3: 379,
      col4: 422,
    },
    { id: 'profit-period', kind: 'subtotal', direction: 'neutral', aasbRef: 'AASB 1060.52(f)\n53(a)(ii)', label: 'Profit for the period', notes: '', col3: '', col4: '' },

    { id: 'sec-oci', kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060.51(b)', label: 'Other comprehensive income', notes: '', col3: '', col4: '' },
    { id: 'sec-oci-non-reclass', kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060.52(g)(i)', label: 'Items that will not be reclassified to profit or loss', notes: '', col3: '', col4: '' },
    { id: 'sec-oci-reclass', kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060.52(g)(ii)', label: 'Items that are or will be reclassified to profit or loss', notes: '', col3: '', col4: '' },
    { id: 'oci-fx', kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060.180(b)', label: 'Foreign operations – foreign currency translation differences', notes: '', col3: 680, col4: 471 },
    { id: 'oci-net-inv', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.122(c)', label: 'Net investment hedge – net loss', notes: '', col3: 3, col4: 8 },
    {
      id: 'oci-cf-eff',
      kind: 'item',
      direction: 'inflow',
      columnDirections: { col3: 'outflow', col4: 'inflow' },
      aasbRef: 'AASB 1060.122(c)',
      label: 'Cash flow hedges – effective portion of changes in fair value',
      notes: '',
      col3: 19,
      col4: 71,
    },
    { id: 'oci-cf-reclass', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.122(d)', label: 'Cash flow hedges – reclassified to profit or loss', notes: '', col3: 16, col4: 6 },
    { id: 'oci-fx-loss', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.180(b)', label: 'Reclassification of foreign currency differences on loss of significant influence', notes: '', col3: 20, col4: 0 },
    { id: 'oci-reclass-sub', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Subtotal – reclassified OCI', notes: '', col3: '', col4: '' },
    { id: 'oci-assoc', kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060.52(h)', label: 'Share of OCI of associates', notes: '17', col3: 159, col4: 169 },
    { id: 'oci-total', kind: 'subtotal', direction: 'neutral', aasbRef: '', label: 'Other comprehensive income for the period, net of tax', notes: '', col3: '', col4: '' },

    { id: 'total-tci', kind: 'total', direction: 'neutral', aasbRef: 'AASB 1060.52(i)\n53(b)(ii)', label: 'Total comprehensive income for the period', notes: '', col3: '', col4: '' },
  ];
}

export function applyProfitOrLossFormulas(rows: StatementRowDef[]): StatementRowDef[] {
  const idxOf = (id: string) => rows.findIndex((r) => r.id === id);

  const grossIdx = idxOf('gross-profit');
  const opIdx = idxOf('operating-profit');
  const netFinIdx = idxOf('net-fin-costs');
  const assocIdx = idxOf('assoc-profit');
  const pbtIdx = idxOf('pbt');
  const taxIdx = idxOf('tax');
  const contIdx = idxOf('cont-profit');
  const discIdx = idxOf('disc-profit');
  const profitPeriodIdx = idxOf('profit-period');
  const ociReclassSecIdx = idxOf('sec-oci-reclass');
  const ociReclassSubIdx = idxOf('oci-reclass-sub');
  const ociAssocIdx = idxOf('oci-assoc');
  const ociTotalIdx = idxOf('oci-total');
  const tciIdx = idxOf('total-tci');

  return rows.map((row, idx) => {
    if (idx === grossIdx && grossIdx >= 0) {
      return {
        ...row,
        col3: sumRangeForColumn(rows, 0, grossIdx, 'col3'),
        col4: sumRangeForColumn(rows, 0, grossIdx, 'col4'),
      };
    }

    if (idx === opIdx && grossIdx >= 0) {
      const rest3 = sumRangeForColumn(rows, grossIdx + 1, opIdx, 'col3').slice(1);
      const rest4 = sumRangeForColumn(rows, grossIdx + 1, opIdx, 'col4').slice(1);
      return {
        ...row,
        col3: `=D${grossIdx + 1}+${rest3}`,
        col4: `=E${grossIdx + 1}+${rest4}`,
      };
    }

    if (idx === netFinIdx && opIdx >= 0) {
      const fin3 = sumRangeForColumn(rows, opIdx + 1, netFinIdx, 'col3').slice(1);
      const fin4 = sumRangeForColumn(rows, opIdx + 1, netFinIdx, 'col4').slice(1);
      return {
        ...row,
        col3: `=${fin3}`,
        col4: `=${fin4}`,
      };
    }

    if (idx === pbtIdx && opIdx >= 0 && netFinIdx >= 0) {
      return {
        ...row,
        col3: `=D${opIdx + 1}+D${netFinIdx + 1}${signedTerm(rows, assocIdx, 'col3')}`,
        col4: `=E${opIdx + 1}+E${netFinIdx + 1}${signedTerm(rows, assocIdx, 'col4')}`,
      };
    }

    if (idx === contIdx && pbtIdx >= 0 && taxIdx >= 0) {
      return {
        ...row,
        col3: `=D${pbtIdx + 1}${signedTerm(rows, taxIdx, 'col3')}`,
        col4: `=E${pbtIdx + 1}${signedTerm(rows, taxIdx, 'col4')}`,
      };
    }

    if (idx === profitPeriodIdx && contIdx >= 0) {
      return {
        ...row,
        col3: `=D${contIdx + 1}${signedTerm(rows, discIdx, 'col3')}`,
        col4: `=E${contIdx + 1}${signedTerm(rows, discIdx, 'col4')}`,
      };
    }

    if (idx === ociReclassSubIdx && ociReclassSecIdx >= 0) {
      return {
        ...row,
        col3: sumRangeForColumn(rows, ociReclassSecIdx + 1, ociReclassSubIdx, 'col3'),
        col4: sumRangeForColumn(rows, ociReclassSecIdx + 1, ociReclassSubIdx, 'col4'),
      };
    }

    if (idx === ociTotalIdx && ociReclassSubIdx >= 0) {
      return {
        ...row,
        col3: `=D${ociReclassSubIdx + 1}${signedTerm(rows, ociAssocIdx, 'col3')}`,
        col4: `=E${ociReclassSubIdx + 1}${signedTerm(rows, ociAssocIdx, 'col4')}`,
      };
    }

    if (idx === tciIdx && profitPeriodIdx >= 0 && ociTotalIdx >= 0) {
      return {
        ...row,
        col3: `=D${profitPeriodIdx + 1}+D${ociTotalIdx + 1}`,
        col4: `=E${profitPeriodIdx + 1}+E${ociTotalIdx + 1}`,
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
