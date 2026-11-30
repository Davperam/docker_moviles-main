import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../services/auth';
import { DentistasService, Dentista } from '../services/dentistas';

interface ImagenRegistro {
  idimagen: number;
  rutaarchivo: string;
}

@Component({
  selector: 'app-dentistas-view',
  templateUrl: './dentistas-view.page.html',
  styleUrls: ['./dentistas-view.page.scss'],
  standalone: false,
})
export class DentistasViewPage  implements OnDestroy {

  dentista: Dentista | null = null;
  imagenUrl: string = '';
  mensajeError: string = '';

  constructor(
    private route: ActivatedRoute,
    private loading: LoadingController,
    private dentistasService: DentistasService,
    private auth: AuthService
  ) { }

  ionViewWillEnter() {
    this.cargarDentista();
  }

  async cargarDentista(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    
    this.dentista = null;
    this.limpiarImagen();
    this.mensajeError = '';

    if (!id) {
      this.mensajeError = 'No se recibió el ID del dentista.';
      return;
    }

    const loading = await this.loading.create({
      message: 'Cargando dentista...',
      spinner: 'bubbles',
    });
    
    await loading.present();

    try {
      this.dentista = await firstValueFrom(
        this.dentistasService.detalle(Number(id))
      );
      if (this.dentista?.idimagenperfil) {
        await this.cargarImagenPerfil(this.dentista.idimagenperfil);
      }
    } catch (error) {
      console.error('Error al cargar el dentista:', error);
      this.mensajeError = 'Ocurrió un error al cargar el dentista.';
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