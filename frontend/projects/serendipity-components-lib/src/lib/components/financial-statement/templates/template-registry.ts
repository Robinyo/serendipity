import type {
  RowDirection,
  StatementRowDef,
  StatementTemplateId,
  StatementType,
} from '../statement-types';

import {
  applyCashFlowsFormulas as applyDeloitteCashFlowsFormulas,
  buildCashFlowsRows as buildDeloitteCashFlowsRows,
} from './deloitte/cash-flows.template';
import { buildChangesInEquityRows as buildDeloitteChangesInEquityRows } from './deloitte/changes-in-equity.template';
import { buildFinancialPositionRows as buildDeloitteFinancialPositionRows } from './deloitte/financial-position.template';
import {
  applyProfitOrLossFormulas as applyDeloitteProfitOrLossFormulas,
  createInitialProfitOrLossRows as createDeloitteProfitOrLossRows,
  insertProfitOrLossLineItem as insertDeloitteProfitOrLossLineItem,
} from './deloitte/profit-or-loss.template';

import {
  applyCashFlowsFormulas as applyPwcCashFlowsFormulas,
  buildCashFlowsRows as buildPwcCashFlowsRows,
} from './pwc/cash-flows.template';
import { buildChangesInEquityRows as buildPwcChangesInEquityRows } from './pwc/changes-in-equity.template';
import {
  applyFinancialPositionFormulas as applyPwcFinancialPositionFormulas,
  buildFinancialPositionRows as buildPwcFinancialPositionRows
} from './pwc/financial-position.template';
import {
  applyProfitOrLossFormulas as applyPwcProfitOrLossFormulas,
  createInitialProfitOrLossRows as createPwcProfitOrLossRows,
  insertProfitOrLossLineItem as insertPwcProfitOrLossLineItem,
} from './pwc/profit-or-loss.template';

export interface StatementTemplateEntry {
  buildRows: (yearEnded: number) => StatementRowDef[];
  applyFormulas?: (rows: StatementRowDef[]) => StatementRowDef[];
  insertLineItem?: (
    rows: StatementRowDef[],
    direction: Extract<RowDirection, 'inflow' | 'outflow'>,
    label: string,
    aasbRef?: string,
    notes?: string
  ) => StatementRowDef[];
}

const TEMPLATE_REGISTRY: Record<
  StatementTemplateId,
  Partial<Record<StatementType, StatementTemplateEntry>>
> = {
  deloitte: {
    'Statement of Profit or Loss': {
      buildRows: () => createDeloitteProfitOrLossRows(),
      applyFormulas: applyDeloitteProfitOrLossFormulas,
      insertLineItem: insertDeloitteProfitOrLossLineItem,
    },
    'Statement of Financial Position': {
      buildRows: () => buildDeloitteFinancialPositionRows(),
    },
    'Statement of Changes in Equity': {
      buildRows: (yearEnded) => buildDeloitteChangesInEquityRows(yearEnded),
    },
    'Statement of Cash Flows': {
      buildRows: () => buildDeloitteCashFlowsRows(),
      applyFormulas: applyDeloitteCashFlowsFormulas,
    },
  },
  'pwc': {
    'Statement of Profit or Loss': {
      buildRows: () => createPwcProfitOrLossRows(),
      applyFormulas: applyPwcProfitOrLossFormulas,
      insertLineItem: insertPwcProfitOrLossLineItem,
    },
    'Statement of Financial Position': {
      buildRows: () => buildPwcFinancialPositionRows(),
      applyFormulas: applyPwcFinancialPositionFormulas,
    },
    'Statement of Changes in Equity': {
      buildRows: (yearEnded) => buildPwcChangesInEquityRows(yearEnded),
    },
    'Statement of Cash Flows': {
      buildRows: () => buildPwcCashFlowsRows(),
      applyFormulas: applyPwcCashFlowsFormulas,
    },
  },
};

export function resolveTemplateEntry(
  statementType: StatementType,
  templateId: StatementTemplateId
): StatementTemplateEntry | null {
  return (
    TEMPLATE_REGISTRY[templateId]?.[statementType] ??
    TEMPLATE_REGISTRY.deloitte[statementType] ??
    null
  );
}
