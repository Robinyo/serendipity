import type { GridSettings } from '@handsontable/angular-wrapper';

export type StatementType =
  | 'Statement of Profit or Loss'
  | 'Statement of Financial Position'
  | 'Statement of Changes in Equity'
  | 'Statement of Cash Flows';

export type StatementTemplateId = 'deloitte' | 'kpmg' | 'pwc';

export interface StatementTemplateMeta {
  id: StatementTemplateId;
  label: string;
  source: 'Deloitte' | 'KPMG' | 'PwC';
  hasSampleValues: boolean;
}

export const STATEMENT_TEMPLATES: readonly StatementTemplateMeta[] = [
  {
    id: 'deloitte',
    label: 'Deloitte Model (Structure)',
    source: 'Deloitte',
    hasSampleValues: false,
  },
  {
    id: 'kpmg',
    label: 'KPMG Illustrative (AASB 1060)',
    source: 'KPMG',
    hasSampleValues: true,
  },
  {
    id: 'pwc',
    label: 'PwC Illustrative (Sample Values)',
    source: 'PwC',
    hasSampleValues: true,
  },
];

export type RowDirection = 'inflow' | 'outflow' | 'neutral';

/**
 * Amount columns start at index 3 (column D in Handsontable/HyperFormula).
 * - P&L / Financial Position / Cash Flows: col3..col4 (D..E)
 * - Deloitte / PwC Changes in Equity: col3..col6 (D..G)
 * - KPMG Changes in Equity (6 reserves + Total equity): col3..col9 (D..J)
 */
export type AmountColumnKey =
  | 'col3'
  | 'col4'
  | 'col5'
  | 'col6'
  | 'col7'
  | 'col8'
  | 'col9';

export type RowKind =
  | 'section'
  | 'item'
  | 'subtotal'
  | 'opening'
  | 'balance'
  | 'total';

export interface StatementRowDef {
  id: string;
  kind: RowKind;
  direction: RowDirection;
  /** Optional per-column direction overrides for mixed-sign rows. */
  columnDirections?: Partial<Record<AmountColumnKey, RowDirection>>;
  aasbRef: string;
  label: string;
  notes: string;
  col3: number | string;
  col4: number | string;
  col5?: number | string;
  col6?: number | string;
  col7?: number | string;
  col8?: number | string;
  col9?: number | string;
}

export const AMOUNT_COL_INDEX_TO_KEY: Record<number, AmountColumnKey> = {
  3: 'col3',
  4: 'col4',
  5: 'col5',
  6: 'col6',
  7: 'col7',
  8: 'col8',
  9: 'col9',
};

export const AMOUNT_COL_KEY_TO_LETTER: Record<AmountColumnKey, string> = {
  col3: 'D',
  col4: 'E',
  col5: 'F',
  col6: 'G',
  col7: 'H',
  col8: 'I',
  col9: 'J',
};

export function getRowColumnDirection(
  row: Pick<StatementRowDef, 'direction' | 'columnDirections'>,
  colKey: AmountColumnKey
): RowDirection {
  return row.columnDirections?.[colKey] ?? row.direction;
}

export function signedCellRef(
  row: StatementRowDef,
  rowIndex: number,
  colKey: AmountColumnKey
): string {
  const dir = getRowColumnDirection(row, colKey);
  const ref = `${AMOUNT_COL_KEY_TO_LETTER[colKey]}${rowIndex + 1}`;
  return dir === 'outflow' ? `-${ref}` : ref;
}

export function sumRangeForColumn(
  rows: StatementRowDef[],
  startIdx: number,
  endIdx: number,
  colKey: AmountColumnKey
): string {
  const terms: string[] = [];
  for (let i = startIdx; i < endIdx; i++) {
    if (rows[i].kind === 'item') {
      terms.push(signedCellRef(rows[i], i, colKey));
    }
  }
  return terms.length ? `=${terms.join('+')}` : '=0';
}

export type ColumnDef = NonNullable<
  Extract<GridSettings['columns'], readonly unknown[]>
>[number];

export function getBaseColumnWidths(
  statementType: StatementType,
  templateId?: StatementTemplateId
): number[] {
  if (statementType === 'Statement of Changes in Equity') {
    if (templateId === 'kpmg') {
      return [0, 360, 0, 115, 115, 115, 115, 115, 115, 130];
    }
    return [0, 460, 0, 125, 125, 130, 130];
  }
  return [0, 460, 0, 145, 155];
}
