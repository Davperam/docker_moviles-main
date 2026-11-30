import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../components/shared.module';

import { IonicModule } from '@ionic/angular';

import { OdontogramasViewPageRoutingModule } from './odontogramas-view-routing.module';

import { OdontogramasViewPage } from './odontogramas-view.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    OdontogramasViewPageRoutingModule, 
    SharedModule
  ],
  declarations: [OdontogramasViewPage]
})
export class OdontogramasViewPageModule {}
