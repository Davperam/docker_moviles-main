import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../components/shared.module';

import { IonicModule } from '@ionic/angular';

import { PacienteImagenPageRoutingModule } from './paciente-imagen-routing.module';

import { PacienteImagenPage } from './paciente-imagen.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PacienteImagenPageRoutingModule, 
    SharedModule
  ],
  declarations: [PacienteImagenPage]
})
export class PacienteImagenPageModule {}
