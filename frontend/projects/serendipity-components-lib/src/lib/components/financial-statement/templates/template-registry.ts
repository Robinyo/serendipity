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
import {
  applyChangesInEquityFormulas as applyDeloitteChangesInEquityFormulas,
  buildChangesInEquityRows as buildDeloitteChangesInEquityRows
} from './deloitte/changes-in-equity.template';
import {
  applyFinancialPositionFormulas as applyDeloitteFinancialPositionFormulas,
  buildFinancialPositionRows as buildDeloitteFinancialPositionRows
} from './deloitte/financial-position.template';
import {
  applyProfitOrLossFormulas as applyDeloitteProfitOrLossFormulas,
  buildProfitOrLossRows as buildDeloitteProfitOrLossRows,
  insertProfitOrLossLineItem as insertDeloitteProfitOrLossLineItem,
} from './deloitte/profit-or-loss.template';

import {
  applyCashFlowsFormulas as applyKpmgCashFlowsFormulas,
  buildCashFlowsRows as buildKpmgCashFlowsRows,
} from './kpmg/cash-flows.template';
import {
  applyChangesInEquityFormulas as applyKpmgChangesInEquityFormulas,
  buildChangesInEquityRows as buildKpmgChangesInEquityRows
} from './kpmg/changes-in-equity.template';
import {
  applyFinancialPositionFormulas as applyKpmgFinancialPositionFormulas,
  buildFinancialPositionRows as buildKpmgFinancialPositionRows
} from './kpmg/financial-position.template';
import {
  applyProfitOrLossFormulas as applyKpmgProfitOrLossFormulas,
  createInitialProfitOrLossRows as createKpmgProfitOrLossRows,
  insertProfitOrLossLineItem as insertKpmgProfitOrLossLineItem,
} from './kpmg/profit-or-loss.template';


import {
  applyCashFlowsFormulas as applyPwcCashFlowsFormulas,
  buildCashFlowsRows as buildPwcCashFlowsRows,
} from './pwc/cash-flows.template';
import {
  applyChangesInEquityFormulas as applyPwcChangesInEquityFormulas,
  buildChangesInEquityRows as buildPwcChangesInEquityRows
} from './pwc/changes-in-equity.template';
import {
  applyFinancialPositionFormulas as applyPwcFinancialPositionFormulas,
  buildFinancialPositionRows as buildPwcFinancialPositionRows
} from './pwc/financial-position.template';
import {
  applyProfitOrLossFormulas as applyPwcProfitOrLossFormulas,
  buildProfitOrLossRows as buildPwcProfitOrLossRows,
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
      applyFormulas: applyDeloitteProfitOrLossFormulas,
      buildRows: () => buildDeloitteProfitOrLossRows(),
      insertLineItem: insertDeloitteProfitOrLossLineItem,
    },
    'Statement of Financial Position': {
      applyFormulas: applyDeloitteFinancialPositionFormulas,
      buildRows: () => buildDeloitteFinancialPositionRows(),
    },
    'Statement of Changes in Equity': {
      applyFormulas: applyDeloitteChangesInEquityFormulas,
      buildRows: (yearEnded) => buildDeloitteChangesInEquityRows(yearEnded),
    },
    'Statement of Cash Flows': {
      applyFormulas: applyDeloitteCashFlowsFormulas,
      buildRows: () => buildDeloitteCashFlowsRows(),
    },
  },
  kpmg: {
    'Statement of Profit or Loss': {
      applyFormulas: applyKpmgProfitOrLossFormulas,
      buildRows: () => createKpmgProfitOrLossRows(),
      insertLineItem: insertKpmgProfitOrLossLineItem,
    },
    'Statement of Financial Position': {
      applyFormulas: applyKpmgFinancialPositionFormulas,
      buildRows: () => buildKpmgFinancialPositionRows(),
    },
    'Statement of Changes in Equity': {
      applyFormulas: applyKpmgChangesInEquityFormulas,
      buildRows: (yearEnded) => buildKpmgChangesInEquityRows(yearEnded),
    },
    'Statement of Cash Flows': {
      applyFormulas: applyKpmgCashFlowsFormulas,
      buildRows: () => buildKpmgCashFlowsRows(),
    },
  },
  pwc: {
    'Statement of Profit or Loss': {
      applyFormulas: applyPwcProfitOrLossFormulas,
      buildRows: () => buildPwcProfitOrLossRows(),
      insertLineItem: insertPwcProfitOrLossLineItem,
    },
    'Statement of Financial Position': {
      applyFormulas: applyPwcFinancialPositionFormulas,
      buildRows: () => buildPwcFinancialPositionRows(),
    },
    'Statement of Changes in Equity': {
      applyFormulas: applyPwcChangesInEquityFormulas,
      buildRows: (yearEnded) => buildPwcChangesInEquityRows(yearEnded),
    },
    'Statement of Cash Flows': {
      applyFormulas: applyPwcCashFlowsFormulas,
      buildRows: () => buildPwcCashFlowsRows(),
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
