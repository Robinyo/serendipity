import type { RowDirection, StatementRowDef } from '../../statement-types';

/**
 * PwC AASB 1060 illustrative Statement of Profit or Loss (sample values in $'000).
 * Column headers remain driven by AasbFinancialStatement (e.g. 30/6/2026 & 30/6/2025 restated*).
 */
export function createInitialProfitOrLossRows(): StatementRowDef[] {
  return [
    {
      id: 'sec-cont',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:52(a)',
      label: 'Continuing operations',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'rev',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:52(a)',
      label: 'Revenue from contracts with customers',
      notes: '3(a)',
      col3: 197659,
      col4: 161604,
    },
    {
      id: 'other-inc',
      kind: 'item',
      direction: 'inflow',
      aasbRef: '',
      label: 'Other income',
      notes: '4(a)',
      col3: 12609,
      col4: 12938,
    },
    {
      id: 'other-gains',
      kind: 'item',
      direction: 'inflow',
      aasbRef: '',
      label: 'Other gains/losses',
      notes: '4(b)',
      col3: 4101,
      col4: -138,
    },
    {
      id: 'inv-change',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:58(a)',
      label: 'Changes in inventories of finished goods and work in progress',
      notes: '',
      col3: 6681,
      col4: 5255,
    },
    {
      id: 'raw-mat',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:58(a)',
      label: 'Raw materials and consumables used',
      notes: '',
      col3: 62218,
      col4: 54108,
    },
    {
      id: 'emp-ben',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:172',
      label: 'Employee benefits expenses',
      notes: '',
      col3: 53444,
      col4: 50042,
    },
    {
      id: 'da',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:58(a)',
      label: 'Depreciation and amortisation',
      notes: '',
      col3: 12540,
      col4: 10080,
    },
    {
      id: 'transport',
      kind: 'item',
      direction: 'outflow',
      aasbRef: '',
      label: 'Transportation expense',
      notes: '',
      col3: 8584,
      col4: 6236,
    },
    {
      id: 'advertising',
      kind: 'item',
      direction: 'outflow',
      aasbRef: '',
      label: 'Advertising costs',
      notes: '',
      col3: 14265,
      col4: 6662,
    },
    {
      id: 'rd',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:139',
      label: 'Research and development',
      notes: '7(d)',
      col3: 1075,
      col4: 955,
    },
    {
      id: 'other-exp',
      kind: 'item',
      direction: 'outflow',
      aasbRef: '',
      label: 'Other expenses',
      notes: '4(c)',
      col3: 8376,
      col4: 3012,
    },
    {
      id: 'op-profit',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Operating profit',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'fin-costs',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:52(b)',
      label: 'Finance costs',
      notes: '4(d)',
      col3: 6649,
      col4: 6735,
    },
    {
      id: 'assoc-profit',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:52(c)',
      label:
        'Share of net profit of associates accounted for using the equity method',
      notes: '',
      col3: 340,
      col4: 355,
    },
    {
      id: 'pbt',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Profit before income tax',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'tax',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:52(d)',
      label: 'Income tax',
      notes: '5',
      col3: 16325,
      col4: 12740,
    },
    {
      id: 'cont-profit',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: '',
      label: 'Profit from continuing operations',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'disc-profit',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:52(e)(i)',
      label: 'Profit from discontinued operations',
      notes: '11',
      col3: 897,
      col4: 399,
    },
    {
      id: 'total-profit',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 1060:52(f),(53)(a)',
      label: 'Profit for the period',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'sec-oci',
      kind: 'section',
      direction: 'neutral',
      aasbRef: 'AASB 1060:52(g)(ii)',
      label:
        'Other comprehensive income — Items that may be reclassified to profit or loss',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'oci-hedge-gain',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:122(c)',
      label: 'Gains on cash flow hedges',
      notes: '6(d)',
      col3: 460,
      col4: 7,
    },
    {
      id: 'oci-hedge-reclass',
      kind: 'item',
      direction: 'outflow',
      aasbRef: 'AASB 1060:122(d)',
      label: 'Hedging gains reclassified to profit or loss',
      notes: '6(d)',
      col3: 155,
      col4: 195,
    },
    {
      id: 'oci-tax',
      kind: 'item',
      direction: 'inflow',
      aasbRef: 'AASB 1060:178(a)',
      label: 'Income tax impact',
      notes: '',
      col3: 184,
      col4: 60,
    },
    {
      id: 'oci-total',
      kind: 'subtotal',
      direction: 'neutral',
      aasbRef: 'AASB 101:81A(b)',
      label: 'Other comprehensive income for the period, net of tax',
      notes: '',
      col3: '',
      col4: '',
    },
    {
      id: 'tci-total',
      kind: 'total',
      direction: 'neutral',
      aasbRef: 'AASB 1060:52(i),(53)(b)',
      label: 'Total comprehensive income for the period',
      notes: '',
      col3: '',
      col4: '',
    },
  ];
}

function buildSignedTerm(
  row: StatementRowDef,
  colLetter: string,
  rowNum: number
): string {
  return row.direction === 'outflow'
    ? `-${colLetter}${rowNum}`
    : `+${colLetter}${rowNum}`;
}

function buildSignedSum(
  entries: Array<{ row: StatementRowDef; rowNum: number }>,
  colLetter: string
): string {
  if (!entries.length) return '=0';
  const expr = entries
    .map(({ row, rowNum }) => buildSignedTerm(row, colLetter, rowNum))
    .join('');
  return `=${expr.startsWith('+') ? expr.slice(1) : expr}`;
}

export function applyProfitOrLossFormulas(
  rows: StatementRowDef[]
): StatementRowDef[] {
  const col3Letter = 'D';
  const col4Letter = 'E';

  const secContIdx = rows.findIndex((r) => r.id === 'sec-cont');
  const opProfitIdx = rows.findIndex((r) => r.id === 'op-profit');
  const finCostsIdx = rows.findIndex((r) => r.id === 'fin-costs');
  const assocProfitIdx = rows.findIndex((r) => r.id === 'assoc-profit');
  const pbtIdx = rows.findIndex((r) => r.id === 'pbt');
  const taxIdx = rows.findIndex((r) => r.id === 'tax');
  const contProfitIdx = rows.findIndex((r) => r.id === 'cont-profit');
  const discProfitIdx = rows.findIndex((r) => r.id === 'disc-profit');
  const totalProfitIdx = rows.findIndex((r) => r.id === 'total-profit');

  const secOciIdx = rows.findIndex((r) => r.id === 'sec-oci');
  const ociTotalIdx = rows.findIndex((r) => r.id === 'oci-total');
  const tciTotalIdx = rows.findIndex((r) => r.id === 'tci-total');

  const opStart = secContIdx >= 0 ? secContIdx + 1 : 0;
  const opEnd = opProfitIdx >= 0 ? opProfitIdx : rows.length;
  const operatingItems = rows
    .slice(opStart, opEnd)
    .map((row, i) => ({ row, rowNum: opStart + i + 1 }))
    .filter(({ row }) => row.kind === 'item');

  const ociStart = secOciIdx >= 0 ? secOciIdx + 1 : -1;
  const ociEnd = ociTotalIdx >= 0 ? ociTotalIdx : rows.length;
  const ociItems =
    ociStart >= 0
      ? rows
        .slice(ociStart, ociEnd)
        .map((row, i) => ({ row, rowNum: ociStart + i + 1 }))
        .filter(({ row }) => row.kind === 'item')
      : [];

  return rows.map((row, idx) => {
    if (idx === opProfitIdx) {
      return {
        ...row,
        col3: buildSignedSum(operatingItems, col3Letter),
        col4: buildSignedSum(operatingItems, col4Letter),
      };
    }

    if (idx === pbtIdx && opProfitIdx >= 0) {
      const opRowNum = opProfitIdx + 1;
      const buildPbt = (colLetter: string): string => {
        let formula = `=${colLetter}${opRowNum}`;
        if (finCostsIdx >= 0) {
          formula += buildSignedTerm(rows[finCostsIdx], colLetter, finCostsIdx + 1);
        }
        if (assocProfitIdx >= 0) {
          formula += buildSignedTerm(
            rows[assocProfitIdx],
            colLetter,
            assocProfitIdx + 1
          );
        }
        return formula;
      };
      return { ...row, col3: buildPbt(col3Letter), col4: buildPbt(col4Letter) };
    }

    if (idx === contProfitIdx && pbtIdx >= 0 && taxIdx >= 0) {
      const pbtRowNum = pbtIdx + 1;
      const taxRowNum = taxIdx + 1;
      const taxOp = rows[taxIdx].direction === 'outflow' ? '-' : '+';
      return {
        ...row,
        col3: `=${col3Letter}${pbtRowNum}${taxOp}${col3Letter}${taxRowNum}`,
        col4: `=${col4Letter}${pbtRowNum}${taxOp}${col4Letter}${taxRowNum}`,
      };
    }

    if (idx === totalProfitIdx && contProfitIdx >= 0) {
      const contRowNum = contProfitIdx + 1;
      const buildTotalProfit = (colLetter: string): string => {
        let formula = `=${colLetter}${contRowNum}`;
        if (discProfitIdx >= 0) {
          formula += buildSignedTerm(
            rows[discProfitIdx],
            colLetter,
            discProfitIdx + 1
          );
        }
        return formula;
      };
      return {
        ...row,
        col3: buildTotalProfit(col3Letter),
        col4: buildTotalProfit(col4Letter),
      };
    }

    if (idx === ociTotalIdx) {
      return {
        ...row,
        col3: buildSignedSum(ociItems, col3Letter),
        col4: buildSignedSum(ociItems, col4Letter),
      };
    }

    if (idx === tciTotalIdx && totalProfitIdx >= 0 && ociTotalIdx >= 0) {
      const profitRowNum = totalProfitIdx + 1;
      const ociRowNum = ociTotalIdx + 1;
      return {
        ...row,
        col3: `=${col3Letter}${profitRowNum}+${col3Letter}${ociRowNum}`,
        col4: `=${col4Letter}${profitRowNum}+${col4Letter}${ociRowNum}`,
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
  const anchorIdx = rows.findIndex(
    (r) => r.id === 'op-profit' || r.id === 'pbt'
  );
  const insertAt = anchorIdx >= 0 ? anchorIdx : rows.length;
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
