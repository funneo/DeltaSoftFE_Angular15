import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgBusyModule } from 'ng-busy';
import { Daterangepicker } from 'ng2-daterangepicker';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { SharedDirectivesModule } from '@app/shared/directives/shared-directives.module';
import { FuelDgas3MonitorComponent } from './fuel-dgas3-monitor.component';

const routes: Routes = [{ path: '', component: FuelDgas3MonitorComponent }];

@NgModule({
  declarations: [FuelDgas3MonitorComponent],
  imports: [
    CommonModule,
    FormsModule,
    NgSelectModule,
    NgBusyModule,
    Daterangepicker,
    PaginationModule,
    SharedDirectivesModule,
    RouterModule.forChild(routes)
  ]
})
export class FuelDgas3MonitorModule { }
