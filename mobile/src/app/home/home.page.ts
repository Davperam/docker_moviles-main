import { Component } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CitasService, Cita } from '../services/citas';
import { AuthService } from '../services/auth';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage {
  titulo = 'Inicio';
  fechaHoy = '';
  cargando = false;

  citasHoy: Cita[] = [];
  totalHoy = 0;
  terminadas = 0;
  pendientes = 0;

  private estadosMap = new Map<number, string>();

  constructor(
    private citasService: CitasService,
    private auth: AuthService
  ) {}

  ionViewWillEnter(): void {
    void this.cargarResumen();
  }

  private obtenerFechaLocal(): string {
    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  async cargarResumen(): Promise<void> {
    this.cargando = true;
    this.fechaHoy = this.obtenerFechaLocal();

    try {
      const [citas, resEstados] = await Promise.all([
        firstValueFrom(this.citasService.porFecha(this.fechaHoy)),
        this.auth.cliente.get<{ data: { idestadocita: number; nombre: string }[] }>(
          `${environment.apiUrl}/items/estadocita`,
          { params: { limit: -1 } }
        )
      ]);

      this.estadosMap.clear();
      for (const est of resEstados.data.data ?? []) {
        this.estadosMap.set(Number(est.idestadocita), est.nombre ?? '');
      }

      this.citasHoy = citas;
      this.totalHoy = citas.length;

      // Ajusta las palabras clave según los nombres reales de tu tabla estadocita
            this.terminadas = citas.filter(c => {
        const estado = this.obtenerNombreEstado(c).trim().toLowerCase();
        return estado === 'completada';
      }).length;

      this.pendientes = citas.filter(c => {
        const estado = this.obtenerNombreEstado(c).trim().toLowerCase();
        return estado === 'programada' || estado === 'confirmada';
      }).length;
    } catch (error) {
      console.error('Error al cargar el inicio:', error);
    } finally {
      this.cargando = false;
    }
  }

  obtenerNombrePaciente(cita: Cita): string {
    if (typeof cita.idpaciente === 'object' && cita.idpaciente !== null) {
      return `${cita.idpaciente.nombre} ${cita.idpaciente.paterno} ${cita.idpaciente.materno}`.trim();
    }
    return `Paciente #${cita.idpaciente}`;
  }

  obtenerNombreEstado(cita: Cita): string {
    if (typeof cita.idestadocita === 'object' && cita.idestadocita !== null) {
      return cita.idestadocita.nombre ?? '';
    }
    return this.estadosMap.get(Number(cita.idestadocita)) ?? `Estado #${cita.idestadocita}`;
  }

    getColorEstado(cita: Cita): string {
    const estado = this.obtenerNombreEstado(cita).trim().toLowerCase();
    if (estado === 'completada') return 'success';
    if (estado === 'confirmada') return 'primary';
    if (estado === 'programada') return 'warning';
    if (estado === 'cancelada' || estado.includes('no asist')) return 'danger';
    return 'medium';
  }
}