import { ChangeDetectionStrategy, Component } from '@angular/core';

import {
  GridSettings,
  HotTableComponent,
  HotTableModule,
} from "@handsontable/angular-wrapper";

@Component({
  selector: 'spreadsheet',
  imports: [HotTableComponent, HotTableModule],
  template: `
      <hot-table [data]="data" [settings]="gridSettings" />
  `,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
  // styleUrl: './spreadsheet.scss'
})
export class Spreadsheet {

  readonly data = [
    ["", "Tesla", "Volvo", "Toyota", "Ford"],
    ["2019", 10, 11, 12, 13],
    ["2020", 20, 11, 14, 13],
    ["2021", 30, 15, 12, 13],
  ];

  readonly gridSettings: GridSettings = {
    rowHeaders: true,
    colHeaders: true,
    height: "auto",
    autoWrapRow: true,
    autoWrapCol: true,
    licenseKey: "non-commercial-and-evaluation"
  };

}
