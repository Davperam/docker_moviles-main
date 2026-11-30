import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../services/auth';
import { Paciente, PacientesService } from '../services/pacientes';

interface ImagenRegistro {
  idimagen: number;
  rutaarchivo: string;
}

@Component({
  selector: 'app-pacientes-view',
  templateUrl: './pacientes-view.page.html',
  styleUrls: ['./pacientes-view.page.scss'],
  standalone: false,
})
export class PacientesViewPage implements OnDestroy {

  paciente: Paciente | null = null;
  imagenUrl: string = '';
  mensajeError: string = '';

  constructor(
    private route: ActivatedRoute,
    private loadingController: LoadingController,
    private pacientesService: PacientesService,
    private auth: AuthService
  ) { }

  ionViewWillEnter(): void {
    void this.cargarPaciente();
  }

  async cargarPaciente(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');

    this.paciente = null;
    this.limpiarImagen();
    this.mensajeError = '';

    if (!id) {
      this.mensajeError = 'No se recibió el ID del paciente.';
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Cargando paciente...',
      spinner: 'bubbles',
    });

    await loading.present();

    try {
      this.paciente = await firstValueFrom(
        this.pacientesService.detalle(Number(id))
      );
      if (this.paciente?.idimagenperfil) {
        await this.cargarImagenPerfil(this.paciente.idimagenperfil);
      }
    } catch (error) {
      console.error('Error al cargar el paciente:', error);
      this.mensajeError = 'Ocurrió un error al cargar el paciente.';
    } finally {
      await loading.dismiss();
    }
  }

  private async cargarImagenPerfil(ref: number | { idimagen: number; rutaarchivo: string }): Promise<void> {
    try {
      let fileId: string | null = null;
      if (typeof ref === 'object' && ref.rutaarchivo) {
        fileId = ref.rutaarchivo;
      } else {
        const imgResponse = await this.auth.cliente.get<{ data: ImagenRegistro }>(
          '/items/imagen/' + ref,
          { params: { fields: 'idimagen,rutaarchivo' } }
        );
        fileId = imgResponse.data.data?.rutaarchivo ?? null;
      }
      if (!fileId) return;

      const blobResponse = await this.auth.cliente.get<Blob>('/assets/' + fileId, {
        responseType: 'blob',
      });
      this.limpiarImagen();
      this.imagenUrl = URL.createObjectURL(blobResponse.data);
    } catch (error) {
      console.error('Error al cargar la imagen de perfil:', error);
    }
  }

  private limpiarImagen(): void {
    if (this.imagenUrl) {
      URL.revokeObjectURL(this.imagenUrl);
      this.imagenUrl = '';
    }
  }

  ngOnDestroy(): void {
    this.limpiarImagen();
  }
}