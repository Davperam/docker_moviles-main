import { Component} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { OdontogramasService, Odontograma } from '../services/odontogramas';
import { ExpedienteclinicoService } from '../services/expedienteclinico';


@Component({
  selector: 'app-odontogramas-view',
  templateUrl: './odontogramas-view.page.html',
  styleUrls: ['./odontogramas-view.page.scss'],
  standalone: false,
})
export class OdontogramasViewPage{

  odontograma: Odontograma | null = null;
  mensajeError: string = '';

  constructor(
    private route: ActivatedRoute,
    private loadingController: LoadingController,
    private odontogramasService: OdontogramasService,
    private expedienteService: ExpedienteclinicoService
  ) { }

  ionViewWillEnter() {
    this.cargarOdontograma();
  }

  async cargarOdontograma(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');

    this.odontograma = null;
    this.mensajeError = '';

    if (!id) {
      this.mensajeError = 'No se recibió el ID del odontograma.';
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Cargando odontograma...',
      spinner: 'bubbles',
    });

    await loading.present();

    try {
      const o = await firstValueFrom(
        this.odontogramasService.detalle(Number(id))
      );

      if (typeof o.idexpediente === 'object' && o.idexpediente !== null) {
        const pac = o.idexpediente.idpaciente;
        if (typeof pac === 'object' && pac !== null) {
          o.nombrePaciente = `${pac.nombre ?? ''} ${pac.paterno ?? ''} ${pac.materno ?? ''}`.trim();
        }
      }

      // Respaldo si Directus no expandió el expediente/paciente
      if (!o.nombrePaciente && o.idexpediente) {
        const idExp = typeof o.idexpediente === 'object'
          ? o.idexpediente.idexpediente
          : Number(o.idexpediente);

        try {
          const exp = await firstValueFrom(this.expedienteService.detalle(idExp));
          if (typeof exp.idpaciente === 'object' && exp.idpaciente !== null) {
            o.nombrePaciente = `${exp.idpaciente.nombre ?? ''} ${exp.idpaciente.paterno ?? ''} ${exp.idpaciente.materno ?? ''}`.trim();
          }
        } catch (err) {
          console.warn('No se pudo obtener el paciente del expediente:', err);
        }
      }

      this.odontograma = o;
    } catch (error) {
      console.error('Error al cargar el odontograma:', error);
      this.mensajeError = 'Ocurrió un error al cargar el odontograma.';
    } finally {
      await loading.dismiss();
    }
  }

  obtenerNumeroExpediente(detalle: Odontograma): number {
    return typeof detalle.idexpediente === 'object' && detalle.idexpediente !== null
      ? detalle.idexpediente.idexpediente
      : Number(detalle.idexpediente);
  }
}