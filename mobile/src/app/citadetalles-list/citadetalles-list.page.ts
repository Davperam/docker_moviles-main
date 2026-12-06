import { Component } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CitadetallesService, Citadetalle } from '../services/citadetalles';
import { ServiciosService } from '../services/servicios';
import { CitasService, Cita } from '../services/citas';

@Component({
  selector: 'app-citadetalles-list',
  templateUrl: './citadetalles-list.page.html',
  styleUrls: ['./citadetalles-list.page.scss'],
  standalone: false,
})

export class CitadetallesListPage {
  titulo: string = 'Detalles de Citas';
  citadetalles: Citadetalle[] = [];

  serviciosMap = new Map<number, string>();
  citasMap = new Map<number, Cita>();

  constructor(
    private citadetallesService: CitadetallesService,
    private serviciosService: ServiciosService,
    private citasService: CitasService
  ) {}

  ionViewWillEnter(): void {
    void this.cargarCitadetalle();
  }

  async cargarCitadetalle(): Promise<void> {
    try {
      this.citadetalles = await firstValueFrom(this.citadetallesService.listado(1, -1));

      const faltaServicio = this.citadetalles.some(x => typeof x.idservicio !== 'object');
      const faltaCita = this.citadetalles.some(x => typeof x.idcita !== 'object');

      if (faltaServicio) {
        const servicios = await firstValueFrom(this.serviciosService.catalogo());
        this.serviciosMap.clear();
        for (const s of servicios) {
          this.serviciosMap.set(Number(s.idservicio), s.nombre);
        }
      }

      if (faltaCita) {
        const citas = await firstValueFrom(this.citasService.listado(1, -1));
        this.citasMap.clear();
        for (const c of citas) {
          this.citasMap.set(Number(c.idcita), c);
        }
      }
    } catch (error) {
      console.error('Error al cargar los detalles de las citas:', error);
    }
  }

  obtenerNombreServicio(item: Citadetalle): string {
    if (typeof item.idservicio === 'object' && item.idservicio !== null) {
      return item.idservicio.nombre;
    }
    return this.serviciosMap.get(Number(item.idservicio)) ?? `Servicio #${item.idservicio}`;
  }

  obtenerInfoCita(item: Citadetalle): string {
    const cita = typeof item.idcita === 'object' && item.idcita !== null
      ? item.idcita
      : this.citasMap.get(Number(item.idcita));

    if (!cita) return `Cita #${item.idcita}`;

    const paciente = typeof cita.idpaciente === 'object' && cita.idpaciente !== null
      ? ` - ${cita.idpaciente.nombre} ${cita.idpaciente.paterno}`
      : '';

    return `${cita.motivo}${paciente} (${cita.fecha})`;
  }
}