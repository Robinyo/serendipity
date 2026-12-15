import { ChangeDetectionStrategy, Component, computed, inject, signal } from "@angular/core";

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';

import { ActionBar, DialogService, FinancialStatementDialog, FinancialStatementDialogData } from 'serendipity-components-lib';
import { LoggerService } from 'serendipity-utils-lib';

export interface FinancialStatement {
  id: string;
  statementType: 'Statement of Profit or Loss' | 'Statement of Financial Position' | 'Statement of Changes in Equity' | 'Statement of Cash Flows';
  financialYear: string;
  description: string;
}

export interface FinancialYearGroup {
  financialYear: string;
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
      financialYear: '30 June 2025',
      description: 'Reports financial performance over the period.'
    },
    {
      id: 'fy-2025-fp',
      statementType: 'Statement of Financial Position',
      financialYear: '30 June 2025',
      description: 'Details assets, liabilities, and equity at the end of the reporting period.'
    },
    {
      id: 'fy-2025-ce',
      statementType: 'Statement of Changes in Equity',
      financialYear: '30 June 2025',
      description: 'Shows movements in share capital, reserves, and retained earnings during the reporting period.'
    },
    {
      id: 'fy-2025-cf',
      statementType: 'Statement of Cash Flows',
      financialYear: '30 June 2025',
      description: 'Categorises cash inflows and outflows into Operating, Investing, and Financing activities.'
    },
    {
      id: 'fy-2024-pl',
      statementType: 'Statement of Profit or Loss',
      financialYear: '30 June 2024',
      description: 'Reports financial performance over the period.'
    },
    {
      id: 'fy-2024-fp',
      statementType: 'Statement of Financial Position',
      financialYear: '30 June 2024',
      description: 'Details assets, liabilities, and equity at the end of the reporting period.'
    },
    {
      id: 'fy-2024-ce',
      statementType: 'Statement of Changes in Equity',
      financialYear: '30 June 2024',
      description: 'Shows movements in share capital, reserves, and retained earnings during the reporting period.'
    },
    {
      id: 'fy-2024-cf',
      statementType: 'Statement of Cash Flows',
      financialYear: '30 June 2024',
      description: 'Categorises cash inflows and outflows into Operating, Investing, and Financing activities.'
    }
  ]);

  readonly groupedStatements = computed<FinancialYearGroup[]>(() => {
    const map = new Map<string, FinancialStatement[]>();

    for (const item of this.statements()) {
      const list = map.get(item.financialYear) ?? [];
      list.push(item);
      map.set(item.financialYear, list);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([financialYear, items], index) => ({
        financialYear,
        isMostRecent: index === 0,
        statements: items,
      }));
  });

  //
  // Command events
  //

  public onNew() {

    this.logger.info('Financial Statement Component: onNew()');

    const statementData: FinancialStatementDialogData = {
      statementType: 'Statement of Profit or Loss',
      financialYear: 'June 2026',
      description: 'Reports financial performance over the period.',
    };

    const dialogRef = this.dialogService.open(FinancialStatementDialog, {
      data: statementData,
      width: '1000px',
      maxWidth: '95vw',
    });

    dialogRef.afterClosed().subscribe(result => {

      if (result) {
        // super.refresh();
      }

    });

  }

}
