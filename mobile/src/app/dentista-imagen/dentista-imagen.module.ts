import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DentistaImagenPageRoutingModule } from './dentista-imagen-routing.module';

import { DentistaImagenPage } from './dentista-imagen.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DentistaImagenPageRoutingModule
  ],
  declarations: [DentistaImagenPage]
})
export class DentistaImagenPageModule {}
