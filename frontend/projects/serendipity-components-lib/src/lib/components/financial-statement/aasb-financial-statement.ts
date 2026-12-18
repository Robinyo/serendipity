import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  GridSettings,
  HotTableComponent,
  HotTableModule,
} from '@handsontable/angular-wrapper';
import { HyperFormula } from 'hyperformula';

export type StatementType =
  | 'Statement of Profit or Loss'
  | 'Statement of Financial Position'
  | 'Statement of Changes in Equity'
  | 'Statement of Cash Flows';

export function getBaseColumnWidths(statementType: StatementType): number[] {
  return statementType === 'Statement of Changes in Equity'
    ? [0, 420, 0, 125, 125, 130, 130]
    : [0, 420, 0, 145, 155];
}

type ColumnDef = NonNullable<
  Extract<GridSettings['columns'], readonly unknown[]>
>[number];

function createNumericColumn(): ColumnDef {
  return {
    type: 'numeric',
    className: 'htRight',
    numericFormat: { pattern: '(0,0)' },
  } as ColumnDef;
}

type RowKind = 'section' | 'item' | 'subtotal' | 'opening' | 'balance' | 'total';

interface StatementRowDef {
  kind: RowKind;
  aasbRef: string;
  label: string;
  notes: string;
  col3: number | string;
  col4: number | string;
  col5?: number | string;
  col6?: number | string;
}

const PROFIT_OR_LOSS_ROWS: StatementRowDef[] = [
  { kind: 'section', aasbRef: '', label: 'Continuing operations', notes: '', col3: '', col4: '' },
  { kind: 'item', aasbRef: 'AASB 1060:52(a)', label: 'Revenue', notes: '4', col3: 0, col4: 0 },
  { kind: 'item', aasbRef: '', label: 'Investment income', notes: '5', col3: 0, col4: 0 },
  { kind: 'item', aasbRef: '', label: 'Other gains and losses', notes: '6', col3: 0, col4: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:52(c)', label: 'Share of profits of associates and joint ventures', notes: '', col3: 0, col4: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Changes in inventories of finished goods and work in progress', notes: '', col3: 0, col4: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Raw materials and consumables used', notes: '', col3: 0, col4: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Depreciation and amortisation expenses', notes: '', col3: 0, col4: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Employee benefits expense', notes: '', col3: 0, col4: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:52(b)', label: 'Finance costs', notes: '5', col3: 0, col4: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Consulting expense', notes: '', col3: 0, col4: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Other expenses', notes: '', col3: 0, col4: 0 },
  { kind: 'subtotal', aasbRef: '', label: 'Profit before tax', notes: '', col3: '=SUM(D2:D12)', col4: '=SUM(E2:E12)' },
  { kind: 'item', aasbRef: 'AASB 1060:52(d)\nAASB 112:77', label: 'Income tax expense', notes: '7', col3: 0, col4: 0 },
  { kind: 'subtotal', aasbRef: '', label: 'Profit for the year from continuing operations', notes: '', col3: '=D13-D14', col4: '=E13-E14' },
  { kind: 'section', aasbRef: 'AASB 5:33A', label: 'Discontinued operations', notes: '', col3: '', col4: '' },
  { kind: 'item', aasbRef: 'AASB 1060:52(e)', label: 'Profit (loss) for the year from discontinued operations', notes: '8', col3: 0, col4: 0 },
  { kind: 'total', aasbRef: 'AASB 1060:52(f)', label: 'PROFIT (LOSS) FOR THE YEAR', notes: '', col3: '=D15+D17', col4: '=E15+E17' },
];

function buildFinancialPositionRows(): StatementRowDef[] {
  const r1 = (idx: number) => idx + 1;
  const rows: StatementRowDef[] = [];
  const push = (row: StatementRowDef): number => {
    rows.push(row);
    return r1(rows.length - 1);
  };

  push({ kind: 'section', aasbRef: '', label: 'Assets', notes: '', col3: '', col4: '' });
  push({ kind: 'section', aasbRef: 'AASB 1060:37', label: 'Current assets', notes: '', col3: '', col4: '' });

  const curAssetStart = push({ kind: 'item', aasbRef: 'AASB 1060:35(a)', label: 'Cash and bank balances', notes: '28', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(b)', label: 'Trade and other receivables', notes: '9', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: '', label: 'Finance lease receivables', notes: '10', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(c)', label: 'Other financial assets', notes: '11', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(d)', label: 'Inventories', notes: '12', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(m)', label: 'Current tax assets', notes: '', col3: 0, col4: 0 });
  const curAssetEnd = push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Other assets', notes: '21', col3: 0, col4: 0 });
  const heldForSaleAssetRow = push({ kind: 'item', aasbRef: 'AASB 1060:35(r)\nAASB 5:38', label: 'Assets classified as held for sale', notes: '8', col3: 0, col4: 0 });

  const totalCurAssetsRow = push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Total current assets',
    notes: '',
    col3: `=SUM(D${curAssetStart}:D${curAssetEnd})+D${heldForSaleAssetRow}`,
    col4: `=SUM(E${curAssetStart}:E${curAssetEnd})+E${heldForSaleAssetRow}`,
  });

  push({ kind: 'section', aasbRef: 'AASB 1060:37', label: 'Non-current assets', notes: '', col3: '', col4: '' });
  const nonCurAssetStart = push({ kind: 'item', aasbRef: 'AASB 1060:35(c), 36', label: 'Finance lease receivables', notes: '10', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(c)', label: 'Other financial assets', notes: '11', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(i)', label: 'Investments in associates', notes: '13', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(j)', label: 'Investments in joint ventures', notes: '14', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(e)', label: 'Property, plant and equipment', notes: '15', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(f)', label: 'Investment property', notes: '16', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 16:47', label: 'Right-of-use assets', notes: '17', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(h)', label: 'Biological assets', notes: '18', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: '', label: 'Goodwill', notes: '19', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(g)', label: 'Other intangible assets', notes: '20', col3: 0, col4: 0 });
  const nonCurAssetEnd = push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Other assets', notes: '21', col3: 0, col4: 0 });

  const totalNonCurAssetsRow = push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Total non-current assets',
    notes: '',
    col3: `=SUM(D${nonCurAssetStart}:D${nonCurAssetEnd})`,
    col4: `=SUM(E${nonCurAssetStart}:E${nonCurAssetEnd})`,
  });

  const totalAssetsRow = push({
    kind: 'total',
    aasbRef: '',
    label: 'Total assets',
    notes: '',
    col3: `=D${totalCurAssetsRow}+D${totalNonCurAssetsRow}`,
    col4: `=E${totalCurAssetsRow}+E${totalNonCurAssetsRow}`,
  });

  push({ kind: 'section', aasbRef: '', label: 'Liabilities', notes: '', col3: '', col4: '' });
  push({ kind: 'section', aasbRef: 'AASB 1060:37', label: 'Current liabilities', notes: '', col3: '', col4: '' });

  const curLiabStart = push({ kind: 'item', aasbRef: 'AASB 1060:35(k)', label: 'Trade and other payables', notes: '22', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Lease liabilities', notes: '23', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Other borrowings', notes: '24', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(l)', label: 'Other financial liabilities', notes: '25', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(o)', label: 'Provisions', notes: '26', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Deferred government grants', notes: '28', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(m)', label: 'Current tax liabilities', notes: '', col3: 0, col4: 0 });
  const curLiabEnd = push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Other liabilities', notes: '29', col3: 0, col4: 0 });
  const heldForSaleLiabRow = push({ kind: 'item', aasbRef: 'AASB 1060:35(s)\nAASB 5:38', label: 'Liabilities directly associated with assets classified as held for sale', notes: '8', col3: 0, col4: 0 });

  const totalCurLiabRow = push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Total current liabilities',
    notes: '',
    col3: `=SUM(D${curLiabStart}:D${curLiabEnd})+D${heldForSaleLiabRow}`,
    col4: `=SUM(E${curLiabStart}:E${curLiabEnd})+E${heldForSaleLiabRow}`,
  });

  push({ kind: 'section', aasbRef: 'AASB 1060:37', label: 'Non-current liabilities', notes: '', col3: '', col4: '' });
  const nonCurLiabStart = push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Lease liabilities', notes: '23', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Borrowings', notes: '24', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(l)', label: 'Other financial liabilities', notes: '25', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(o)', label: 'Provisions', notes: '26', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(n)', label: 'Deferred tax liabilities', notes: '27', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:36\nAASB 120:24', label: 'Deferred government grants', notes: '28', col3: 0, col4: 0 });
  const nonCurLiabEnd = push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Other liabilities', notes: '29', col3: 0, col4: 0 });

  const totalNonCurLiabRow = push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Total non-current liabilities',
    notes: '',
    col3: `=SUM(D${nonCurLiabStart}:D${nonCurLiabEnd})`,
    col4: `=SUM(E${nonCurLiabStart}:E${nonCurLiabEnd})`,
  });

  const totalLiabRow = push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Total liabilities',
    notes: '',
    col3: `=D${totalCurLiabRow}+D${totalNonCurLiabRow}`,
    col4: `=E${totalCurLiabRow}+E${totalNonCurLiabRow}`,
  });

  push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Net assets',
    notes: '',
    col3: `=D${totalAssetsRow}-D${totalLiabRow}`,
    col4: `=E${totalAssetsRow}-E${totalLiabRow}`,
  });

  push({ kind: 'section', aasbRef: '', label: 'Equity', notes: '', col3: '', col4: '' });
  const equityStart = push({ kind: 'item', aasbRef: 'AASB 1060:44(f)', label: 'Issued capital', notes: '30', col3: 0, col4: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:44(f)', label: 'Reserves', notes: '31', col3: 0, col4: 0 });
  const equityEnd = push({ kind: 'item', aasbRef: 'AASB 1060:44(f)', label: 'Retained earnings', notes: '', col3: 0, col4: 0 });

  const equityParentRow = push({
    kind: 'subtotal',
    aasbRef: 'AASB 1060:35(q)',
    label: 'Equity attributable to owners of the parent entity',
    notes: '',
    col3: `=SUM(D${equityStart}:D${equityEnd})`,
    col4: `=SUM(E${equityStart}:E${equityEnd})`,
  });

  const nciRow = push({
    kind: 'item',
    aasbRef: 'AASB 1060:35(p)',
    label: 'Non-controlling interests',
    notes: '',
    col3: 0,
    col4: 0,
  });

  push({
    kind: 'total',
    aasbRef: '',
    label: 'Total equity',
    notes: '',
    col3: `=D${equityParentRow}+D${nciRow}`,
    col4: `=E${equityParentRow}+E${nciRow}`,
  });

  return rows;
}

function buildChangesInEquityRows(yearEnded: number): StatementRowDef[] {
  const yMinus2 = yearEnded - 2;
  const yMinus1 = yearEnded - 1;
  const yCurrent = yearEnded;

  const r1 = (idx: number) => idx + 1;
  const rows: StatementRowDef[] = [];
  const push = (row: StatementRowDef): number => {
    rows.push(row);
    return r1(rows.length - 1);
  };

  const rowTotalFormula = (r: number) => `=SUM(D${r}:F${r})`;

  // --- Comparative Period 1 ---
  const open1Row = push({
    kind: 'opening',
    aasbRef: 'AASB1060(61)(c)',
    label: `Balance at 1 July ${yMinus2}`,
    notes: '5-7',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[open1Row - 1].col6 = rowTotalFormula(open1Row);

  const profit1Row = push({
    kind: 'item',
    aasbRef: 'AASB1060(61)(c)(i)',
    label: 'Profit for the period',
    notes: '',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[profit1Row - 1].col6 = rowTotalFormula(profit1Row);

  const oci1Row = push({
    kind: 'item',
    aasbRef: 'AASB1060(61)(c)(ii)',
    label: 'Other comprehensive income for the period',
    notes: '',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[oci1Row - 1].col6 = rowTotalFormula(oci1Row);

  const tci1Row = push({
    kind: 'subtotal',
    aasbRef: 'AASB1060(61)(a)',
    label: 'Total comprehensive income for the period',
    notes: '',
    col3: `=D${profit1Row}+D${oci1Row}`,
    col4: `=E${profit1Row}+E${oci1Row}`,
    col5: `=F${profit1Row}+F${oci1Row}`,
    col6: '',
  });
  rows[tci1Row - 1].col6 = rowTotalFormula(tci1Row);

  const hedgeTransfer1Row = push({
    kind: 'item',
    aasbRef: '',
    label: 'Deferred hedging gains and losses and costs of hedging transferred to the carrying value of inventory purchased during the year (net of tax)',
    notes: '',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[hedgeTransfer1Row - 1].col6 = rowTotalFormula(hedgeTransfer1Row);

  push({
    kind: 'section',
    aasbRef: 'AASB1060(61)(c)(iii)',
    label: 'Transactions with owners in their capacity as owners',
    notes: '',
    col3: '',
    col4: '',
    col5: '',
    col6: '',
  });

  const div1Row = push({
    kind: 'item',
    aasbRef: '',
    label: 'Dividends provided for or paid',
    notes: '8(c)',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[div1Row - 1].col6 = rowTotalFormula(div1Row);

  const close1Row = push({
    kind: 'balance',
    aasbRef: 'AASB1060(61)(c)',
    label: `Balance at 30 June ${yMinus1}`,
    notes: '',
    col3: `=D${open1Row}+D${tci1Row}+D${hedgeTransfer1Row}+D${div1Row}`,
    col4: `=E${open1Row}+E${tci1Row}+E${hedgeTransfer1Row}+E${div1Row}`,
    col5: `=F${open1Row}+F${tci1Row}+F${hedgeTransfer1Row}+F${div1Row}`,
    col6: '',
  });
  rows[close1Row - 1].col6 = rowTotalFormula(close1Row);

  // --- Comparative Period 2 (Reporting Period) ---
  const profit2Row = push({
    kind: 'item',
    aasbRef: 'AASB1060(61)(c)(i)',
    label: 'Profit for the period',
    notes: '',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[profit2Row - 1].col6 = rowTotalFormula(profit2Row);

  const oci2Row = push({
    kind: 'item',
    aasbRef: 'AASB1060(61)(c)(ii)',
    label: 'Other comprehensive income',
    notes: '',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[oci2Row - 1].col6 = rowTotalFormula(oci2Row);

  const tci2Row = push({
    kind: 'subtotal',
    aasbRef: 'AASB1060(61)(a)',
    label: 'Total comprehensive income for the period',
    notes: '',
    col3: `=D${profit2Row}+D${oci2Row}`,
    col4: `=E${profit2Row}+E${oci2Row}`,
    col5: `=F${profit2Row}+F${oci2Row}`,
    col6: '',
  });
  rows[tci2Row - 1].col6 = rowTotalFormula(tci2Row);

  const hedgeTransfer2Row = push({
    kind: 'item',
    aasbRef: '',
    label: 'Deferred hedging gains and losses and costs of hedging transferred to the carrying value of inventory purchased during the year (net of tax)',
    notes: '',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[hedgeTransfer2Row - 1].col6 = rowTotalFormula(hedgeTransfer2Row);

  push({
    kind: 'section',
    aasbRef: 'AASB1060(61)(c)(iii)',
    label: 'Transactions with owners in their capacity as owners',
    notes: '',
    col3: '',
    col4: '',
    col5: '',
    col6: '',
  });

  const contrib2Row = push({
    kind: 'item',
    aasbRef: '',
    label: 'Contributions of equity, net of transaction costs and tax',
    notes: '8(a)',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[contrib2Row - 1].col6 = rowTotalFormula(contrib2Row);

  const shareIssue2Row = push({
    kind: 'item',
    aasbRef: '',
    label: 'Issue of ordinary shares as consideration for a business combination, net of transaction costs and tax',
    notes: '8(a),10',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[shareIssue2Row - 1].col6 = rowTotalFormula(shareIssue2Row);

  const div2Row = push({
    kind: 'item',
    aasbRef: '',
    label: 'Dividends provided for or paid',
    notes: '8(c)',
    col3: 0,
    col4: 0,
    col5: 0,
    col6: '',
  });
  rows[div2Row - 1].col6 = rowTotalFormula(div2Row);

  const ownerTotal2Row = push({
    kind: 'subtotal',
    aasbRef: '',
    label: '',
    notes: '',
    col3: `=D${contrib2Row}+D${shareIssue2Row}+D${div2Row}`,
    col4: `=E${contrib2Row}+E${shareIssue2Row}+E${div2Row}`,
    col5: `=F${contrib2Row}+F${shareIssue2Row}+F${div2Row}`,
    col6: '',
  });
  rows[ownerTotal2Row - 1].col6 = rowTotalFormula(ownerTotal2Row);

  const close2Row = push({
    kind: 'total',
    aasbRef: 'AASB1060(61)(c)',
    label: `Balance at 30 June ${yCurrent}`,
    notes: '',
    col3: `=D${close1Row}+D${tci2Row}+D${hedgeTransfer2Row}+D${ownerTotal2Row}`,
    col4: `=E${close1Row}+E${tci2Row}+E${hedgeTransfer2Row}+E${ownerTotal2Row}`,
    col5: `=F${close1Row}+F${tci2Row}+F${hedgeTransfer2Row}+F${ownerTotal2Row}`,
    col6: '',
  });
  rows[close2Row - 1].col6 = rowTotalFormula(close2Row);

  return rows;
}

const FINANCIAL_POSITION_ROWS: StatementRowDef[] = buildFinancialPositionRows();

@Component({
  selector: 'aasb-financial-statement',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [HotTableComponent, HotTableModule],
  template: `
    <hot-table [data]="sheetData()" [settings]="gridSettings()" />
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    /* AASB reference styling (green text matching source) */
    :host ::ng-deep .fs-aasb {
      color: #2e7d32;
      font-size: 12px;
    }

    /* Section, opening balance, balance & subtotal rows */
    :host ::ng-deep .fs-section {
      font-weight: 600;
    }

    :host ::ng-deep .fs-opening {
      font-weight: 700;
    }

    :host ::ng-deep .fs-balance {
      font-weight: 700;
    }

    :host ::ng-deep .fs-subtotal {
      font-weight: 600;
      font-style: italic;
    }

    :host ::ng-deep .fs-total {
      font-weight: 700;
      text-transform: uppercase;
    }

    /* Single & double accounting underlines on numeric columns */
    :host ::ng-deep .fs-underline-single {
      border-bottom: 1px solid currentColor;
    }

    :host ::ng-deep .fs-underline-double {
      border-bottom: 3px double currentColor;
    }
  `,
})
export class AasbFinancialStatement {

  readonly statementType = input<StatementType>('Statement of Profit or Loss');
  readonly yearEnded = input<number>(2026);
  readonly hideSource = input<boolean>(false);
  readonly hideNotes = input<boolean>(false);

  private readonly isChangesInEquity = computed<boolean>(
    () => this.statementType() === 'Statement of Changes in Equity'
  );

  private readonly priorYearEnded = computed<number>(() => this.yearEnded() - 1);

  private readonly currentYearHeader = computed<string>(
    () => `Year ended<br>30/6/${this.yearEnded()}<br>$'000`
  );

  private readonly priorYearHeader = computed<string>(
    () => `Year ended<br>30/6/${this.priorYearEnded()}<br>$'000<br>(restated*)`
  );

  private readonly activeRowDefs = computed<StatementRowDef[] | null>(() => {
    switch (this.statementType()) {
      case 'Statement of Profit or Loss':
        return PROFIT_OR_LOSS_ROWS;
      case 'Statement of Financial Position':
        return FINANCIAL_POSITION_ROWS;
      case 'Statement of Changes in Equity':
        return buildChangesInEquityRows(this.yearEnded());
      default:
        return null;
    }
  });

  readonly sheetData = computed<(string | number)[][]>(() => {
    const rows = this.activeRowDefs();
    if (!rows) {
      return [
        [
          'AASB Ref',
          'Line Item',
          'Notes',
          `Year ended 30/6/${this.yearEnded()} ($'000)`,
          `Year ended 30/6/${this.priorYearEnded()} ($'000) (restated*)`,
        ],
        ['', `${this.statementType()} template pending`, '', 0, 0],
      ];
    }

    if (this.isChangesInEquity()) {
      return rows.map((r) => [
        r.aasbRef,
        r.label,
        r.notes,
        r.col3,
        r.col4,
        r.col5 ?? 0,
        r.col6 ?? 0,
      ]);
    }

    return rows.map((r) => [
      r.aasbRef,
      r.label,
      r.notes,
      r.col3,
      r.col4,
    ]);
  });

  private readonly hiddenColumnIndices = computed<number[]>(() => {
    const hidden: number[] = [];
    if (this.hideSource()) hidden.push(0);
    if (this.hideNotes()) hidden.push(2);
    return hidden;
  });

  private readonly baseColWidths = computed<number[]>(() =>
    getBaseColumnWidths(this.statementType())
  );

  readonly effectiveColWidths = computed<number[]>(() =>
    this.baseColWidths().map((w, idx) =>
      this.hiddenColumnIndices().includes(idx) ? 0 : w
    )
  );

  readonly gridContentWidth = computed<number>(() =>
    this.effectiveColWidths().reduce((sum, w) => sum + w, 0)
  );

  readonly gridSettings = computed<GridSettings>(() => {
    const rows = this.activeRowDefs();
    if (!rows) {
      return {
        rowHeaders: true,
        colHeaders: true,
        height: 'auto',
        autoWrapRow: true,
        autoWrapCol: true,
        licenseKey: 'non-commercial-and-evaluation',
      };
    }

    const rowMetaByIndex = new Map<number, RowKind>(
      rows.map((row, idx) => [idx, row.kind])
    );

    const changesInEquity = this.isChangesInEquity();

    const colHeaders = changesInEquity
      ? [
        'Source',
        '',
        'Notes',
        "Share<br>capital<br>$'000",
        "Hedging<br>reserve<br>$'000",
        "Retained<br>earnings<br>$'000",
        "Total<br>equity<br>$'000",
      ]
      : [
        'Source',
        '',
        'Notes',
        this.currentYearHeader(),
        this.priorYearHeader(),
      ];

    const numericCol = createNumericColumn();

    const columns: ColumnDef[] = changesInEquity
      ? [
        { type: 'text', className: 'htLeft fs-aasb', readOnly: true },
        { type: 'text', className: 'htLeft', readOnly: true },
        { type: 'text', className: 'htCenter', readOnly: true },
        numericCol,
        numericCol,
        numericCol,
        numericCol,
      ]
      : [
        { type: 'text', className: 'htLeft fs-aasb', readOnly: true },
        { type: 'text', className: 'htLeft', readOnly: true },
        { type: 'text', className: 'htCenter', readOnly: true },
        numericCol,
        numericCol,
      ];

    const firstAmountCol = 3;
    const lastAmountCol = changesInEquity ? 6 : 4;

    return {
      colHeaders,
      rowHeaders: false,
      height: 'auto',
      autoWrapRow: true,
      autoWrapCol: true,
      formulas: {
        engine: HyperFormula,
      },
      hiddenColumns: {
        columns: this.hiddenColumnIndices(),
      },
      autoColumnSize: true,
      colWidths: this.effectiveColWidths(),
      columns,
      cells: (row: number, col: number) => {
        const kind = rowMetaByIndex.get(row);
        const classes: string[] = [];

        if (col === 1) {
          if (kind === 'section') classes.push('fs-section');
          if (kind === 'opening') classes.push('fs-opening');
          if (kind === 'balance') classes.push('fs-balance');
          if (kind === 'subtotal') classes.push('fs-subtotal');
          if (kind === 'total') classes.push('fs-total');
        }

        const isAmountCol = col >= firstAmountCol && col <= lastAmountCol;
        if (isAmountCol) {
          if (kind === 'opening') classes.push('fs-opening');
          if (kind === 'balance') classes.push('fs-balance', 'fs-underline-double');
          if (kind === 'subtotal') classes.push('fs-subtotal', 'fs-underline-single');
          if (kind === 'total') classes.push('fs-total', 'fs-underline-double');
        }

        const isSummaryOrSectionRow =
          kind === 'section' ||
          kind === 'opening' ||
          kind === 'balance' ||
          kind === 'subtotal' ||
          kind === 'total';
        const cellProps: { className?: string; readOnly?: boolean } = {};

        if (classes.length) {
          cellProps.className = classes.join(' ');
        }

        if (isAmountCol && isSummaryOrSectionRow) {
          cellProps.readOnly = true;
        }

        return cellProps;
      },
      licenseKey: 'non-commercial-and-evaluation',
    };
  });
}
