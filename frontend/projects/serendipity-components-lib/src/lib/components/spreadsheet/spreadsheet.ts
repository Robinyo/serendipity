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

interface ProfitOrLossRowDef {
  kind: RowKind;
  aasbRef: string;
  label: string;
  notes: string;
  currentYearVal: number | string;
  priorYearVal: number | string;
}

const PROFIT_OR_LOSS_ROWS: ProfitOrLossRowDef[] = [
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

  readonly sheetData = computed<(string | number)[][]>(() => {
    switch (this.statementType()) {
      case 'Statement of Profit or Loss':
        return PROFIT_OR_LOSS_ROWS.map((r) => [
          r.aasbRef,
          r.label,
          r.notes,
          r.currentYearVal,
          r.priorYearVal,
        ]);
      default:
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
  });

  private readonly hiddenColumnIndices = computed<number[]>(() => {
    const hidden: number[] = [];
    if (this.hideSource()) hidden.push(0);
    if (this.hideNotes()) hidden.push(2);
    return hidden;
  });

  // private readonly baseColWidths = [140, 360, 70, 145, 155];
  private readonly baseColWidths = [0, 360, 0, 145, 155];

  readonly effectiveColWidths = computed<number[]>(() =>
    this.baseColWidths.map((w, idx) =>
      this.hiddenColumnIndices().includes(idx) ? 0 : w
    )
  );

  readonly gridContentWidth = computed<number>(() =>
    this.effectiveColWidths().reduce((sum, w) => sum + w, 0)
  );

  readonly gridSettings = computed<GridSettings>(() => {
    if (this.statementType() !== 'Statement of Profit or Loss') {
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
      PROFIT_OR_LOSS_ROWS.map((row, idx) => [idx, row.kind])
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
        { type: 'text', className: 'htLeft fs-aasb' },
        { type: 'text', className: 'htLeft' },
        { type: 'text', className: 'htCenter' },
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

        const isFormulaOrSummaryRow = kind === 'section' || kind === 'subtotal' || kind === 'total';
        return {
          className: classes.length ? classes.join(' ') : undefined,
          readOnly: isAmountCol && isFormulaOrSummaryRow,
        };
      },
      licenseKey: 'non-commercial-and-evaluation',
    };
  });
}
