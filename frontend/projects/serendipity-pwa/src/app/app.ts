import { Component, ChangeDetectionStrategy } from '@angular/core';

import { Layout } from './features/layout/layout';
import { registerAllModules } from 'handsontable/registry';

@Component({
  selector: 'app-root',
  imports: [
    Layout
  ],
  templateUrl: './app.html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './app.scss'
})
export class App {

  constructor() {
    registerAllModules();
  }

}
