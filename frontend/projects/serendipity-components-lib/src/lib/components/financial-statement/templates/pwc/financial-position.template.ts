import type { StatementRowDef } from '../../statement-types';

export function buildFinancialPositionRows(): StatementRowDef[] {
  const r1 = (idx: number) => idx + 1;
  const rows: StatementRowDef[] = [];
  const push = (row: Omit<StatementRowDef, 'id'>, id: string): number => {
    rows.push({ ...row, id });
    return r1(rows.length - 1);
  };

  push({ kind: 'section', direction: 'neutral', aasbRef: '', label: 'Assets', notes: '', col3: '', col4: '' }, 'sec-assets');
  push({ kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060:37', label: 'Current assets', notes: '', col3: '', col4: '' }, 'sec-cur-assets');

  const curAssetStart = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(a)', label: 'Cash and bank balances', notes: '28', col3: 0, col4: 0 }, 'ca-cash');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(b)', label: 'Trade and other receivables', notes: '9', col3: 0, col4: 0 }, 'ca-recv');
  push({ kind: 'item', direction: 'inflow', aasbRef: '', label: 'Finance lease receivables', notes: '10', col3: 0, col4: 0 }, 'ca-lease');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(c)', label: 'Other financial assets', notes: '11', col3: 0, col4: 0 }, 'ca-fin');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(d)', label: 'Inventories', notes: '12', col3: 0, col4: 0 }, 'ca-inv');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(m)', label: 'Current tax assets', notes: '', col3: 0, col4: 0 }, 'ca-tax');
  const curAssetEnd = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:36', label: 'Other assets', notes: '21', col3: 0, col4: 0 }, 'ca-other');
  const heldForSaleAssetRow = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(r)\nAASB 5:38', label: 'Assets classified as held for sale', notes: '8', col3: 0, col4: 0 }, 'ca-hfs');

  const totalCurAssetsRow = push({
    kind: 'subtotal',
    direction: 'neutral',
    aasbRef: '',
    label: 'Total current assets',
    notes: '',
    col3: `=SUM(D${curAssetStart}:D${curAssetEnd})+D${heldForSaleAssetRow}`,
    col4: `=SUM(E${curAssetStart}:E${curAssetEnd})+E${heldForSaleAssetRow}`,
  }, 'tot-cur-assets');

  push({ kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060:37', label: 'Non-current assets', notes: '', col3: '', col4: '' }, 'sec-noncur-assets');
  const nonCurAssetStart = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(c), 36', label: 'Finance lease receivables', notes: '10', col3: 0, col4: 0 }, 'nca-lease');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(c)', label: 'Other financial assets', notes: '11', col3: 0, col4: 0 }, 'nca-fin');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(i)', label: 'Investments in associates', notes: '13', col3: 0, col4: 0 }, 'nca-assoc');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(j)', label: 'Investments in joint ventures', notes: '14', col3: 0, col4: 0 }, 'nca-jv');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(e)', label: 'Property, plant and equipment', notes: '15', col3: 0, col4: 0 }, 'nca-ppe');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(f)', label: 'Investment property', notes: '16', col3: 0, col4: 0 }, 'nca-invprop');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 16:47', label: 'Right-of-use assets', notes: '17', col3: 0, col4: 0 }, 'nca-rou');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(h)', label: 'Biological assets', notes: '18', col3: 0, col4: 0 }, 'nca-bio');
  push({ kind: 'item', direction: 'inflow', aasbRef: '', label: 'Goodwill', notes: '19', col3: 0, col4: 0 }, 'nca-gw');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:35(g)', label: 'Other intangible assets', notes: '20', col3: 0, col4: 0 }, 'nca-intang');
  const nonCurAssetEnd = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:36', label: 'Other assets', notes: '21', col3: 0, col4: 0 }, 'nca-other');

  const totalNonCurAssetsRow = push({
    kind: 'subtotal',
    direction: 'neutral',
    aasbRef: '',
    label: 'Total non-current assets',
    notes: '',
    col3: `=SUM(D${nonCurAssetStart}:D${nonCurAssetEnd})`,
    col4: `=SUM(E${nonCurAssetStart}:E${nonCurAssetEnd})`,
  }, 'tot-noncur-assets');

  const totalAssetsRow = push({
    kind: 'total',
    direction: 'neutral',
    aasbRef: '',
    label: 'Total assets',
    notes: '',
    col3: `=D${totalCurAssetsRow}+D${totalNonCurAssetsRow}`,
    col4: `=E${totalCurAssetsRow}+E${totalNonCurAssetsRow}`,
  }, 'tot-assets');

  push({ kind: 'section', direction: 'neutral', aasbRef: '', label: 'Liabilities', notes: '', col3: '', col4: '' }, 'sec-liab');
  push({ kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060:37', label: 'Current liabilities', notes: '', col3: '', col4: '' }, 'sec-cur-liab');

  const curLiabStart = push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(k)', label: 'Trade and other payables', notes: '22', col3: 0, col4: 0 }, 'cl-pay');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Lease liabilities', notes: '23', col3: 0, col4: 0 }, 'cl-lease');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Other borrowings', notes: '24', col3: 0, col4: 0 }, 'cl-borr');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(l)', label: 'Other financial liabilities', notes: '25', col3: 0, col4: 0 }, 'cl-fin');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(o)', label: 'Provisions', notes: '26', col3: 0, col4: 0 }, 'cl-prov');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Deferred government grants', notes: '28', col3: 0, col4: 0 }, 'cl-grants');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(m)', label: 'Current tax liabilities', notes: '', col3: 0, col4: 0 }, 'cl-tax');
  const curLiabEnd = push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Other liabilities', notes: '29', col3: 0, col4: 0 }, 'cl-other');
  const heldForSaleLiabRow = push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(s)\nAASB 5:38', label: 'Liabilities directly associated with assets classified as held for sale', notes: '8', col3: 0, col4: 0 }, 'cl-hfs');

  const totalCurLiabRow = push({
    kind: 'subtotal',
    direction: 'neutral',
    aasbRef: '',
    label: 'Total current liabilities',
    notes: '',
    col3: `=SUM(D${curLiabStart}:D${curLiabEnd})+D${heldForSaleLiabRow}`,
    col4: `=SUM(E${curLiabStart}:E${curLiabEnd})+E${heldForSaleLiabRow}`,
  }, 'tot-cur-liab');

  push({ kind: 'section', direction: 'neutral', aasbRef: 'AASB 1060:37', label: 'Non-current liabilities', notes: '', col3: '', col4: '' }, 'sec-noncur-liab');
  const nonCurLiabStart = push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Lease liabilities', notes: '23', col3: 0, col4: 0 }, 'ncl-lease');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Borrowings', notes: '24', col3: 0, col4: 0 }, 'ncl-borr');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(l)', label: 'Other financial liabilities', notes: '25', col3: 0, col4: 0 }, 'ncl-fin');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(o)', label: 'Provisions', notes: '26', col3: 0, col4: 0 }, 'ncl-prov');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:35(n)', label: 'Deferred tax liabilities', notes: '27', col3: 0, col4: 0 }, 'ncl-tax');
  push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36\nAASB 120:24', label: 'Deferred government grants', notes: '28', col3: 0, col4: 0 }, 'ncl-grants');
  const nonCurLiabEnd = push({ kind: 'item', direction: 'outflow', aasbRef: 'AASB 1060:36', label: 'Other liabilities', notes: '29', col3: 0, col4: 0 }, 'ncl-other');

  const totalNonCurLiabRow = push({
    kind: 'subtotal',
    direction: 'neutral',
    aasbRef: '',
    label: 'Total non-current liabilities',
    notes: '',
    col3: `=SUM(D${nonCurLiabStart}:D${nonCurLiabEnd})`,
    col4: `=SUM(E${nonCurLiabStart}:E${nonCurLiabEnd})`,
  }, 'tot-noncur-liab');

  const totalLiabRow = push({
    kind: 'subtotal',
    direction: 'neutral',
    aasbRef: '',
    label: 'Total liabilities',
    notes: '',
    col3: `=D${totalCurLiabRow}+D${totalNonCurLiabRow}`,
    col4: `=E${totalCurLiabRow}+E${totalNonCurLiabRow}`,
  }, 'tot-liab');

  push({
    kind: 'subtotal',
    direction: 'neutral',
    aasbRef: '',
    label: 'Net assets',
    notes: '',
    col3: `=D${totalAssetsRow}-D${totalLiabRow}`,
    col4: `=E${totalAssetsRow}-E${totalLiabRow}`,
  }, 'net-assets');

  push({ kind: 'section', direction: 'neutral', aasbRef: '', label: 'Equity', notes: '', col3: '', col4: '' }, 'sec-equity');
  const equityStart = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:44(f)', label: 'Issued capital', notes: '30', col3: 0, col4: 0 }, 'eq-cap');
  push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:44(f)', label: 'Reserves', notes: '31', col3: 0, col4: 0 }, 'eq-res');
  const equityEnd = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB 1060:44(f)', label: 'Retained earnings', notes: '', col3: 0, col4: 0 }, 'eq-re');

  const equityParentRow = push({
    kind: 'subtotal',
    direction: 'neutral',
    aasbRef: 'AASB 1060:35(q)',
    label: 'Equity attributable to owners of the parent entity',
    notes: '',
    col3: `=SUM(D${equityStart}:D${equityEnd})`,
    col4: `=SUM(E${equityStart}:E${equityEnd})`,
  }, 'eq-parent');

  const nciRow = push({
    kind: 'item',
    direction: 'inflow',
    aasbRef: 'AASB 1060:35(p)',
    label: 'Non-controlling interests',
    notes: '',
    col3: 0,
    col4: 0,
  }, 'eq-nci');

  push({
    kind: 'total',
    direction: 'neutral',
    aasbRef: '',
    label: 'Total equity',
    notes: '',
    col3: `=D${equityParentRow}+D${nciRow}`,
    col4: `=E${equityParentRow}+E${nciRow}`,
  }, 'tot-equity');

  return rows;
}
