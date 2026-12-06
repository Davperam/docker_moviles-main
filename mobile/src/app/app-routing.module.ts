import { authGuard } from './services/auth.guard';
import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
/*    {
    path: '',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  }, */
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadChildren: () =>
      import('./login/login.module').then((m) => m.LoginPageModule),
  },
  {
    path: 'registro',
    loadChildren: () =>
      import('./registro/registro.module').then((m) => m.RegistroPageModule),
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./home/home.module').then((m) => m.HomePageModule),
  },
  {
    path: 'alergia-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./alergia-list/alergia-list.module').then(
        (m) => m.AlergiaListPageModule,
      ),
  },
  {
    path: 'alergia-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./alergia-form/alergia-form.module').then(
        (m) => m.AlergiaFormPageModule,
      ),
  },
  {
    path: 'citas-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./citas-list/citas-list.module').then(
        (m) => m.CitasListPageModule,
      ),
  },
  {
    path: 'citas-veiw/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./citas-veiw/citas-veiw.module').then(
        (m) => m.CitasVeiwPageModule,
      ),
  },
  {
    path: 'citadetalles-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./citadetalles-list/citadetalles-list.module').then(
        (m) => m.CitadetallesListPageModule,
      ),
  },
  {
    path: 'citadetalles-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./citadetalles-view/citadetalles-view.module').then(
        (m) => m.CitadetallesViewPageModule,
      ),
  },
  {
    path: 'citadetalles-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./citadetalles-form/citadetalles-form.module').then(
        (m) => m.CitadetallesFormPageModule,
      ),
  },
  {
    path: 'citas-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./citas-form/citas-form.module').then(
        (m) => m.CitasFormPageModule,
      ),
  },
  {
    path: 'dentistas-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./dentistas-list/dentistas-list.module').then(
        (m) => m.DentistasListPageModule,
      ),
  },
  {
    path: 'dentistas-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./dentistas-view/dentistas-view.module').then(
        (m) => m.DentistasViewPageModule,
      ),
  },
  {
    path: 'dentistas-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./dentistas-form/dentistas-form.module').then(
        (m) => m.DentistasFormPageModule,
      ),
  },
  {
    path: 'dentistaespecialidad-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./dentistaespecialidad-list/dentistaespecialidad-list.module').then(
        (m) => m.DentistaespecialidadListPageModule,
      ),
  },
  {
    path: 'dentistaespecialidad-view',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./dentistaespecialidad-view/dentistaespecialidad-view.module').then(
        (m) => m.DentistaespecialidadViewPageModule,
      ),
  },
  {
    path: 'dentistaespecialidad-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./dentistaespecialidad-form/dentistaespecialidad-form.module').then(
        (m) => m.DentistaespecialidadFormPageModule,
      ),
  },
  {
    path: 'documentosclinicos-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./documentosclinicos-list/documentosclinicos-list.module').then(
        (m) => m.DocumentosclinicosListPageModule,
      ),
  },
  {
    path: 'documentosclinicos-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./documentosclinicos-view/documentosclinicos-view.module').then(
        (m) => m.DocumentosclinicosViewPageModule,
      ),
  },
  {
    path: 'documentosclinicos-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./documentosclinicos-form/documentosclinicos-form.module').then(
        (m) => m.DocumentosclinicosFormPageModule,
      ),
  },
  {
    path: 'especialidad-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./especialidad-list/especialidad-list.module').then(
        (m) => m.EspecialidadListPageModule,
      ),
  },
  {
    path: 'especialidad-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./especialidad-view/especialidad-view.module').then(
        (m) => m.EspecialidadViewPageModule,
      ),
  },
  {
    path: 'estadocita-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./estadocita-list/estadocita-list.module').then(
        (m) => m.EstadocitaListPageModule,
      ),
  },
  {
    path: 'estadocita-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./estadocita-view/estadocita-view.module').then(
        (m) => m.EstadocitaViewPageModule,
      ),
  },
  {
    path: 'estadocita-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./estadocita-form/estadocita-form.module').then(
        (m) => m.EstadocitaFormPageModule,
      ),
  },
  {
    path: 'expedientealergia-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./expedientealergia-list/expedientealergia-list.module').then(
        (m) => m.ExpedientealergiaListPageModule,
      ),
  },
  {
    path: 'expedientealergia-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./expedientealergia-view/expedientealergia-view.module').then(
        (m) => m.ExpedientealergiaViewPageModule,
      ),
  },
  {
    path: 'expedienteclinico-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./expedienteclinico-list/expedienteclinico-list.module').then(
        (m) => m.ExpedienteclinicoListPageModule,
      ),
  },
  {
    path: 'expedienteclinico-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./expedienteclinico-view/expedienteclinico-view.module').then(
        (m) => m.ExpedienteclinicoViewPageModule,
      ),
  },
  {
    path: 'expedientemedicamento-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./expedientemedicamento-list/expedientemedicamento-list.module').then(
        (m) => m.ExpedientemedicamentoListPageModule,
      ),
  },
  {
    path: 'expedientemedicamento-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./expedientemedicamento-view/expedientemedicamento-view.module').then(
        (m) => m.ExpedientemedicamentoViewPageModule,
      ),
  },
  {
    path: 'medicamentos-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./medicamentos-list/medicamentos-list.module').then(
        (m) => m.MedicamentosListPageModule,
      ),
  },
  /*  {
    path: 'medicamentos-view/:id',
    canActivate: [authGuard],
    loadChildren: () => import('./medicamentos-view/medicamentos-view.module').then( m => m.MedicamentosViewPageModule)
  }, */
  {
    path: 'metodopago-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./metodopago-list/metodopago-list.module').then(
        (m) => m.MetodopagoListPageModule,
      ),
  },
  {
    path: 'metodopago-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./metodopago-view/metodopago-view.module').then(
        (m) => m.MetodopagoViewPageModule,
      ),
  },
  {
    path: 'notaclinica-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./notaclinica-list/notaclinica-list.module').then(
        (m) => m.NotaclinicaListPageModule,
      ),
  },
  {
    path: 'notaclinica-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./notaclinica-view/notaclinica-view.module').then(
        (m) => m.NotaclinicaViewPageModule,
      ),
  },
  {
    path: 'notaclinica-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./notaclinica-form/notaclinica-form.module').then(
        (m) => m.NotaclinicaFormPageModule,
      ),
  },
  {
    path: 'odontogramas-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./odontogramas-list/odontogramas-list.module').then(
        (m) => m.OdontogramasListPageModule,
      ),
  },
  {
    path: 'odontogramas-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./odontogramas-view/odontogramas-view.module').then(
        (m) => m.OdontogramasViewPageModule,
      ),
  },
  {
    path: 'odontogramas-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./odontogramas-form/odontogramas-form.module').then(
        (m) => m.OdontogramasFormPageModule,
      ),
  },
  {
    path: 'pacientes-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pacientes-list/pacientes-list.module').then(
        (m) => m.PacientesListPageModule,
      ),
  },
  {
    path: 'pacientes-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pacientes-view/pacientes-view.module').then(
        (m) => m.PacientesViewPageModule,
      ),
  },
  {
    path: 'pacientes-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pacientes-form/pacientes-form.module').then(
        (m) => m.PacientesFormPageModule,
      ),
  },
  {
    path: 'pagos-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pagos-list/pagos-list.module').then(
        (m) => m.PagosListPageModule,
      ),
  },
  {
    path: 'pagos-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pagos-view/pagos-view.module').then(
        (m) => m.PagosViewPageModule,
      ),
  },
  {
    path: 'pagos-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./pagos-form/pagos-form.module').then(
        (m) => m.PagosFormPageModule,
      ),
  },
  {
    path: 'servicios-list',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./servicios-list/servicios-list.module').then(
        (m) => m.ServiciosListPageModule,
      ),
  },
  {
    path: 'servicios-view/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./servicios-view/servicios-view.module').then(
        (m) => m.ServiciosViewPageModule,
      ),
  },
  {
    path: 'servicios-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./servicios-form/servicios-form.module').then(
        (m) => m.ServiciosFormPageModule,
      ),
  },
  {
    path: 'expedienteclinico-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./expedienteclinico-form/expedienteclinico-form.module').then(
        (m) => m.ExpedienteclinicoFormPageModule,
      ),
  },
  {
    path: 'medicamentos-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./medicamentos-form/medicamentos-form.module').then(
        (m) => m.MedicamentosFormPageModule,
      ),
  },
  {
    path: 'especialidad-form',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./especialidad-form/especialidad-form.module').then(
        (m) => m.EspecialidadFormPageModule,
      ),
  },
  {
    path: 'paciente-citas/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./paciente-citas/paciente-citas.module').then(
        (m) => m.PacienteCitasPageModule,
      ),
  },
  {
    path: 'paciente-expediente/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./paciente-expediente/paciente-expediente.module').then(
        (m) => m.PacienteExpedientePageModule,
      ),
  },
  {
    path: 'paciente-odontogramas/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./paciente-odontogramas/paciente-odontogramas.module').then(
        (m) => m.PacienteOdontogramasPageModule,
      ),
  },
  {
    path: 'paciente-alergias/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./paciente-alergias/paciente-alergias.module').then(
        (m) => m.PacienteAlergiasPageModule,
      ),
  },
  {
    path: 'paciente-notaclinica/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./paciente-notaclinica/paciente-notaclinica.module').then(
        (m) => m.PacienteNotaclinicaPageModule,
      ),
  },
  {
    path: 'paciente-medicamentos/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./paciente-medicamentos/paciente-medicamentos.module').then(
        (m) => m.PacienteMedicamentosPageModule,
      ),
  },
  {
    path: 'paciente-imagen/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./paciente-imagen/paciente-imagen.module').then(
        (m) => m.PacienteImagenPageModule,
      ),
  },

  {
    path: 'dentista-imagen/:id',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./dentista-imagen/dentista-imagen.module').then(
        (m) => m.DentistaImagenPageModule,
      ),
  },
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
