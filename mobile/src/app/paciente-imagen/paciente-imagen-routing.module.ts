import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PacienteImagenPage } from './paciente-imagen.page';

const routes: Routes = [
  {
    path: '',
    component: PacienteImagenPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PacienteImagenPageRoutingModule {}
