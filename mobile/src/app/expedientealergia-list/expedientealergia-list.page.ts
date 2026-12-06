import { Component } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ExpedientealergiaService, ExpedienteAlergia } from '../services/expedientealergia';
import { AlergiasService } from '../services/alergia-service';
import { ExpedienteclinicoService, ExpedienteClinico } from '../services/expedienteclinico';

@Component({
  selector: 'app-expedientealergia-list',
  templateUrl: './expedientealergia-list.page.html',
  styleUrls: ['./expedientealergia-list.page.scss'],
  standalone: false,
})
export class ExpedientealergiaListPage {
  titulo: string = 'Expediente de Alergias';
  expedienteAlergias: ExpedienteAlergia[] = [];

  alergiasMap = new Map<number, string>();
  expedientesMap = new Map<number, ExpedienteClinico>();

  constructor(
    private expedienteAlergiaService: ExpedientealergiaService,
    private alergiasService: AlergiasService,
    private expedientesService: ExpedienteclinicoService
  ) {}

  ionViewWillEnter(): void {
    void this.cargarExpedienteAlergia();
  }

  async cargarExpedienteAlergia(): Promise<void> {
    try {
      this.expedienteAlergias = await firstValueFrom(this.expedienteAlergiaService.listado(1, -1));

      const faltaAlergia = this.expedienteAlergias.some(x => typeof x.idalergia !== 'object');
      const faltaExpediente = this.expedienteAlergias.some(x => typeof x.idexpediente !== 'object');

      if (faltaAlergia) {
        const alergias = await firstValueFrom(this.alergiasService.listado(1, -1));
        this.alergiasMap.clear();
        for (const a of alergias) {
          this.alergiasMap.set(Number(a.idalergia), a.nombre);
        }
      }

      if (faltaExpediente) {
        const expedientes = await firstValueFrom(this.expedientesService.listado(1, -1));
        this.expedientesMap.clear();
        for (const e of expedientes) {
          this.expedientesMap.set(Number(e.idexpediente), e);
        }
      }
    } catch (error) {
      console.error('Error al cargar los expedientes de alergia:', error);
    }
  }

  obtenerNombreAlergia(item: ExpedienteAlergia): string {
    if (typeof item.idalergia === 'object' && item.idalergia !== null) {
      return item.idalergia.nombre;
    }
    return this.alergiasMap.get(Number(item.idalergia)) ?? `Alergia #${item.idalergia}`;
  }

  obtenerInfoExpediente(item: ExpedienteAlergia): string {
    const exp = typeof item.idexpediente === 'object' && item.idexpediente !== null
      ? item.idexpediente
      : this.expedientesMap.get(Number(item.idexpediente));

    if (!exp) return `Expediente #${item.idexpediente}`;

    if (typeof exp.idpaciente === 'object' && exp.idpaciente !== null) {
      const nombre = `${exp.idpaciente.nombre} ${exp.idpaciente.paterno} ${exp.idpaciente.materno}`.trim();
      return `${nombre} (Exp. #${exp.idexpediente})`;
    }
    return `Expediente #${exp.idexpediente}`;
  }
}