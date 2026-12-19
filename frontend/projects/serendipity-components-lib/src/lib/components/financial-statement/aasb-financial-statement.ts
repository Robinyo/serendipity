import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
} from '@angular/core';
import {
  GridSettings,
  HotTableComponent,
  HotTableModule,
} from '@handsontable/angular-wrapper';
import Handsontable from 'handsontable';
import { HyperFormula } from 'hyperformula';
import {
  aasbNumericRenderer,
  type CellPropsWithDirection,
  createNumericColumn,
} from './aasb-numeric.renderer';
import {
  type ColumnDef,
  getBaseColumnWidths,
  type RowDirection,
  type RowKind,
  type StatementRowDef,
  type StatementType,
} from './statement-types';
import {
  applyCashFlowsFormulas,
  buildCashFlowsRows,
} from './templates/cash-flows.template';
import { buildChangesInEquityRows } from './templates/changes-in-equity.template';
import { buildFinancialPositionRows } from './templates/financial-position.template';
import {
  applyProfitOrLossFormulas,
  createInitialProfitOrLossRows,
  insertProfitOrLossLineItem,
} from './templates/profit-or-loss.template';

export { getBaseColumnWidths } from './statement-types';
export type { RowDirection, StatementRowDef, StatementType } from './statement-types';

@Component({
  selector: 'aasb-financial-statement',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [HotTableComponent, HotTableModule],
  template: `
    <hot-table
      [data]="sheetData()"
      [settings]="gridSettings()"
    />
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    :host ::ng-deep .fs-aasb {
      color: #2e7d32;
      font-size: 12px;
    }

    :host ::ng-deep .fs-section {
      font-weight: 600;
    }

    :host ::ng-deep .fs-opening,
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

    :host ::ng-deep .fs-underline-single {
      border-bottom: 1px solid currentColor;
    }

    :host ::ng-deep .fs-underline-double {
      border-bottom: 3px double currentColor;
    }

    :host ::ng-deep .handsontable td.htRight,
    :host ::ng-deep .handsontable td.fs-subtotal.htRight,
    :host ::ng-deep .handsontable td.fs-total.htRight,
    :host ::ng-deep .handsontable td.fs-balance.htRight {
      text-align: right;
    }
  `,
})
export class AasbFinancialStatement {
  readonly statementType = input<StatementType>('Statement of Profit or Loss');
  readonly yearEnded = input<number>(2026);
  readonly hideSource = input<boolean>(false);
  readonly hideNotes = input<boolean>(false);

  private readonly rows = signal<StatementRowDef[]>(
    this.buildRowsFor(this.statementType(), this.yearEnded())
  );

  constructor() {
    effect(() => {
      const nextRows = this.buildRowsFor(this.statementType(), this.yearEnded());
      this.rows.set(nextRows);
    });
  }

  private readonly isChangesInEquity = computed<boolean>(
    () => this.statementType() === 'Statement of Changes in Equity'
  );

  private readonly isProfitOrLoss = computed<boolean>(
    () => this.statementType() === 'Statement of Profit or Loss'
  );

  private readonly isCashFlows = computed<boolean>(
    () => this.statementType() === 'Statement of Cash Flows'
  );

  private readonly priorYearEnded = computed<number>(() => this.yearEnded() - 1);

  private readonly currentYearHeader = computed<string>(
    () => `Year ended<br>30/6/${this.yearEnded()}<br>$'000`
  );

  private readonly priorYearHeader = computed<string>(
    () => `Year ended<br>30/6/${this.priorYearEnded()}<br>$'000<br>(restated*)`
  );

  private readonly activeRowDefs = computed<StatementRowDef[] | null>(() => {
    const currentRows = this.rows();
    if (!currentRows.length) return null;
    switch (this.statementType()) {
      case 'Statement of Profit or Loss':
        return applyProfitOrLossFormulas(currentRows);
      case 'Statement of Cash Flows':
        return applyCashFlowsFormulas(currentRows);
      default:
        return currentRows;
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

    return rows.map((r) => [r.aasbRef, r.label, r.notes, r.col3, r.col4]);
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

    const rowMetaByIndex = new Map<
      number,
      { kind: RowKind; direction: RowDirection }
    >(rows.map((row, idx) => [idx, { kind: row.kind, direction: row.direction }]));

    const changesInEquity = this.isChangesInEquity();
    const profitOrLoss = this.isProfitOrLoss();
    const cashFlows = this.isCashFlows();

    const colHeaders = changesInEquity
      ? [
        'Source',
        '',
        'Notes',
        "Share<br>capital<br>$'000",
        "Hedging<br>reserve<br>$'000",
        "Retained<br>earnings<br>$'000",
        "Total equity<br>$'000",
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
        const meta = rowMetaByIndex.get(row);
        const kind = meta?.kind;
        const direction = meta?.direction ?? 'neutral';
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
          classes.push('htRight');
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

        const cellProps: Partial<CellPropsWithDirection> = {};

        if (classes.length) {
          cellProps.className = classes.join(' ');
        }

        if (isAmountCol && isSummaryOrSectionRow) {
          cellProps.readOnly = true;
        }

        if (isAmountCol) {
          cellProps.renderer =
            aasbNumericRenderer as unknown as Handsontable.CellProperties['renderer'];
          cellProps.aasbRowKind = kind;
          cellProps.aasbDirection =
            profitOrLoss || cashFlows ? direction : 'neutral';
        }

        return cellProps as Handsontable.CellProperties;
      },
      afterChange: (
        changes: Handsontable.CellChange[] | null,
        source: Handsontable.ChangeSource
      ) => {
        this.onAfterChange([changes, source]);
      },
      licenseKey: 'non-commercial-and-evaluation',
    };
  });

  public addProfitOrLossLineItem(
    direction: Extract<RowDirection, 'inflow' | 'outflow'>,
    label: string,
    aasbRef = '',
    notes = ''
  ): void {
    if (!this.isProfitOrLoss()) return;
    this.rows.update((current) =>
      insertProfitOrLossLineItem(current, direction, label, aasbRef, notes)
    );
  }

  public deleteLineItem(rowId: string): void {
    if (rowId === 'tax') return;
    this.rows.update((current) =>
      current.filter((r) => !(r.id === rowId && r.kind === 'item'))
    );
  }

  protected onAfterChange(event: unknown): void {
    const args = Array.isArray(event) ? event : [event];
    const changes = args[0] as Handsontable.CellChange[] | null | undefined;
    const source = args[1] as string | undefined;

    if (!changes || source === 'loadData') return;

    this.rows.update((current) => {
      const next = [...current];
      let mutated = false;

      for (const [rowIdx, col, , newVal] of changes) {
        const row = next[rowIdx];
        if (!row || row.kind !== 'item') continue;

        if (col === 3 || col === 4 || col === 5 || col === 6) {
          const parsed =
            typeof newVal === 'number'
              ? newVal
              : newVal === '' || newVal === null || newVal === undefined
                ? 0
                : Number(String(newVal).replace(/,/g, '').trim());
          const normalized = Number.isNaN(parsed) ? 0 : Math.abs(parsed);

          if (col === 3 && row.col3 !== normalized) {
            next[rowIdx] = { ...row, col3: normalized };
            mutated = true;
          } else if (col === 4 && row.col4 !== normalized) {
            next[rowIdx] = { ...row, col4: normalized };
            mutated = true;
          } else if (col === 5 && row.col5 !== normalized) {
            next[rowIdx] = { ...row, col5: normalized };
            mutated = true;
          } else if (col === 6 && row.col6 !== normalized) {
            next[rowIdx] = { ...row, col6: normalized };
            mutated = true;
          }
        }
      }

      return mutated ? next : current;
    });
  }

  private buildRowsFor(
    statementType: StatementType,
    yearEnded: number
  ): StatementRowDef[] {
    switch (statementType) {
      case 'Statement of Profit or Loss':
        return createInitialProfitOrLossRows();
      case 'Statement of Financial Position':
        return buildFinancialPositionRows();
      case 'Statement of Changes in Equity':
        return buildChangesInEquityRows(yearEnded);
      case 'Statement of Cash Flows':
        return buildCashFlowsRows();
      default:
        return [];
    }
  }
}
