import type { GridSettings } from '@handsontable/angular-wrapper';

export type StatementType =
  | 'Statement of Profit or Loss'
  | 'Statement of Financial Position'
  | 'Statement of Changes in Equity'
  | 'Statement of Cash Flows';

export type StatementTemplateId = 'deloitte' | 'pwc-sample';

export interface StatementTemplateMeta {
  id: StatementTemplateId;
  label: string;
  source: 'Deloitte' | 'PwC';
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
    id: 'pwc-sample',
    label: 'PwC Illustrative (Sample Values)',
    source: 'PwC',
    hasSampleValues: true,
  },
];

export type RowDirection = 'inflow' | 'outflow' | 'neutral';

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
  aasbRef: string;
  label: string;
  notes: string;
  col3: number | string;
  col4: number | string;
  col5?: number | string;
  col6?: number | string;
}

export type ColumnDef = NonNullable<
  Extract<GridSettings['columns'], readonly unknown[]>
>[number];

export function getBaseColumnWidths(statementType: StatementType): number[] {
  return statementType === 'Statement of Changes in Equity'
    ? [0, 460, 0, 125, 125, 130, 130]
    : [0, 460, 0, 145, 155];
}
