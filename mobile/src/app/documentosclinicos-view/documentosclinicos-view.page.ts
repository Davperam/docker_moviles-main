import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { DocumentosclinicosService } from '../services/documentosclinicos';
import { AuthService } from '../services/auth';

interface DocumentoClinico {
  iddocumento: number;
  idexpediente: number;
  nombredocumento: string;
  rutaarchivo: string;
  tipodocumento: string;
  fechacarga: string;
  activo: number;
}

@Component({
  selector: 'app-documentosclinicos-view',
  templateUrl: './documentosclinicos-view.page.html',
  styleUrls: ['./documentosclinicos-view.page.scss'],
  standalone: false,
})
export class DocumentosclinicosViewPage implements OnInit, OnDestroy {

  documento: DocumentoClinico | null = null;
  mensajeError: string = '';

  archivoUrl: string = '';
  esImagen: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private loadingController: LoadingController,
    private documentosService: DocumentosclinicosService,
    private auth: AuthService
  ) { }

  ngOnInit() {
    this.cargarDocumento();
  }

  ngOnDestroy(): void {
    if (this.archivoUrl) URL.revokeObjectURL(this.archivoUrl);
  }

  async cargarDocumento(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');

    this.documento = null;
    this.mensajeError = '';

    if (!id) {
      this.mensajeError = 'No se recibió el ID del documento clínico.';
      return;
    }

    const loading = await this.loadingController.create({
      message: 'Cargando documento clínico...',
      spinner: 'bubbles',
    });

    await loading.present();

    try {
      this.documento = await firstValueFrom(
        this.documentosService.detalle(Number(id))
      );
      if (this.documento?.rutaarchivo) {
        await this.cargarArchivo(this.documento.rutaarchivo, this.documento.tipodocumento);
      }
    } catch (error) {
      console.error('Error al cargar el documento clínico:', error);
      this.mensajeError = 'Ocurrió un error al cargar el documento clínico.';
    } finally {
      await loading.dismiss();
    }
  }

  private async cargarArchivo(fileId: string, tipo: string): Promise<void> {
    try {
      this.esImagen = tipo?.startsWith('image') || /\.(jpg|jpeg|png|gif|svg|webp)$/i.test(fileId);
      const response = await this.auth.cliente.get<Blob>('/assets/' + fileId, {
        responseType: 'blob',
      });
      if (this.archivoUrl) URL.revokeObjectURL(this.archivoUrl);
      this.archivoUrl = URL.createObjectURL(response.data);
    } catch (error) {
      console.error('Error al cargar el archivo:', error);
    }
  }
}