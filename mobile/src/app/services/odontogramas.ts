import { Injectable } from '@angular/core';
import { defer, map, Observable } from 'rxjs';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';

export interface Odontograma {
  idodontograma: number;
  idexpediente: number | {
    idexpediente: number;
    apertura?: string;
    idpaciente?: number | {
      idpaciente?: number;
      nombre: string;
      paterno: string;
      materno: string;
    };
  };
  fecharegistro: string;
  observaciones: string;
  diente: string | number;
  estado: string;
  tratamiento: string;
  nombrePaciente?: string;
}

export interface OdontogramaGuardar {
  idexpediente: number;
  observaciones: string;
  diente: number;
  estado: string;
  tratamiento: string;
}

@Injectable({ providedIn: 'root' })
export class OdontogramasService {
  constructor(private auth: AuthService) {}
  private url = environment.apiUrl + '/items/odontograma';
  private urlExpedientes = environment.apiUrl + '/items/expedienteclinico';

  private filtro(busqueda: string): Record<string, string> {
    const texto = busqueda.trim();
    return texto ? { filter: JSON.stringify({ _or: [
      { estado: { _icontains: texto } },
      { tratamiento: { _icontains: texto } },
      { observaciones: { _icontains: texto } }
    ] }) } : {};
  }

  private readonly campos =
  '*,idexpediente.idexpediente,idexpediente.apertura,idexpediente.idpaciente.idpaciente,idexpediente.idpaciente.nombre,idexpediente.idpaciente.paterno,idexpediente.idpaciente.materno';

  listado(pagina = 1, porPagina = 5, busqueda = ''): Observable<Odontograma[]> {
    return defer(() => this.auth.cliente.get<{ data: Odontograma[] }>(this.url, {
      params: {page: pagina, limit: porPagina, sort: 'idodontograma', fields: this.campos, ...this.filtro(busqueda)
      }
    })).pipe(map(response => response.data.data));
  }
  detalle(id: number): Observable<Odontograma> {
    return defer(() => this.auth.cliente.get<{ data: Odontograma }>(`${this.url}/${id}`, {
      params: { fields: this.campos }
    })).pipe(map(response => response.data.data));
  }

  // Trae los expedientes con los datos del paciente expandidos
  expedientes(): Observable<any[]> {
    return defer(() => this.auth.cliente.get<{ data: any[] }>(this.urlExpedientes, {
      params: {
        fields: 'idexpediente,idpaciente.*',
        limit: -1
      }
    })).pipe(map(response => response.data.data));
  }

  crear(odontograma: OdontogramaGuardar): Observable<Odontograma> {
    return defer(() => this.auth.cliente.post<{ data: Odontograma }>(this.url, odontograma))
      .pipe(map(response => response.data.data));
  }

  actualizar(id: number, odontograma: OdontogramaGuardar): Observable<Odontograma> {
    return defer(() => this.auth.cliente.patch<{ data: Odontograma }>(`${this.url}/${id}`, odontograma))
      .pipe(map(response => response.data.data));
  }

  eliminar(id: number): Observable<void> {
    return defer(() => this.auth.cliente.delete(`${this.url}/${id}`)).pipe(map(() => undefined));
  }

  total(busqueda = ''): Observable<number> {
    return defer(() => this.auth.cliente.get<{ data: { count: string | number }[] }>(this.url, {
      params: { 'aggregate[count]': '*', ...this.filtro(busqueda) }
    })).pipe(map(response => Number(response.data.data[0]?.count ?? 0)));
  }
}