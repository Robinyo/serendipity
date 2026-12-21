import type { StatementRowDef } from '../../statement-types';

export function buildChangesInEquityRows(yearEnded: number): StatementRowDef[] {
  const yMinus2 = yearEnded - 2;
  const yMinus1 = yearEnded - 1;
  const yCurrent = yearEnded;

  const r1 = (idx: number) => idx + 1;
  const rows: StatementRowDef[] = [];
  const push = (row: Omit<StatementRowDef, 'id'>, id: string): number => {
    rows.push({ ...row, id });
    return r1(rows.length - 1);
  };

  const rowTotalFormula = (r: number) => `=SUM(D${r}:F${r})`;

  const open1Row = push({ kind: 'opening', direction: 'neutral', aasbRef: 'AASB1060(61)(c)', label: `Balance at 1 July ${yMinus2}`, notes: '5-7', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-open-1');
  rows[open1Row - 1].col6 = rowTotalFormula(open1Row);

  const profit1Row = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB1060(61)(c)(i)', label: 'Profit for the period', notes: '', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-profit-1');
  rows[profit1Row - 1].col6 = rowTotalFormula(profit1Row);

  const oci1Row = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB1060(61)(c)(ii)', label: 'Other comprehensive income for the period', notes: '', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-oci-1');
  rows[oci1Row - 1].col6 = rowTotalFormula(oci1Row);

  const tci1Row = push({ kind: 'subtotal', direction: 'neutral', aasbRef: 'AASB1060(61)(a)', label: 'Total comprehensive income for the period', notes: '', col3: `=D${profit1Row}+D${oci1Row}`, col4: `=E${profit1Row}+E${oci1Row}`, col5: `=F${profit1Row}+F${oci1Row}`, col6: '' }, 'eq-tci-1');
  rows[tci1Row - 1].col6 = rowTotalFormula(tci1Row);

  const hedgeTransfer1Row = push({ kind: 'item', direction: 'neutral', aasbRef: '', label: 'Deferred hedging gains and losses and costs of hedging transferred to the carrying value of inventory purchased during the year (net of tax)', notes: '', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-hedge-1');
  rows[hedgeTransfer1Row - 1].col6 = rowTotalFormula(hedgeTransfer1Row);

  push({ kind: 'section', direction: 'neutral', aasbRef: 'AASB1060(61)(c)(iii)', label: 'Transactions with owners in their capacity as owners', notes: '', col3: '', col4: '', col5: '', col6: '' }, 'eq-sec-owners-1');

  const div1Row = push({ kind: 'item', direction: 'outflow', aasbRef: '', label: 'Dividends provided for or paid', notes: '8(c)', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-div-1');
  rows[div1Row - 1].col6 = rowTotalFormula(div1Row);

  const close1Row = push({ kind: 'balance', direction: 'neutral', aasbRef: 'AASB1060(61)(c)', label: `Balance at 30 June ${yMinus1}`, notes: '', col3: `=D${open1Row}+D${tci1Row}+D${hedgeTransfer1Row}+D${div1Row}`, col4: `=E${open1Row}+E${tci1Row}+E${hedgeTransfer1Row}+E${div1Row}`, col5: `=F${open1Row}+F${tci1Row}+F${hedgeTransfer1Row}+F${div1Row}`, col6: '' }, 'eq-close-1');
  rows[close1Row - 1].col6 = rowTotalFormula(close1Row);

  const profit2Row = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB1060(61)(c)(i)', label: 'Profit for the period', notes: '', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-profit-2');
  rows[profit2Row - 1].col6 = rowTotalFormula(profit2Row);

  const oci2Row = push({ kind: 'item', direction: 'inflow', aasbRef: 'AASB1060(61)(c)(ii)', label: 'Other comprehensive income', notes: '', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-oci-2');
  rows[oci2Row - 1].col6 = rowTotalFormula(oci2Row);

  const tci2Row = push({ kind: 'subtotal', direction: 'neutral', aasbRef: 'AASB1060(61)(a)', label: 'Total comprehensive income for the period', notes: '', col3: `=D${profit2Row}+D${oci2Row}`, col4: `=E${profit2Row}+E${oci2Row}`, col5: `=F${profit2Row}+F${oci2Row}`, col6: '' }, 'eq-tci-2');
  rows[tci2Row - 1].col6 = rowTotalFormula(tci2Row);

  const hedgeTransfer2Row = push({ kind: 'item', direction: 'neutral', aasbRef: '', label: 'Deferred hedging gains and losses and costs of hedging transferred to the carrying value of inventory purchased during the year (net of tax)', notes: '', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-hedge-2');
  rows[hedgeTransfer2Row - 1].col6 = rowTotalFormula(hedgeTransfer2Row);

  push({ kind: 'section', direction: 'neutral', aasbRef: 'AASB1060(61)(c)(iii)', label: 'Transactions with owners in their capacity as owners', notes: '', col3: '', col4: '', col5: '', col6: '' }, 'eq-sec-owners-2');

  const contrib2Row = push({ kind: 'item', direction: 'inflow', aasbRef: '', label: 'Contributions of equity, net of transaction costs and tax', notes: '8(a)', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-contrib-2');
  rows[contrib2Row - 1].col6 = rowTotalFormula(contrib2Row);

  const shareIssue2Row = push({ kind: 'item', direction: 'inflow', aasbRef: '', label: 'Issue of ordinary shares as consideration for a business combination, net of transaction costs and tax', notes: '8(a),10', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-shares-2');
  rows[shareIssue2Row - 1].col6 = rowTotalFormula(shareIssue2Row);

  const div2Row = push({ kind: 'item', direction: 'outflow', aasbRef: '', label: 'Dividends provided for or paid', notes: '8(c)', col3: 0, col4: 0, col5: 0, col6: '' }, 'eq-div-2');
  rows[div2Row - 1].col6 = rowTotalFormula(div2Row);

  const ownerTotal2Row = push({ kind: 'subtotal', direction: 'neutral', aasbRef: '', label: '', notes: '', col3: `=D${contrib2Row}+D${shareIssue2Row}+D${div2Row}`, col4: `=E${contrib2Row}+E${shareIssue2Row}+E${div2Row}`, col5: `=F${contrib2Row}+F${shareIssue2Row}+F${div2Row}`, col6: '' }, 'eq-owners-tot-2');
  rows[ownerTotal2Row - 1].col6 = rowTotalFormula(ownerTotal2Row);

  const close2Row = push({ kind: 'total', direction: 'neutral', aasbRef: 'AASB1060(61)(c)', label: `Balance at 30 June ${yCurrent}`, notes: '', col3: `=D${close1Row}+D${tci2Row}+D${hedgeTransfer2Row}+D${ownerTotal2Row}`, col4: `=E${close1Row}+E${tci2Row}+E${hedgeTransfer2Row}+E${ownerTotal2Row}`, col5: `=F${close1Row}+F${tci2Row}+F${hedgeTransfer2Row}+F${ownerTotal2Row}`, col6: '' }, 'eq-close-2');
  rows[close2Row - 1].col6 = rowTotalFormula(close2Row);

  return rows;
}
