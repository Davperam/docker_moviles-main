import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { CitadetallesService, Citadetalle } from '../services/citadetalles';
import { ServiciosService } from '../services/servicios';
import { CitasService } from '../services/citas';

@Component({
  selector: 'app-citadetalles-view',
  templateUrl: './citadetalles-view.page.html',
  styleUrls: ['./citadetalles-view.page.scss'],
  standalone: false,
})
export class CitadetallesViewPage {
  titulo: string = 'Detalles de Cita';
  citadetalle: Citadetalle | null = null;
  mensajeError: string = '';

  constructor(
    private route: ActivatedRoute,
    private loading: LoadingController,
    private citadetallesService: CitadetallesService,
    private serviciosService: ServiciosService,
    private citasService: CitasService
  ) {}

  ionViewWillEnter(): void {
    void this.cargarCitadetalle();
  }

  async cargarCitadetalle(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');

    this.citadetalle = null;
    this.mensajeError = '';

    if (!id) {
      this.mensajeError = 'No se recibió el ID del detalle de la cita.';
      return;
    }

    const loading = await this.loading.create({
      message: 'Cargando detalle de la cita...',
      spinner: 'bubbles',
    });

    await loading.present();

    try {
      const detalle = await firstValueFrom(this.citadetallesService.detalle(Number(id)));

      if (typeof detalle.idservicio === 'object' && detalle.idservicio !== null) {
        detalle.servicioDetalle = detalle.idservicio;
      } else if (detalle.idservicio) {
        try {
          detalle.servicioDetalle = await firstValueFrom(
            this.serviciosService.detalle(Number(detalle.idservicio))
          );
        } catch (err) {
          console.warn('No se pudo obtener el servicio por separado:', err);
        }
      }

      if (typeof detalle.idcita === 'object' && detalle.idcita !== null) {
        detalle.citaDetalle = detalle.idcita;
      } else if (detalle.idcita) {
        try {
          detalle.citaDetalle = await firstValueFrom(
            this.citasService.detalle(Number(detalle.idcita))
          );
        } catch (err) {
          console.warn('No se pudo obtener la cita por separado:', err);
        }
      }

      this.citadetalle = detalle;
    } catch (error) {
      console.error('Error al cargar el detalle de la cita:', error);
      this.mensajeError = 'Ocurrió un error al cargar el detalle de la cita.';
    } finally {
      await loading.dismiss();
    }
  }

  obtenerNombrePaciente(detalle: Citadetalle): string {
    const pac = detalle.citaDetalle?.idpaciente;
    if (typeof pac === 'object' && pac !== null) {
      return `${pac.nombre} ${pac.paterno}`.trim();
    }
    return pac ? `Paciente #${pac}` : 'Sin paciente';
  }
}