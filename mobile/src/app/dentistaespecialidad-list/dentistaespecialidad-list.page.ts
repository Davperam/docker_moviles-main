import { Component } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { DentistaespecialidadService, Dentistaespecialidad } from '../services/dentistaespecialidad';
import { DentistasService } from '../services/dentistas';
import { EspecialidadService } from '../services/especialidad';

@Component({
  selector: 'app-dentistaespecialidad-list',
  templateUrl: './dentistaespecialidad-list.page.html',
  styleUrls: ['./dentistaespecialidad-list.page.scss'],
  standalone: false,
})
export class DentistaespecialidadListPage {
  titulo: string = 'Especialidades Dentistas';
  dentistaespecialidad: Dentistaespecialidad[] = [];

  especialidadesMap = new Map<number, string>();
  dentistasMap = new Map<number, string>();

  constructor(
    private dentistaEspService: DentistaespecialidadService,
    private dentistasService: DentistasService,
    private especialidadService: EspecialidadService
  ) {}

  ionViewWillEnter(): void {
    void this.cargarDentistaespecialidad();
  }

  async cargarDentistaespecialidad(): Promise<void> {
    try {
      this.dentistaespecialidad = await firstValueFrom(
        this.dentistaEspService.listado(1, -1)
      );

      const faltaEsp = this.dentistaespecialidad.some(x => typeof x.idespecialidad !== 'object');
      const faltaDen = this.dentistaespecialidad.some(x => typeof x.iddentista !== 'object');

      if (faltaEsp) {
        const especialidades = await firstValueFrom(this.especialidadService.listado(1, -1));
        this.especialidadesMap.clear();
        for (const e of especialidades) {
          this.especialidadesMap.set(Number(e.idespecialidad), e.nombre);
        }
      }

      if (faltaDen) {
        const dentistas = await firstValueFrom(this.dentistasService.listado(1, -1));
        this.dentistasMap.clear();
        for (const d of dentistas) {
          this.dentistasMap.set(Number(d.iddentista), `Dr(a). ${d.nombre} ${d.paterno} ${d.materno}`.trim());
        }
      }
    } catch (error) {
      console.error('Error al cargar las dentistaespecialidades:', error);
    }
  }

  obtenerNombreEspecialidad(item: Dentistaespecialidad): string {
    if (typeof item.idespecialidad === 'object' && item.idespecialidad !== null) {
      return item.idespecialidad.nombre;
    }
    return this.especialidadesMap.get(Number(item.idespecialidad)) ?? `Especialidad #${item.idespecialidad}`;
  }

  obtenerNombreDentista(item: Dentistaespecialidad): string {
    if (typeof item.iddentista === 'object' && item.iddentista !== null) {
      return `Dr(a). ${item.iddentista.nombre} ${item.iddentista.paterno} ${item.iddentista.materno}`.trim();
    }
    return this.dentistasMap.get(Number(item.iddentista)) ?? `Dentista #${item.iddentista}`;
  }
}