import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogActions, MatDialogContent, MatDialogRef, MatDialogTitle, MAT_DIALOG_DATA } from '@angular/material/dialog';

import { AasbFinancialStatement } from '../../financial-statement/aasb-financial-statement';

import type { StatementType, StatementTemplateId } from '../../financial-statement/statement-types';

export interface FinancialStatementDialogData {
  statementType: StatementType;
  templateId: StatementTemplateId;
  yearEnded: number;
  description: string;
}

@Component({
  selector: "financial-statement-dialog",
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    MatButtonModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    AasbFinancialStatement
  ],
  template: `

    <div class="statement-dialog__header">
      <h2 mat-dialog-title class="statement-dialog__title">{{ data.statementType }}</h2>
      <p class="statement-dialog__subtitle">
        For the year ended 30 June {{ data.yearEnded }}
      </p>

    </div>

    <mat-dialog-content class="dialog-content">
      <aasb-financial-statement [statementType]="data.statementType"
                                [templateId]="data.templateId"
                                [yearEnded]="data.yearEnded"
                                [hideSource]="true"
                                [hideNotes]="true">
      </aasb-financial-statement>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button
              cdkFocusInitial
              color="accent"
              (click)="onClose()">
        {{ closeButton }}
      </button>
    </mat-dialog-actions>

  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      max-height: 90vh;
      overflow: hidden;
    }

    .statement-dialog__header {
      position: relative;
      z-index: 2;
      flex: 0 0 auto;
      padding: 24px 24px 12px;
      background: var(--mat-dialog-container-color, var(--mat-sys-surface, #fff));
      border-bottom: 1px solid var(--mat-sys-outline-variant, rgba(0, 0, 0, 0.12));
    }

    /* Override default mat-dialog-title bottom margin so subtitle sits close underneath */
    .statement-dialog__title {
      margin: 0;
      padding: 0;
    }

    .statement-dialog__subtitle {
      margin: 4px 0 0;
      font: var(--mat-sys-body-medium);
      color: var(--mat-sys-on-surface-variant);
    }

    .dialog-content {
      position: relative;
      z-index: 1;
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      isolation: isolate;
      padding-top: 8px;
    }

    mat-dialog-actions {
      position: relative;
      z-index: 2;
      flex: 0 0 auto;
      background: var(--mat-dialog-container-color, var(--mat-sys-surface, #fff));
    }
  `
})
export class FinancialStatementDialog {

  data = inject<FinancialStatementDialogData>(MAT_DIALOG_DATA);

  public closeButton = 'CLOSE';

  constructor(private dialogRef: MatDialogRef<FinancialStatementDialog>) {}

  public onClose(): void {
    this.dialogRef.close();
  }

}
