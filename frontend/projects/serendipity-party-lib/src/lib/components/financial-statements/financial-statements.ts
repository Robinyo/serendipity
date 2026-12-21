import { ChangeDetectionStrategy, Component, computed, inject, signal } from "@angular/core";

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';

import { ActionBar, DialogService } from 'serendipity-components-lib';
import {
  CreateFinancialStatementDialog,
  CreateFinancialStatementDialogData,
  CreateFinancialStatementResult,
  FinancialStatementDialog,
  FinancialStatementDialogData,
  StatementType,
  getBaseColumnWidths
} from 'serendipity-components-lib';
import { LoggerService } from 'serendipity-utils-lib';

export interface FinancialStatement {
  id: string;
  statementType: 'Statement of Profit or Loss' | 'Statement of Financial Position' | 'Statement of Changes in Equity' | 'Statement of Cash Flows';
  yearEnded: number;
  description: string;
}

export interface FinancialYearGroup {
  yearEnded: number;
  isMostRecent: boolean;
  statements: FinancialStatement[];
}

@Component({
  selector: "financial-statements",
  imports: [
    ActionBar,
    MatButtonModule,
    MatCardModule,
    MatExpansionModule
  ],
  standalone: true,
  templateUrl: "./financial-statements.html",
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./financial-statements.scss",
})
export class FinancialStatements {

  private dialogService: DialogService = inject(DialogService);
  private logger: LoggerService = inject(LoggerService);

  readonly statements = signal<FinancialStatement[]>([
    {
      id: 'fy-2025-pl',
      statementType: 'Statement of Profit or Loss',
      yearEnded: 2025,
      description: 'Reports financial performance over the period.'
    },
    {
      id: 'fy-2025-fp',
      statementType: 'Statement of Financial Position',
      yearEnded: 2025,
      description: 'Details assets, liabilities, and equity at the end of the reporting period.'
    },
    {
      id: 'fy-2025-ce',
      statementType: 'Statement of Changes in Equity',
      yearEnded: 2025,
      description: 'Shows movements in share capital, reserves, and retained earnings during the reporting period.'
    },
    {
      id: 'fy-2025-cf',
      statementType: 'Statement of Cash Flows',
      yearEnded: 2025,
      description: 'Categorises cash inflows and outflows into Operating, Investing, and Financing activities.'
    },
    {
      id: 'fy-2024-pl',
      statementType: 'Statement of Profit or Loss',
      yearEnded: 2024,
      description: 'Reports financial performance over the period.'
    },
    {
      id: 'fy-2024-fp',
      statementType: 'Statement of Financial Position',
      yearEnded: 2024,
      description: 'Details assets, liabilities, and equity at the end of the reporting period.'
    },
    {
      id: 'fy-2024-ce',
      statementType: 'Statement of Changes in Equity',
      yearEnded: 2024,
      description: 'Shows movements in share capital, reserves, and retained earnings during the reporting period.'
    },
    {
      id: 'fy-2024-cf',
      statementType: 'Statement of Cash Flows',
      yearEnded: 2024,
      description: 'Categorises cash inflows and outflows into Operating, Investing, and Financing activities.'
    }
  ]);

  readonly groupedStatements = computed<FinancialYearGroup[]>(() => {
    const map = new Map<number, FinancialStatement[]>();

    for (const item of this.statements()) {
      const list = map.get(item.yearEnded) ?? [];
      list.push(item);
      map.set(item.yearEnded, list);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => b - a)
      .map(([yearEnded, items], index) => ({
        yearEnded,
        isMostRecent: index === 0,
        statements: items,
      }));
  });

  //
  // Command events
  //

  public onCreate() {

    this.logger.info('Financial Statement Component: onCreate()');

    const createDialogRef = this.dialogService.open(CreateFinancialStatementDialog, {
      data: {
        defaultStatementType: 'Statement of Profit or Loss',
        defaultYearEnded: 2026,
      } satisfies CreateFinancialStatementDialogData,
      width: '460px',
      maxWidth: '95vw',
    });

    createDialogRef.afterClosed().subscribe((result?: CreateFinancialStatementResult) => {
      if (!result) {
        return;
      }

      const hideSource = true;
      const hideNotes = true;
      const hiddenIndices = new Set<number>([
        ...(hideSource ? [0] : []),
        ...(hideNotes ? [2] : []),
      ]);

      const visibleGridWidth = getBaseColumnWidths(result.statementType).reduce(
        (sum, width, index) => (hiddenIndices.has(index) ? sum : sum + width),
        0
      );

      const statementData: FinancialStatementDialogData = {
        statementType: result.statementType,
        yearEnded: result.yearEnded,
        description: this.getDefaultDescription(result.statementType),
      };

      const dialogRef = this.dialogService.open(FinancialStatementDialog, {
        data: statementData,
        width: `${visibleGridWidth + 48}px`,
        maxWidth: '95vw',
        maxHeight: '90vh',
      });
    });
  }

  private getDefaultDescription(statementType: StatementType): string {
    switch (statementType) {
      case 'Statement of Profit or Loss':
        return 'Reports financial performance over the period.';
      case 'Statement of Financial Position':
        return 'Details assets, liabilities, and equity at the end of the reporting period.';
      case 'Statement of Changes in Equity':
        return 'Shows movements in share capital, reserves, and retained earnings during the reporting period.';
      case 'Statement of Cash Flows':
        return 'Categorises cash inflows and outflows into Operating, Investing, and Financing activities.';
    }
  }

}

/*

  public onCreate() {

    this.logger.info('Financial Statement Component: onCreate()');

    const createDialogRef = this.dialogService.open(CreateFinancialStatementDialog, {
      data: {
        defaultStatementType: 'Statement of Profit or Loss',
        defaultYearEnded: 2026,
      } satisfies CreateFinancialStatementDialogData,
      width: '460px',
      maxWidth: '95vw',
    });

    createDialogRef.afterClosed().subscribe((result?: CreateFinancialStatementResult) => {

      if (!result) {
        return;
      }

      // private readonly baseColWidths = [140, 460, 70, 145, 155];

      const visibleGridWidth =
        (0) +  // Source - Hidden column
        420 +
        (0) +  // Notes - Hidden column
        145 +
        155;

      const statementData: FinancialStatementDialogData = {
        // id: crypto.randomUUID(),
        statementType: result.statementType,
        yearEnded: result.yearEnded,
        description: this.getDefaultDescription(result.statementType)
      };

      const dialogRef = this.dialogService.open(FinancialStatementDialog, {
        data: statementData,
        width: `${visibleGridWidth + 48}px`,
        maxWidth: '95vw',
        maxHeight: '90vh'
      });

    });

  }

*/

/*

// private readonly baseColWidths = [140, 360, 70, 145, 155];

const visibleGridWidth =
  (0) +  // Source - Hidden column
  360 +
  (0) +  // Notes - Hidden column
  145 +
  155;

const statementData: FinancialStatementDialogData = {
  statementType: 'Statement of Profit or Loss',
  yearEnded: 2026,
  description: 'Reports financial performance over the period.'
};

const dialogRef = this.dialogService.open(FinancialStatementDialog, {
  data: statementData,
  width: `${visibleGridWidth + 48}px`,
  maxWidth: '95vw',
  maxHeight: '90vh'
});

dialogRef.afterClosed().subscribe(result => {

  if (result) {
    // super.refresh();
  }

});

*/

/*

    createDialogRef.afterClosed().subscribe((result?: CreateFinancialStatementResult) => {
      if (!result) {
        return;
      }

      const newStatement: FinancialStatement = {
        id: crypto.randomUUID(),
        statementType: result.statementType,
        yearEnded: result.yearEnded,
        description: this.getDefaultDescription(result.statementType),
      };

      this.statements.update((current) => [newStatement, ...current]);
    });


*/
