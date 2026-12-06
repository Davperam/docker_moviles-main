import { Injectable } from '@angular/core';
import { defer, map, Observable } from 'rxjs';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';
import { Cita } from './citas';
import { Servicio } from './servicios';

export interface Citadetalle {
  iddetallecita: number;
  idcita: number | Cita;
  idservicio: number | Pick<Servicio, 'idservicio' | 'nombre' | 'precio'>;
  cantidad: number;
  precio: number;
  observaciones: string;
  citaDetalle?: Cita;
  servicioDetalle?: Pick<Servicio, 'idservicio' | 'nombre' | 'precio'>;
}

export interface CitadetalleGuardar {
  idcita: number;
  idservicio: number;
  cantidad: number;
  precio: number;
  observaciones: string;
}

@Injectable({ providedIn: 'root' })
export class CitadetallesService {
  constructor(private auth: AuthService) {}
  private url = environment.apiUrl + '/items/citadetalle';

  private readonly campos =
    '*,idservicio.idservicio,idservicio.nombre,idservicio.precio,idcita.idcita,idcita.motivo,idcita.fecha,idcita.idpaciente.idpaciente,idcita.idpaciente.nombre,idcita.idpaciente.paterno';

  listado(pagina = 1, porPagina = 8): Observable<Citadetalle[]> {
    return defer(() => this.auth.cliente.get<{ data: Citadetalle[] }>(this.url, {
      params: {
        page: pagina,
        limit: porPagina,
        sort: '-iddetallecita',
        fields: this.campos
      }
    })).pipe(map(response => response.data.data));
  }

  detalle(id: number): Observable<Citadetalle> {
    return defer(() => this.auth.cliente.get<{ data: Citadetalle }>(`${this.url}/${id}`, {
      params: { fields: this.campos }
    })).pipe(map(response => response.data.data));
  }

  crear(datos: CitadetalleGuardar): Observable<Citadetalle> {
    return defer(() => this.auth.cliente.post<{ data: Citadetalle }>(this.url, datos))
      .pipe(map(response => response.data.data));
  }

  actualizar(id: number, datos: CitadetalleGuardar): Observable<Citadetalle> {
    return defer(() => this.auth.cliente.patch<{ data: Citadetalle }>(`${this.url}/${id}`, datos))
      .pipe(map(response => response.data.data));
  }

  eliminar(id: number): Observable<void> {
    return defer(() => this.auth.cliente.delete(`${this.url}/${id}`)).pipe(map(() => undefined));
  }
}