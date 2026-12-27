import Handsontable from 'handsontable';
import type { GridSettings } from '@handsontable/angular-wrapper';
import type { ColumnDef, RowDirection, RowKind } from './statement-types';

export type CellPropsWithDirection = Handsontable.CellProperties & {
  aasbDirection?: RowDirection;
  aasbRowKind?: RowKind;
};

type ColumnSettingsWithoutRendererIndex = Omit<
  Extract<GridSettings['columns'], readonly unknown[]>[number],
  'renderer'
> & {
  type?: string;
  className?: string;
  numericFormat?: Handsontable.GridSettings['numericFormat'];
  renderer?: unknown;
};

export const aasbNumericRenderer = (
  instance: Handsontable,
  td: HTMLTableCellElement,
  row: number,
  col: number,
  prop: string | number,
  value: unknown,
  cellProperties: CellPropsWithDirection
): HTMLTableCellElement => {
  td.style.textAlign = 'right';

  if (value === null || value === undefined || value === '') {
    td.textContent = '';
    return td;
  }

  const raw =
    typeof value === 'number'
      ? value
      : Number(String(value).replace(/,/g, '').trim());

  if (Number.isNaN(raw)) {
    Handsontable.renderers.TextRenderer.apply(instance, [
      instance,
      td,
      row,
      col,
      prop,
      value,
      cellProperties,
    ]);
    return td;
  }

  const formatted = new Intl.NumberFormat('en-AU', {
    maximumFractionDigits: 0,
  }).format(Math.abs(raw));

  const showParens =
    raw < 0 ||
    (cellProperties.aasbRowKind === 'item' &&
      cellProperties.aasbDirection === 'outflow' &&
      raw !== 0);

  td.textContent = showParens ? `(${formatted})` : formatted;
  return td;
};

export function createNumericColumn(): ColumnDef {
  const col: ColumnSettingsWithoutRendererIndex = {
    type: 'numeric',
    className: 'htRight',
    numericFormat: { pattern: '(0,0)' },
    renderer: aasbNumericRenderer,
  };

  return col as ColumnDef;
}
