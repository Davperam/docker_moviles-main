import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../components/shared.module';

import { IonicModule } from '@ionic/angular';

import { EstadocitaViewPageRoutingModule } from './estadocita-view-routing.module';

import { EstadocitaViewPage } from './estadocita-view.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    EstadocitaViewPageRoutingModule,
    SharedModule
  ],
  declarations: [EstadocitaViewPage]
})
export class EstadocitaViewPageModule {}
