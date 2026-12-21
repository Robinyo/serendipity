import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogContent,
  MatDialogModule,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { startWith } from 'rxjs';

import {
  STATEMENT_TEMPLATES,
  type StatementTemplateId,
  type StatementType,
} from '../../financial-statement/statement-types';

export type ReportingYearEnd = number;

export interface CreateFinancialStatementDialogData {
  defaultStatementType?: StatementType;
  defaultTemplateId?: StatementTemplateId;
  defaultYearEnded?: ReportingYearEnd;
  referenceDate?: Date;
}

export interface CreateFinancialStatementResult {
  statementType: StatementType;
  templateId: StatementTemplateId;
  yearEnded: ReportingYearEnd;
}

export const STATEMENT_TYPES: readonly StatementType[] = [
  'Statement of Profit or Loss',
  'Statement of Financial Position',
  'Statement of Changes in Equity',
  'Statement of Cash Flows',
];

export function getReportingYearEnds(
  referenceDate: Date = new Date(),
  count = 4
): ReportingYearEnd[] {
  const baseYear =
    referenceDate.getMonth() < 7
      ? referenceDate.getFullYear() - 1
      : referenceDate.getFullYear();
  return Array.from({ length: count }, (_, index) => baseYear - index);
}

@Component({
  selector: 'create-financial-statement-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Create Financial Statement</h2>

    <mat-dialog-content>
      <form [formGroup]="form" class="create-statement-form" (ngSubmit)="onOk()">
        <mat-form-field appearance="outline">
          <mat-label>Statement type</mat-label>
          <mat-select formControlName="statementType" required>
            @for (type of statementTypes; track type) {
              <mat-option [value]="type">{{ type }}</mat-option>
            }
          </mat-select>
          @if (form.controls.statementType.hasError('required') && form.controls.statementType.touched) {
            <mat-error>Please select a statement type</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Model template</mat-label>
          <mat-select formControlName="templateId" required>
            @for (template of statementTemplates; track template.id) {
              <mat-option [value]="template.id">{{ template.label }}</mat-option>
            }
          </mat-select>
          @if (selectedTemplate()?.hasSampleValues) {
            <mat-hint>Includes illustrative sample values.</mat-hint>
          }
          @if (form.controls.templateId.hasError('required') && form.controls.templateId.touched) {
            <mat-error>Please select a model template.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Reporting period (Year End)</mat-label>
          <mat-select formControlName="yearEnded" required>
            @for (year of reportingYearEnds; track year) {
              <mat-option [value]="year">30 June {{ year }} ({{ year }})</mat-option>
            }
          </mat-select>
          @if (form.controls.yearEnded.hasError('required') && form.controls.yearEnded.touched) {
            <mat-error>Please select a reporting period year end.</mat-error>
          }
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="onCancel()">CANCEL</button>
      <button
        mat-flat-button
        type="button"
        [disabled]="form.invalid"
        (click)="onOk()"
      >
        OK
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .create-statement-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-top: 8px;
      min-width: 320px;
    }

    mat-form-field {
      width: 100%;
    }
  `,
})
export class CreateFinancialStatementDialog {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<CreateFinancialStatementDialog>);
  private readonly data = inject<CreateFinancialStatementDialogData | null>(MAT_DIALOG_DATA, {
    optional: true,
  });

  readonly statementTypes = STATEMENT_TYPES;
  readonly statementTemplates = STATEMENT_TEMPLATES;
  readonly reportingYearEnds: readonly ReportingYearEnd[] = getReportingYearEnds(
    this.data?.referenceDate
  );

  readonly form = this.fb.nonNullable.group({
    statementType: this.fb.nonNullable.control<StatementType>(
      this.data?.defaultStatementType ?? 'Statement of Profit or Loss',
      { validators: [Validators.required] }
    ),
    templateId: this.fb.nonNullable.control<StatementTemplateId>(
      this.data?.defaultTemplateId ?? 'deloitte',
      { validators: [Validators.required] }
    ),
    yearEnded: this.fb.nonNullable.control<ReportingYearEnd>(
      this.data?.defaultYearEnded ?? this.reportingYearEnds[0],
      { validators: [Validators.required] }
    ),
  });

  private readonly selectedTemplateId = toSignal(
    this.form.controls.templateId.valueChanges.pipe(
      startWith(this.form.controls.templateId.getRawValue())
    ),
    { initialValue: this.form.controls.templateId.getRawValue() }
  );

  readonly selectedTemplate = computed(() =>
    this.statementTemplates.find((t) => t.id === this.selectedTemplateId())
  );

  onCancel(): void {
    this.dialogRef.close();
  }

  onOk(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const result: CreateFinancialStatementResult = this.form.getRawValue();
    this.dialogRef.close(result);
  }
}
