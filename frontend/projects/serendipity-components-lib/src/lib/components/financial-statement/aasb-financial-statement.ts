import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  ViewChild,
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
  AMOUNT_COL_INDEX_TO_KEY,
  type AmountColumnKey,
  type ColumnDef,
  getBaseColumnWidths,
  getRowColumnDirection,
  type RowDirection,
  type RowKind,
  type StatementRowDef,
  type StatementTemplateId,
  type StatementType,
} from './statement-types';
import { resolveTemplateEntry } from './templates/template-registry';

export { getBaseColumnWidths } from './statement-types';
export type {
  AmountColumnKey,
  RowDirection,
  StatementRowDef,
  StatementTemplateId,
  StatementType,
} from './statement-types';

export interface StatementRowActionEvent {
  action: 'insert' | 'remove';
  rowIndex: number;
  row: StatementRowDef;
}

const BORDERED_KINDS = new Set<RowKind>(['subtotal', 'balance', 'total']);

const sanitizeHeaderHtml = (dirtyHtml: string): string =>
  dirtyHtml.replace(/<(?!br\s*\/?>)[^>]+>/gi, '');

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

    :host ::ng-deep .handsontable td.fs-top-single {
      border-top: 1px solid currentColor !important;
    }

    :host ::ng-deep .handsontable td.fs-bottom-single {
      border-bottom: 1px solid currentColor !important;
    }

    :host ::ng-deep .handsontable td.fs-bottom-double {
      border-bottom: 3px double currentColor !important;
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
  readonly templateId = input<StatementTemplateId>('deloitte');
  readonly yearEnded = input<number>(2026);
  readonly hideSource = input<boolean>(false);
  readonly hideNotes = input<boolean>(false);

  readonly rowAction = output<StatementRowActionEvent>();

  private readonly rows = signal<StatementRowDef[]>(
    this.buildRowsFor(
      this.statementType(),
      this.yearEnded(),
      this.templateId()
    )
  );

  @ViewChild(HotTableComponent) private hotTable?: HotTableComponent;

  private readonly elementRef = inject(ElementRef<HTMLElement>);

  constructor() {
    effect(() => {
      const nextRows = this.buildRowsFor(
        this.statementType(),
        this.yearEnded(),
        this.templateId()
      );
      this.rows.set(nextRows);
    });
  }

  private readonly isChangesInEquity = computed<boolean>(
    () => this.statementType() === 'Statement of Changes in Equity'
  );

  private readonly isKpmgChangesInEquity = computed<boolean>(
    () => this.isChangesInEquity() && this.templateId() === 'kpmg'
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

    const entry = resolveTemplateEntry(this.statementType(), this.templateId());
    return entry?.applyFormulas ? entry.applyFormulas(currentRows) : currentRows;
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

    if (this.isKpmgChangesInEquity()) {
      return rows.map((r) => [
        r.aasbRef,
        r.label,
        r.notes,
        r.col3,
        r.col4,
        r.col5 ?? 0,
        r.col6 ?? 0,
        r.col7 ?? 0,
        r.col8 ?? 0,
        r.col9 ?? 0,
      ]);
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
    getBaseColumnWidths(this.statementType(), this.templateId())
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
        contextMenu: false,
        rowHeaders: true,
        colHeaders: true,
        height: 'auto',
        autoWrapRow: true,
        autoWrapCol: true,
        sanitizer: sanitizeHeaderHtml,
        licenseKey: 'non-commercial-and-evaluation',
      };
    }

    const rowMetaByIndex = new Map<
      number,
      { row: StatementRowDef; kind: RowKind; hasPrevBorder: boolean }
    >(
      rows.map((row, idx) => {
        const prevKind = idx > 0 ? rows[idx - 1].kind : undefined;
        const hasPrevBorder = prevKind ? BORDERED_KINDS.has(prevKind) : false;
        return [idx, { row, kind: row.kind, hasPrevBorder }];
      })
    );

    const lastFinalRowIndex = (() => {
      for (let i = rows.length - 1; i >= 0; i--) {
        const k = rows[i].kind;
        if (k === 'total' || k === 'balance') return i;
      }
      return -1;
    })();

    const changesInEquity = this.isChangesInEquity();
    const kpmgEquity = this.isKpmgChangesInEquity();
    const profitOrLoss = this.isProfitOrLoss();
    const cashFlows = this.isCashFlows();

    const colHeaders = kpmgEquity
      ? [
        'Source',
        '',
        'Notes',
        "Share<br>capital<br>$'000",
        "Translation<br>reserve<br>$'000",
        "Hedging<br>reserve<br>$'000",
        "Profits<br>reserve<br>$'000",
        "Convertible<br>notes<br>$'000",
        "Retained<br>earnings<br>$'000",
        "Total<br>equity<br>$'000",
      ]
      : changesInEquity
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

    const columns: ColumnDef[] = kpmgEquity
      ? [
        { type: 'text', className: 'htLeft fs-aasb', readOnly: true },
        { type: 'text', className: 'htLeft', readOnly: true },
        { type: 'text', className: 'htCenter', readOnly: true },
        numericCol,
        numericCol,
        numericCol,
        numericCol,
        numericCol,
        numericCol,
        numericCol,
      ]
      : changesInEquity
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
    const lastAmountCol = kpmgEquity ? 9 : changesInEquity ? 6 : 4;

    const canRemoveRowAt = (rowIndex: number): boolean => {
      const row = rows[rowIndex];
      return Boolean(row && row.kind === 'item' && row.id !== 'tax');
    };

    const closestDialog = this.elementRef.nativeElement.closest(
      'financial-statement-dialog'
    );

    const uiContainer: HTMLElement =
      closestDialog instanceof HTMLElement
        ? closestDialog
        : this.elementRef.nativeElement;

    const contextMenuConfig: GridSettings['contextMenu'] = {
      uiContainer,
      items: {
        remove_line_item: {
          name: 'Remove line item',
          disabled: () => {
            const selected = this.getSelectedRowIndex(rows);
            return selected === undefined || !canRemoveRowAt(selected);
          },
          callback: (
            _key: string,
            selection?: Array<{ start?: { row?: number; col?: number } }>
          ) => {
            const rowIndex = selection?.[0]?.start?.row;
            if (rowIndex === undefined || !canRemoveRowAt(rowIndex)) return;
            const row = rows[rowIndex];

            const active = document.activeElement as HTMLElement | null;
            if (active?.closest('.htMenu, .ht-portal')) {
              active.blur();
            }

            this.deleteLineItem(row.id);
          },
        },
      },
    };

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
      contextMenu: contextMenuConfig,
      afterOnCellContextMenu: (
        _event: MouseEvent,
        coords: { row: number; col: number }
      ) => {
        const positionMenu = () => {
          const hot = this.hotTable?.hotInstance;
          const menuEl = uiContainer.querySelector(
            '.htContextMenu'
          ) as HTMLElement | null;
          if (!hot || !menuEl) return;

          const cellEl = hot.getCell(
            coords.row,
            coords.col,
            true
          ) as HTMLElement | null;
          if (!cellEl) return;

          const offsetParent =
            (menuEl.offsetParent as HTMLElement | null) ?? uiContainer;
          const scrollEl =
            (cellEl.closest('mat-dialog-content') as HTMLElement | null) ??
            uiContainer;

          const parentRect = offsetParent.getBoundingClientRect();
          const cellRect = cellEl.getBoundingClientRect();
          const menuRect = menuEl.getBoundingClientRect();

          let top = cellRect.top - parentRect.top + offsetParent.scrollTop;
          let left =
            cellRect.right -
            parentRect.left +
            offsetParent.scrollLeft -
            menuRect.width;

          const scrollRect = scrollEl.getBoundingClientRect();
          const scrollOffsetTop =
            scrollRect.top - parentRect.top + offsetParent.scrollTop;
          const scrollOffsetLeft =
            scrollRect.left - parentRect.left + offsetParent.scrollLeft;

          const minTop = scrollOffsetTop + 8;
          const maxTop =
            scrollOffsetTop + scrollEl.clientHeight - menuRect.height - 8;
          const minLeft = scrollOffsetLeft + 8;
          const maxLeft =
            scrollOffsetLeft + scrollEl.clientWidth - menuRect.width - 8;

          top = Math.max(minTop, Math.min(top, maxTop));
          left = Math.max(minLeft, Math.min(left, maxLeft));

          menuEl.style.top = `${Math.round(top)}px`;
          menuEl.style.left = `${Math.round(left)}px`;
        };

        requestAnimationFrame(() => {
          positionMenu();
          requestAnimationFrame(positionMenu);
        });
      },
      beforeRemoveRow: (index: number, amount: number) => {
        for (let i = index; i < index + amount; i++) {
          if (!canRemoveRowAt(i)) {
            return false;
          }
        }
        return true;
      },
      cells: (row: number, col: number) => {
        const meta = rowMetaByIndex.get(row);
        const rowDef = meta?.row;
        const kind = meta?.kind;
        const hasPrevBorder = meta?.hasPrevBorder ?? false;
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
          const isFinalTotalRow = row === lastFinalRowIndex;

          if (kind === 'opening') classes.push('fs-opening');

          if (kind === 'subtotal') {
            classes.push('fs-subtotal', 'fs-bottom-single');
            if (!hasPrevBorder) classes.push('fs-top-single');
          }

          if (kind === 'balance') {
            classes.push(
              'fs-balance',
              isFinalTotalRow ? 'fs-bottom-double' : 'fs-bottom-single'
            );
            if (!hasPrevBorder) classes.push('fs-top-single');
          }

          if (kind === 'total') {
            classes.push(
              'fs-total',
              isFinalTotalRow ? 'fs-bottom-double' : 'fs-bottom-single'
            );
            if (!hasPrevBorder) classes.push('fs-top-single');
          }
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
          const colKey =
            typeof col === 'number' ? AMOUNT_COL_INDEX_TO_KEY[col] : undefined;
          const direction =
            rowDef && colKey
              ? getRowColumnDirection(rowDef, colKey)
              : (rowDef?.direction ?? 'neutral');

          cellProps.renderer =
            aasbNumericRenderer as unknown as Handsontable.GridSettings['renderer'];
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
      sanitizer: sanitizeHeaderHtml,
      selectionMode: 'single',
      licenseKey: 'non-commercial-and-evaluation',
    };
  });

  private getSelectedRowIndex(rows: StatementRowDef[]): number | undefined {
    const selectedRow = this.hotTable?.hotInstance?.getSelectedLast()?.[0];
    if (
      typeof selectedRow !== 'number' ||
      selectedRow < 0 ||
      selectedRow >= rows.length
    ) {
      return undefined;
    }
    return selectedRow;
  }

  public addProfitOrLossLineItem(
    direction: Extract<RowDirection, 'inflow' | 'outflow'>,
    label: string,
    aasbRef = '',
    notes = ''
  ): void {
    if (!this.isProfitOrLoss()) return;
    const entry = resolveTemplateEntry(this.statementType(), this.templateId());
    if (!entry?.insertLineItem) return;

    this.rows.update((current) =>
      entry.insertLineItem!(current, direction, label, aasbRef, notes)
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

        const colKey =
          typeof col === 'number' ? AMOUNT_COL_INDEX_TO_KEY[col] : undefined;
        if (!colKey) continue;

        const parsed =
          typeof newVal === 'number'
            ? newVal
            : newVal === '' || newVal === null || newVal === undefined
              ? 0
              : Number(String(newVal).replace(/,/g, '').trim());

        if (Number.isNaN(parsed)) {
          if (row[colKey] !== 0) {
            next[rowIdx] = { ...row, [colKey]: 0 };
            mutated = true;
          }
          continue;
        }

        const hasPerColumnOverride = Boolean(row.columnDirections?.[colKey]);
        const normalized = hasPerColumnOverride ? parsed : Math.abs(parsed);

        if (row[colKey] !== normalized) {
          next[rowIdx] = { ...row, [colKey]: normalized };
          mutated = true;
        }
      }

      return mutated ? next : current;
    });
  }

  private buildRowsFor(
    statementType: StatementType,
    yearEnded: number,
    templateId: StatementTemplateId
  ): StatementRowDef[] {
    const entry = resolveTemplateEntry(statementType, templateId);
    return entry ? entry.buildRows(yearEnded) : [];
  }
}
