import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth';


interface ImagenRegistro {
  idimagen: number;
  rutaarchivo: string;
}

@Component({
  selector: 'app-paciente-imagen',
  templateUrl: './paciente-imagen.page.html',
  styleUrls: ['./paciente-imagen.page.scss'],
  standalone: false,
})
export class PacienteImagenPage implements OnInit, OnDestroy {
  idPaciente = 0;
  archivo: File | null = null;
  imagenUrl = '';
  mensaje = '';
  enviando = false;

  constructor(private route: ActivatedRoute, private auth: AuthService) {}

  async ngOnInit(): Promise<void> {
    this.idPaciente = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(this.idPaciente) || this.idPaciente < 1) {
      this.mensaje = 'Selecciona un paciente válido.';
      return;
    }

    try {
      const response = await this.auth.cliente.get<{
        data: { idimagenperfil: number | ImagenRegistro | null };
      }>('/items/paciente/' + this.idPaciente, {
        params: { fields: 'idimagenperfil' },
      });

      const ref = response.data.data.idimagenperfil;
      if (ref) {
        const fileId = await this.obtenerRutaArchivo(ref);
        if (fileId) {
          await this.mostrar(fileId);
        }
      }
    } catch {
      this.mensaje = 'No fue posible cargar la imagen del paciente.';
    }
  }

  private async obtenerRutaArchivo(ref: number | ImagenRegistro): Promise<string | null> {
    if (typeof ref === 'object' && ref.rutaarchivo) {
      return ref.rutaarchivo;
    }
    const imgResponse = await this.auth.cliente.get<{ data: ImagenRegistro }>(
      '/items/imagen/' + ref,
      { params: { fields: 'idimagen,rutaarchivo' } }
    );
    return imgResponse.data.data?.rutaarchivo ?? null;
  }

  onFileSelected(event: Event): void {
    this.archivo = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.mensaje = '';
  }

  private async mostrar(fileId: string): Promise<void> {
    const response = await this.auth.cliente.get<Blob>('/assets/' + fileId, {
      responseType: 'blob',
    });
    if (this.imagenUrl) {
      URL.revokeObjectURL(this.imagenUrl);
    }
    this.imagenUrl = URL.createObjectURL(response.data);
  }

  async subir(): Promise<void> {
    if (!this.archivo || this.idPaciente < 1) return;
    this.enviando = true;
    this.mensaje = '';

    try {
      const datos = new FormData();
      datos.append('file', this.archivo);
      const fileResponse = await this.auth.cliente.post<{ data: { id: string } }>(
        '/files',
        datos
      );
      const fileId = fileResponse.data.data.id;

      const imagenResponse = await this.auth.cliente.post<{ data: { idimagen: number } }>(
        '/items/imagen',
        {
          nombrearchivo: this.archivo.name,
          rutaarchivo: fileId,
          tipo_mime: this.archivo.type || 'image/jpeg',
          tamanobytes: this.archivo.size,
          activo: 1,
        }
      );
      const idImagen = imagenResponse.data.data.idimagen;

      await this.auth.cliente.patch('/items/paciente/' + this.idPaciente, {
        idimagenperfil: idImagen,
      });

      await this.mostrar(fileId);
      this.mensaje = 'Imagen guardada en el paciente.';
    } catch {
      this.mensaje =
        'No fue posible guardar la imagen. Revisa el archivo y los permisos en Directus.';
    } finally {
      this.enviando = false;
    }
  }

  ngOnDestroy(): void {
    if (this.imagenUrl) {
      URL.revokeObjectURL(this.imagenUrl);
    }
  }
}
