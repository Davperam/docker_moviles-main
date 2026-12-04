import { Component,  } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { CitasService, Cita } from '../services/citas';
import { Paciente, PacientesService } from '../services/pacientes';


@Component({
  selector: 'app-citas-veiw',
  templateUrl: './citas-veiw.page.html',
  styleUrls: ['./citas-veiw.page.scss'],
  standalone: false,
})
export class CitasVeiwPage  {

  cita: Cita | null = null;
  mensajeError: string = '';

  constructor(
    private route: ActivatedRoute,
    private loading: LoadingController,
    private citasService: CitasService,
    private pacienteService: PacientesService
  ) { }

  ionViewWillEnter() {
    this.cargarCita();
  }

  async cargarCita(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');

    this.cita = null;
    this.mensajeError = '';

    if (!id) {
      this.mensajeError = 'No se recibió el ID de la cita.';
      return;
    }

    const loading = await this.loading.create({
      message: 'Cargando cita...',
      spinner: 'bubbles',
    });

    await loading.present();
    
    try {
      // 1. Traemos la cita desde Directus usando el id de la URL
      const cita = await firstValueFrom(this.citasService.detalle(Number(id)));

      // 2. Si Directus ya expandió idpaciente como objeto gracias a "fields", lo usamos directo
      if (typeof cita.idpaciente === 'object' && cita.idpaciente !== null) {
        cita.pacienteDetalle = cita.idpaciente;
      }
      // 3. Respaldo: si Directus solo devolvió el número (FK), consultamos al paciente por su ID
      else if (cita.idpaciente) {
        try {
          cita.pacienteDetalle = await firstValueFrom(
            this.pacienteService.detalle(Number(cita.idpaciente))
          );
        } catch (err) {
          console.warn('No se pudo obtener el nombre del paciente por separado:', err);
        }
      }

      // 4. Asignamos al final para que la vista ya reciba cita + pacienteDetalle juntos
      this.cita = cita;
    } catch (error) {
      console.error('Error al cargar la cita:', error);
      this.mensajeError = 'No se pudo cargar la cita. Revisa el ID, la conexión y los permisos de lectura.';
    } finally {
      await loading.dismiss();
    }
  }
}