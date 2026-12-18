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

type RowKind = 'section' | 'item' | 'subtotal' | 'total';

interface StatementRowDef {
  kind: RowKind;
  aasbRef: string;
  label: string;
  notes: string;
  currentYearVal: number | string;
  priorYearVal: number | string;
}

const PROFIT_OR_LOSS_ROWS: StatementRowDef[] = [
  { kind: 'section', aasbRef: '', label: 'Continuing operations', notes: '', currentYearVal: '', priorYearVal: '' },
  { kind: 'item', aasbRef: 'AASB 1060:52(a)', label: 'Revenue', notes: '4', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'item', aasbRef: '', label: 'Investment income', notes: '5', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'item', aasbRef: '', label: 'Other gains and losses', notes: '6', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:52(c)', label: 'Share of profits of associates and joint ventures', notes: '', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Changes in inventories of finished goods and work in progress', notes: '', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Raw materials and consumables used', notes: '', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Depreciation and amortisation expenses', notes: '', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Employee benefits expense', notes: '', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:52(b)', label: 'Finance costs', notes: '5', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Consulting expense', notes: '', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'item', aasbRef: 'AASB 1060:58(a)', label: 'Other expenses', notes: '', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'subtotal', aasbRef: '', label: 'Profit before tax', notes: '', currentYearVal: '=SUM(D2:D12)', priorYearVal: '=SUM(E2:E12)' },
  { kind: 'item', aasbRef: 'AASB 1060:52(d)\nAASB 112:77', label: 'Income tax expense', notes: '7', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'subtotal', aasbRef: '', label: 'Profit for the year from continuing operations', notes: '', currentYearVal: '=D13-D14', priorYearVal: '=E13-E14' },
  { kind: 'section', aasbRef: 'AASB 5:33A', label: 'Discontinued operations', notes: '', currentYearVal: '', priorYearVal: '' },
  { kind: 'item', aasbRef: 'AASB 1060:52(e)', label: 'Profit (loss) for the year from discontinued operations', notes: '8', currentYearVal: 0, priorYearVal: 0 },
  { kind: 'total', aasbRef: 'AASB 1060:52(f)', label: 'PROFIT (LOSS) FOR THE YEAR', notes: '', currentYearVal: '=D15+D17', priorYearVal: '=E15+E17' },
];

function buildFinancialPositionRows(): StatementRowDef[] {
  // Helper for 1-based spreadsheet row numbers (array index + 1)
  const r1 = (idx: number) => idx + 1;

  const rows: StatementRowDef[] = [];
  const push = (row: StatementRowDef): number => {
    rows.push(row);
    return r1(rows.length - 1);
  };

  // Assets
  push({ kind: 'section', aasbRef: '', label: 'Assets', notes: '', currentYearVal: '', priorYearVal: '' });
  push({ kind: 'section', aasbRef: 'AASB 1060:37', label: 'Current assets', notes: '', currentYearVal: '', priorYearVal: '' });

  const curAssetStart = push({ kind: 'item', aasbRef: 'AASB 1060:35(a)', label: 'Cash and bank balances', notes: '28', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(b)', label: 'Trade and other receivables', notes: '9', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: '', label: 'Finance lease receivables', notes: '10', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(c)', label: 'Other financial assets', notes: '11', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(d)', label: 'Inventories', notes: '12', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(m)', label: 'Current tax assets', notes: '', currentYearVal: 0, priorYearVal: 0 });
  const curAssetEnd = push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Other assets', notes: '21', currentYearVal: 0, priorYearVal: 0 });
  const heldForSaleAssetRow = push({ kind: 'item', aasbRef: 'AASB 1060:35(r)\nAASB 5:38', label: 'Assets classified as held for sale', notes: '8', currentYearVal: 0, priorYearVal: 0 });

  const totalCurAssetsRow = push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Total current assets',
    notes: '',
    currentYearVal: `=SUM(D${curAssetStart}:D${curAssetEnd})+D${heldForSaleAssetRow}`,
    priorYearVal: `=SUM(E${curAssetStart}:E${curAssetEnd})+E${heldForSaleAssetRow}`,
  });

  push({ kind: 'section', aasbRef: 'AASB 1060:37', label: 'Non-current assets', notes: '', currentYearVal: '', priorYearVal: '' });
  const nonCurAssetStart = push({ kind: 'item', aasbRef: 'AASB 1060:35(c), 36', label: 'Finance lease receivables', notes: '10', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(c)', label: 'Other financial assets', notes: '11', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(i)', label: 'Investments in associates', notes: '13', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(j)', label: 'Investments in joint ventures', notes: '14', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(e)', label: 'Property, plant and equipment', notes: '15', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(f)', label: 'Investment property', notes: '16', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 16:47', label: 'Right-of-use assets', notes: '17', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(h)', label: 'Biological assets', notes: '18', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: '', label: 'Goodwill', notes: '19', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(g)', label: 'Other intangible assets', notes: '20', currentYearVal: 0, priorYearVal: 0 });
  const nonCurAssetEnd = push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Other assets', notes: '21', currentYearVal: 0, priorYearVal: 0 });

  const totalNonCurAssetsRow = push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Total non-current assets',
    notes: '',
    currentYearVal: `=SUM(D${nonCurAssetStart}:D${nonCurAssetEnd})`,
    priorYearVal: `=SUM(E${nonCurAssetStart}:E${nonCurAssetEnd})`,
  });

  const totalAssetsRow = push({
    kind: 'total',
    aasbRef: '',
    label: 'Total assets',
    notes: '',
    currentYearVal: `=D${totalCurAssetsRow}+D${totalNonCurAssetsRow}`,
    priorYearVal: `=E${totalCurAssetsRow}+E${totalNonCurAssetsRow}`,
  });

  // Liabilities
  push({ kind: 'section', aasbRef: '', label: 'Liabilities', notes: '', currentYearVal: '', priorYearVal: '' });
  push({ kind: 'section', aasbRef: 'AASB 1060:37', label: 'Current liabilities', notes: '', currentYearVal: '', priorYearVal: '' });

  const curLiabStart = push({ kind: 'item', aasbRef: 'AASB 1060:35(k)', label: 'Trade and other payables', notes: '22', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Lease liabilities', notes: '23', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Other borrowings', notes: '24', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(l)', label: 'Other financial liabilities', notes: '25', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(o)', label: 'Provisions', notes: '26', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Deferred government grants', notes: '28', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(m)', label: 'Current tax liabilities', notes: '', currentYearVal: 0, priorYearVal: 0 });
  const curLiabEnd = push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Other liabilities', notes: '29', currentYearVal: 0, priorYearVal: 0 });
  const heldForSaleLiabRow = push({ kind: 'item', aasbRef: 'AASB 1060:35(s)\nAASB 5:38', label: 'Liabilities directly associated with assets classified as held for sale', notes: '8', currentYearVal: 0, priorYearVal: 0 });

  const totalCurLiabRow = push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Total current liabilities',
    notes: '',
    currentYearVal: `=SUM(D${curLiabStart}:D${curLiabEnd})+D${heldForSaleLiabRow}`,
    priorYearVal: `=SUM(E${curLiabStart}:E${curLiabEnd})+E${heldForSaleLiabRow}`,
  });

  push({ kind: 'section', aasbRef: 'AASB 1060:37', label: 'Non-current liabilities', notes: '', currentYearVal: '', priorYearVal: '' });
  const nonCurLiabStart = push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Lease liabilities', notes: '23', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Borrowings', notes: '24', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(l)', label: 'Other financial liabilities', notes: '25', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(o)', label: 'Provisions', notes: '26', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:35(n)', label: 'Deferred tax liabilities', notes: '27', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:36\nAASB 120:24', label: 'Deferred government grants', notes: '28', currentYearVal: 0, priorYearVal: 0 });
  const nonCurLiabEnd = push({ kind: 'item', aasbRef: 'AASB 1060:36', label: 'Other liabilities', notes: '29', currentYearVal: 0, priorYearVal: 0 });

  const totalNonCurLiabRow = push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Total non-current liabilities',
    notes: '',
    currentYearVal: `=SUM(D${nonCurLiabStart}:D${nonCurLiabEnd})`,
    priorYearVal: `=SUM(E${nonCurLiabStart}:E${nonCurLiabEnd})`,
  });

  const totalLiabRow = push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Total liabilities',
    notes: '',
    currentYearVal: `=D${totalCurLiabRow}+D${totalNonCurLiabRow}`,
    priorYearVal: `=E${totalCurLiabRow}+E${totalNonCurLiabRow}`,
  });

  push({
    kind: 'subtotal',
    aasbRef: '',
    label: 'Net assets',
    notes: '',
    currentYearVal: `=D${totalAssetsRow}-D${totalLiabRow}`,
    priorYearVal: `=E${totalAssetsRow}-E${totalLiabRow}`,
  });

  // Equity
  push({ kind: 'section', aasbRef: '', label: 'Equity', notes: '', currentYearVal: '', priorYearVal: '' });
  const equityStart = push({ kind: 'item', aasbRef: 'AASB 1060:44(f)', label: 'Issued capital', notes: '30', currentYearVal: 0, priorYearVal: 0 });
  push({ kind: 'item', aasbRef: 'AASB 1060:44(f)', label: 'Reserves', notes: '31', currentYearVal: 0, priorYearVal: 0 });
  const equityEnd = push({ kind: 'item', aasbRef: 'AASB 1060:44(f)', label: 'Retained earnings', notes: '', currentYearVal: 0, priorYearVal: 0 });

  const equityParentRow = push({
    kind: 'subtotal',
    aasbRef: 'AASB 1060:35(q)',
    label: 'Equity attributable to owners of the parent entity',
    notes: '',
    currentYearVal: `=SUM(D${equityStart}:D${equityEnd})`,
    priorYearVal: `=SUM(E${equityStart}:E${equityEnd})`,
  });

  const nciRow = push({
    kind: 'item',
    aasbRef: 'AASB 1060:35(p)',
    label: 'Non-controlling interests',
    notes: '',
    currentYearVal: 0,
    priorYearVal: 0,
  });

  push({
    kind: 'total',
    aasbRef: '',
    label: 'Total equity',
    notes: '',
    currentYearVal: `=D${equityParentRow}+D${nciRow}`,
    priorYearVal: `=E${equityParentRow}+E${nciRow}`,
  });

  return rows;
}

const FINANCIAL_POSITION_ROWS: StatementRowDef[] = buildFinancialPositionRows();

@Component({
  selector: 'spreadsheet',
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

    /* Section & subtotal rows */
    :host ::ng-deep .fs-section {
      font-weight: 600;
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
export class Spreadsheet {
  readonly statementType = input<StatementType>('Statement of Profit or Loss');
  readonly yearEnded = input<number>(2026);
  readonly hideSource = input<boolean>(false);
  readonly hideNotes = input<boolean>(false);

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

    return rows.map((r) => [
      r.aasbRef,
      r.label,
      r.notes,
      r.currentYearVal,
      r.priorYearVal,
    ]);
  });

  private readonly hiddenColumnIndices = computed<number[]>(() => {
    const hidden: number[] = [];
    if (this.hideSource()) hidden.push(0);
    if (this.hideNotes()) hidden.push(2);
    return hidden;
  });

  private readonly baseColWidths = [0, 460, 0, 145, 155];

  readonly effectiveColWidths = computed<number[]>(() =>
    this.baseColWidths.map((w, idx) =>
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

    return {
      colHeaders: [
        'Source',
        '',
        'Notes',
        this.currentYearHeader(),
        this.priorYearHeader(),
      ],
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
      columns: [
        { type: 'text', className: 'htLeft fs-aasb', readOnly: true },
        { type: 'text', className: 'htLeft', readOnly: true },
        { type: 'text', className: 'htCenter', readOnly: true },
        { type: 'numeric', className: 'htRight', numericFormat: { pattern: '(0,0)' } },
        { type: 'numeric', className: 'htRight', numericFormat: { pattern: '(0,0)' } },
      ],
      cells: (row: number, col: number) => {
        const kind = rowMetaByIndex.get(row);
        const classes: string[] = [];

        if (col === 1) {
          if (kind === 'section') classes.push('fs-section');
          if (kind === 'subtotal') classes.push('fs-subtotal');
          if (kind === 'total') classes.push('fs-total');
        }

        const isAmountCol = col === 3 || col === 4;
        if (isAmountCol) {
          if (kind === 'subtotal') classes.push('fs-subtotal', 'fs-underline-single');
          if (kind === 'total') classes.push('fs-total', 'fs-underline-double');
        }

        const isSummaryOrSectionRow = kind === 'section' || kind === 'subtotal' || kind === 'total';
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
