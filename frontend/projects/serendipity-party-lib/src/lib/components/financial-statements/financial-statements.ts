import { ChangeDetectionStrategy, Component, computed, signal } from "@angular/core";

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';

import { ActionBar } from 'serendipity-components-lib';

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

  readonly statements = signal<FinancialStatement[]>([
    {
      id: 'fy-2026-pl',
      statementType: 'Statement of Profit or Loss',
      financialYear: '30 June 2026',
      description: 'Reports financial performance over the period.'
    },
    {
      id: 'fy-2026-fp',
      statementType: 'Statement of Financial Position',
      financialYear: '30 June 2026',
      description: 'Details assets, liabilities, and equity at the end of the reporting period.'
    },
    {
      id: 'fy-2026-ce',
      statementType: 'Statement of Changes in Equity',
      financialYear: '30 June 2026',
      description: 'Shows movements in share capital, reserves, and retained earnings during the reporting period.'
    },
    {
      id: 'fy-2026-cf',
      statementType: 'Statement of Cash Flows',
      financialYear: '30 June 2026',
      description: 'Categorises cash inflows and outflows into Operating, Investing, and Financing activities.'
    },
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

    // this.logger.info('Task Component: onTabChanged()');

  }

}

/*

import { ChangeDetectionStrategy, Component, signal } from "@angular/core";

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

import { ActionBar } from 'serendipity-components-lib';

export interface CardItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
}

@Component({
  selector: "financial-statements",
  imports: [
    ActionBar,
    MatButtonModule,
    MatCardModule
  ],
  standalone: true,
  templateUrl: "./financial-statements.html",
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: "./financial-statements.scss",
})
export class FinancialStatements {

  readonly items = signal<CardItem[]>([
    {
      id: '1',
      title: 'Statement of Profit or Loss',
      subtitle: '30 June 2025',
      description: 'Reports financial performance over the period.',
    },
    {
      id: '2',
      title: 'Statement of Financial Position',
      subtitle: '30 June 2025',
      description: 'Details assets, liabilities, and equity at the end of the reporting period.',
    },
    {
      id: '3',
      title: 'Statement of Changes in Equity',
      subtitle: '30 June 2025',
      description: 'Shows movements in share capital, reserves, and retained earnings during the reporting period.',
    },
    {
      id: '4',
      title: 'Statement of Cash Flows',
      subtitle: '30 June 2025',
      description: 'Categorises cash inflows and outflows into Operating, Investing, and Financing activities.',
    }
  ]);

  //
  // Command events
  //

  public onNew() {

    // this.logger.info('Task Component: onTabChanged()');

  }

}

*/
