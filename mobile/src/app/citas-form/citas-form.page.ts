import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import { AlertController, ModalController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import axios from 'axios';
import { environment } from '../../environments/environment';
import { CitasService, CitaGuardar } from '../services/citas';
import { Servicio, ServiciosService } from '../services/servicios';


@Component({
  selector: 'app-citas-form',
  templateUrl: './citas-form.page.html',
  styleUrls: ['./citas-form.page.scss'],
  standalone: false,
})
export class CitasFormPage implements OnInit {

  @Input() id?: number;

  citaForm!: FormGroup;
  cargando: boolean = false;
  guardando: boolean = false;

  pacientesList: any[] = [];
  dentistasList: any[] = [];
  estadoCitasList: any[] = [];
  servicios: Servicio[] = [];
  enlacesServicios: { id: number; servicioId: number }[] = [];
  mensajeServicios = '';

  mensajesValidacion: Record<string, Record<string, string>> = {
    idpaciente: { required: 'El paciente es obligatorio.' },
    iddentista: { required: 'El dentista es obligatorio.' },
    idestadocita: { required: 'El estado de la cita es obligatorio.' },
    fecha: { required: 'La fecha es obligatoria.' },
    horainicio: { required: 'La hora de inicio es obligatoria.' },
    horafin: { required: 'La hora de fin es obligatoria.' },
    motivo: { required: 'El motivo de la cita es obligatorio.' }
  };

  constructor(
    private formBuilder: FormBuilder,
    private alertController: AlertController,
    private modalController: ModalController,
    private citasService: CitasService,
    private serviciosService: ServiciosService,
  ) { }

  get esEdicion(): boolean {
    return this.id !== undefined;
  }

  async ngOnInit(): Promise<void> {
    this.crearFormulario();
    await this.cargarServicios();
    await this.cargarCatalogos();

    if (this.esEdicion) {
      await this.cargarCitaUnica();
    }
  }

  private crearFormulario(): void {
    this.citaForm = this.formBuilder.group({
      idpaciente: ['', [Validators.required]],
      iddentista: ['', [Validators.required]],
      idestadocita: ['', [Validators.required]],
      fecha: ['', [Validators.required]],
      horainicio: ['', [Validators.required]],
      horafin: ['', [Validators.required]],
      motivo: ['', [Validators.required]],
      observaciones: ['']
    }); this.citaForm.addControl('servicios', this.formBuilder.array([]));
  }

  async cargarCatalogos(): Promise<void> {
    try {
      const [resPacientes, resDentistas, resEstados,] = await Promise.all([
        axios.get(`${environment.apiUrl}/items/paciente`),
        axios.get(`${environment.apiUrl}/items/dentista`),
        axios.get(`${environment.apiUrl}/items/estadocita`),
      ]);

      this.pacientesList = resPacientes.data.data;
      this.dentistasList = resDentistas.data.data;
      this.estadoCitasList = resEstados.data.data;
    } catch (error) {
      console.error('Error al cargar los catálogos:', error);
    }
  }
    get serviciosFA(): FormArray {
    return this.citaForm.get('servicios') as FormArray;
  }

  agregarServicio(): void {
    this.serviciosFA.push(new FormControl(null, Validators.required));
  }

  eliminarServicio(indice: number): void {
    this.serviciosFA.removeAt(indice);
  }

  private async cargarServicios(): Promise<void> {
    try {
      this.servicios = await firstValueFrom(this.serviciosService.catalogo());
    } catch {
      this.mensajeServicios = 'No fue posible cargar el catálogo de servicios.';
    }
  }

  private async cargarCitaUnica(): Promise<void> {
    if (this.id === undefined) {
      return;
    }

    this.cargando = true;

    try {
      const cita = await firstValueFrom(this.citasService.detalle(this.id));

      this.enlacesServicios = (cita.servicios ?? []).map(enlace => ({
        id: enlace.iddetallecita,
        servicioId: enlace.idservicio.idservicio
      }));
      this.serviciosFA.clear();
      for (const enlace of this.enlacesServicios) {
        this.serviciosFA.push(new FormControl(enlace.servicioId, Validators.required));
      }

      this.citaForm.patchValue({
        idpaciente: cita.idpaciente,
        iddentista: cita.iddentista,
        idestadocita: cita.idestadocita,
        fecha: cita.fecha,
        horainicio: cita.horainicio,
        horafin: cita.horafin,
        motivo: cita.motivo,
        observaciones: cita.observaciones
      });
    } catch (error) {
      console.error('Error al cargar la cita:', error);

      const alerta = await this.alertController.create({
        header: 'Error',
        message: 'No fue posible cargar los datos de la cita.',
        buttons: ['Aceptar']
      });

      await alerta.present();
    } finally {
      this.cargando = false;
    }
  }

  getError(controlName: string): string {
    const control = this.citaForm.get(controlName);
    if (!control || !control.errors || !(control.touched || control.dirty)) {
      return '';
    }
    const tipoError = Object.keys(control.errors)[0];
    return this.mensajesValidacion[controlName]?.[tipoError] ?? 'El valor ingresado no es válido.';
  }

  async cerrarModal(): Promise<void> {
    await this.modalController.dismiss({ guardado: false });
  }

  async guardarCita(): Promise<void> {
    if (this.citaForm.invalid) {
      this.citaForm.markAllAsTouched();
      return;
    }

    this.guardando = true;
    const valores = this.citaForm.value;


    const citaData: CitaGuardar = {
      idpaciente: Number(valores.idpaciente),
      iddentista: Number(valores.iddentista),
      idestadocita: Number(valores.idestadocita),
      fecha: valores.fecha?.trim() ?? '',
      horainicio: valores.horainicio?.trim() ?? '',
      horafin: valores.horafin?.trim() ?? '',
      motivo: valores.motivo?.trim() ?? '',
      observaciones: valores.observaciones?.trim() ?? ''
    };

    const ids = [...new Set(this.serviciosFA.value.map(Number))] as number[];
    const crearItem = (id: number) => {
      const serv = this.servicios.find(s => s.idservicio === id);
      return {
        idservicio: id,
        cantidad: 1,
        precio: Number(serv?.precio ?? 0)
      };
    };

    if (this.esEdicion) {
      const anteriores = new Set(this.enlacesServicios.map(enlace => enlace.servicioId));
      citaData.servicios = {
        create: ids.filter(id => !anteriores.has(id)).map(crearItem),
        delete: this.enlacesServicios
          .filter(enlace => !ids.includes(enlace.servicioId))
          .map(enlace => enlace.id)
      };
    } else {
      citaData.servicios = ids.map(crearItem);
    }

    try {
      
      if (this.esEdicion && this.id !== undefined) {
        await firstValueFrom(this.citasService.actualizar(this.id, citaData));
      } else {
        await firstValueFrom(this.citasService.crear(citaData));
      }
      
      const alerta = await this.alertController.create({
        header: this.esEdicion ? 'Cita actualizada' : 'Cita guardada',
        message: this.esEdicion ? 'La cita fue actualizada correctamente.' : 'La cita y su servicio fueron registrados correctamente.',
        buttons: ['Aceptar']
      });

      await alerta.present();
      await alerta.onDidDismiss();

      await this.modalController.dismiss({ guardado: true });
    } catch (error: any) {
      console.error('Error al guardar la cita:', error);

      const alerta = await this.alertController.create({
        header: 'Error',
        message: 'No fue posible guardar la cita. Revisa los datos en la consola.',
        buttons: ['Aceptar']
      });

      await alerta.present();
    } finally {
      this.guardando = false;
    }
  }
}