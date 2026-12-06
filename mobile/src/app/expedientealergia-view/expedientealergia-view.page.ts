import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { ExpedientealergiaService, ExpedienteAlergia } from '../services/expedientealergia';
import { AlergiasService } from '../services/alergia-service';
import { ExpedienteclinicoService } from '../services/expedienteclinico';

@Component({
  selector: 'app-expedientealergia-view',
  templateUrl: './expedientealergia-view.page.html',
  styleUrls: ['./expedientealergia-view.page.scss'],
  standalone: false,
})
export class ExpedientealergiaViewPage {
  expedienteAlergia: ExpedienteAlergia | null = null;
  mensajeError: string = '';

  constructor(
    private route: ActivatedRoute,
    private loadingController: LoadingController,
    private expedienteAlergiaService: ExpedientealergiaService,
    private alergiasService: AlergiasService,
    private expedientesService: ExpedienteclinicoService
  ) {}

  ionViewWillEnter(): void {
    void this.cargarExpedienteAlergia();
  }

  async cargarExpedienteAlergia(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');

    this.expedienteAlergia = null;
    this.mensajeError = '';

    if (!id) {
      this.mensajeError = 'No se recibió el ID del expediente de alergia.';
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Cargando expediente de alergia...',
      spinner: 'bubbles',
    });

    await loading.present();

    try {
      const detalle = await firstValueFrom(this.expedienteAlergiaService.detalle(Number(id)));

      if (typeof detalle.idalergia === 'object' && detalle.idalergia !== null) {
        detalle.alergiaDetalle = detalle.idalergia;
      } else if (detalle.idalergia) {
        try {
          detalle.alergiaDetalle = await firstValueFrom(
            this.alergiasService.detalle(Number(detalle.idalergia))
          );
        } catch (err) {
          console.warn('No se pudo obtener la alergia por separado:', err);
        }
      }

      if (typeof detalle.idexpediente === 'object' && detalle.idexpediente !== null) {
        detalle.expedienteDetalle = detalle.idexpediente;
      } else if (detalle.idexpediente) {
        try {
          detalle.expedienteDetalle = await firstValueFrom(
            this.expedientesService.detalle(Number(detalle.idexpediente))
          );
        } catch (err) {
          console.warn('No se pudo obtener el expediente por separado:', err);
        }
      }

      this.expedienteAlergia = detalle;
    } catch (error) {
      console.error('Error al cargar el expediente de alergia:', error);
      this.mensajeError = 'Ocurrió un error al cargar el expediente de alergia.';
    } finally {
      await loading.dismiss();
    }
  }

  obtenerNombrePaciente(detalle: ExpedienteAlergia): string {
    const pac = detalle.expedienteDetalle?.idpaciente;
    if (typeof pac === 'object' && pac !== null) {
      return `${pac.nombre} ${pac.paterno} ${pac.materno}`.trim();
    }
    return pac ? `Paciente #${pac}` : 'Sin paciente';
  }
}