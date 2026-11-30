import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../components/shared.module';

import { IonicModule } from '@ionic/angular';

import { MetodopagoViewPageRoutingModule } from './metodopago-view-routing.module';

import { MetodopagoViewPage } from './metodopago-view.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MetodopagoViewPageRoutingModule, 
    SharedModule
  ],
  declarations: [MetodopagoViewPage]
})
export class MetodopagoViewPageModule {}
