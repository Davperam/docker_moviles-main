import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertController, ModalController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { DocumentosclinicosService } from '../services/documentosclinicos';
import { AuthService } from '../services/auth';
import { ImagenesService } from '../services/imagenes';

interface DocumentoGuardar {
  idexpediente: number;
  nombredocumento: string;
  rutaarchivo: string;
  tipodocumento: string;
  activo: number;
}

@Component({
  selector: 'app-documentosclinicos-form',
  templateUrl: './documentosclinicos-form.page.html',
  styleUrls: ['./documentosclinicos-form.page.scss'],
  standalone: false,
})
export class DocumentosclinicosFormPage implements OnInit {

  archivoSeleccionado: File | null = null;
  archivoUrl = '';
  esImagen = false;

  @Input() id?: number;

  documentoForm!: FormGroup;
  cargando: boolean = false;
  guardando: boolean = false;
  
  expedientesList: any[] = [];


  mensajesValidacion: Record<string, Record<string, string>> = {
    idexpediente: {
      required: 'El expediente es obligatorio.'
    },
    nombredocumento: {
      required: 'El nombre del documento es obligatorio.',
      maxlength: 'El nombre no debe superar los 100 caracteres.'
    },
    rutaarchivo: {
      required: 'La ruta del archivo es obligatoria.'
    },
    tipodocumento: {
      required: 'El tipo de documento es obligatorio.',
      maxlength: 'El tipo de documento no debe superar los 100 caracteres.'
    },
    activo: {
      required: 'El campo activo es obligatorio.'
    }
  };

  constructor(
    private formBuilder: FormBuilder,
    private alertController: AlertController,
    private modalController: ModalController,
    private documentosService: DocumentosclinicosService, 
    private auth: AuthService,
    private imagenesService: ImagenesService
  ) { }

  get esEdicion(): boolean {
    return this.id !== undefined;
  }

  async ngOnInit(): Promise<void> {
    this.crearFormulario();
    await this.cargarExpedientes();

    if (this.esEdicion) {
      await this.cargarDocumento();
    }
  }

  private crearFormulario(): void {
    this.documentoForm = this.formBuilder.group({
      idexpediente: ['', [Validators.required]],
      nombredocumento: ['', [Validators.required, Validators.maxLength(100)]],
      rutaarchivo: ['', [Validators.required]],
      tipodocumento: ['', [Validators.required, Validators.maxLength(100)]],
      activo: [1, [Validators.required]]
    });
  }

  async cargarExpedientes(): Promise<void> {
    try {
      this.expedientesList = await firstValueFrom(this.documentosService.expedientes());
    } catch (error) {
      console.error('Error al cargar la lista de expedientes:', error);
    }
  }

  private async cargarDocumento(): Promise<void> {
    if (this.id === undefined) {
      return;
    }

    this.cargando = true;

    try {
      const doc = await firstValueFrom(this.documentosService.detalle(this.id));

      this.documentoForm.patchValue({
        idexpediente: doc.idexpediente,
        nombredocumento: doc.nombredocumento,
        rutaarchivo: doc.rutaarchivo,
        tipodocumento: doc.tipodocumento,
        activo: doc.activo
      });

      if (doc.rutaarchivo) {
        try {
          this.esImagen = (doc.tipodocumento || '').startsWith('image');
          const blob = await this.imagenesService.obtener(doc.rutaarchivo);
          if (this.archivoUrl) URL.revokeObjectURL(this.archivoUrl);
          this.archivoUrl = URL.createObjectURL(blob);
        } catch {
          // No se pudo cargar el archivo existente
        }
      }

    } catch (error) {
      console.error('Error al cargar el documento clínico:', error);

      const alerta = await this.alertController.create({
        header: 'Error',
        message: 'No fue posible cargar los datos del documento. Revisa la conexión y los permisos de lectura en Directus.',
        buttons: ['Aceptar']
      });

      await alerta.present();
    } finally {
      this.cargando = false;
    }
  }

  getError(controlName: string): string {
    const control = this.documentoForm.get(controlName);
    if (!control || !control.errors || !(control.touched || control.dirty)) {
      return '';
    }
    const tipoError = Object.keys(control.errors)[0];
    return this.mensajesValidacion[controlName]?.[tipoError] ?? 'El valor ingresado no es válido.';
  }

  /* Método de selector de archivos */
  onFileSelected(event: Event): void {
    this.archivoSeleccionado = (event.target as HTMLInputElement).files?.[0] ?? null;
    if (this.archivoSeleccionado) {
      this.documentoForm.patchValue({ rutaarchivo: 'pendiente' });
    }
  }

  async cerrarModal(): Promise<void> {
    await this.modalController.dismiss({ guardado: false });
  }

  async guardarDocumento(): Promise<void> {
    if (this.documentoForm.invalid) {
      this.documentoForm.markAllAsTouched();
      return;
    }

    this.guardando = true;
        const valores = this.documentoForm.value;

    // Subir archivo a Directus si se seleccionó uno nuevo
    let rutaFinal = valores.rutaarchivo?.trim() ?? '';
    if (this.archivoSeleccionado) {
      try {
        if (this.archivoSeleccionado) {
          const fileId = await this.imagenesService.subir(this.archivoSeleccionado);
          this.documentoForm.patchValue({
            rutaarchivo: fileId,
            tipodocumento: this.archivoSeleccionado.type || 'application/octet-stream'
          });
          this.archivoSeleccionado = null;
        }
      } catch {
        const alerta = await this.alertController.create({
          header: 'Error',
          message: 'No fue posible subir el archivo a Directus.',
          buttons: ['Aceptar']
        });
        await alerta.present();
        this.guardando = false;
        return;
      }
    }

    const documento: DocumentoGuardar = {
      idexpediente: Number(valores.idexpediente) || 0,
      nombredocumento: valores.nombredocumento?.trim() ?? '',
      rutaarchivo: rutaFinal,
      tipodocumento: valores.tipodocumento?.trim() ?? '',
      activo: Number(valores.activo) || 1
    };

    try {
      if (this.esEdicion && this.id !== undefined) {
        await firstValueFrom(this.documentosService.actualizar(this.id, documento));
      } else {
        await firstValueFrom(this.documentosService.crear(documento));
      }

      const alerta = await this.alertController.create({
        header: this.esEdicion ? 'Documento actualizado' : 'Documento guardado',
        message: this.esEdicion ? 'El documento clínico fue actualizado correctamente.' : 'El documento clínico fue registrado correctamente.',
        buttons: ['Aceptar']
      });

      await alerta.present();
      await alerta.onDidDismiss();

      await this.modalController.dismiss({ guardado: true });
    } catch (error: any) {
      console.error('Error al guardar el documento:', error);

      const alerta = await this.alertController.create({
        header: 'Error',
        message: this.esEdicion ? 'No fue posible actualizar el documento.' : 'No fue posible guardar el documento clínico.',
        buttons: ['Aceptar']
      });

      await alerta.present();
    } finally {
      this.guardando = false;
    }
  }

  onArchivoSeleccionado(event: Event): void {
    this.archivoSeleccionado = (event.target as HTMLInputElement).files?.[0] ?? null;
    if (this.archivoSeleccionado) {
      this.esImagen = this.archivoSeleccionado.type.startsWith('image');
      if (this.archivoUrl) URL.revokeObjectURL(this.archivoUrl);
      this.archivoUrl = URL.createObjectURL(this.archivoSeleccionado);
      this.documentoForm.patchValue({ rutaarchivo: 'pendiente' });
    }
  }

  ngOnDestroy(): void {
    if (this.archivoUrl) URL.revokeObjectURL(this.archivoUrl);
  }
}