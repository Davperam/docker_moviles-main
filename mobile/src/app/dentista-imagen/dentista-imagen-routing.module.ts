import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DentistaImagenPage } from './dentista-imagen.page';

const routes: Routes = [
  {
    path: '',
    component: DentistaImagenPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DentistaImagenPageRoutingModule {}
