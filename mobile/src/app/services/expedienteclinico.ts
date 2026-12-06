import { Injectable } from '@angular/core';
import { defer, map, Observable } from 'rxjs';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';

export interface Paciente {
  id?: number;
  idpaciente?: number;
  nombre: string;
  paterno: string;
  materno: string;
}

export interface ExpedienteClinico {
  idexpediente: number;
  idpaciente: number | any;
  enfermedades: string;
  observaciones: string;
  apertura: string;
  pacienteDetalle?: Paciente;
  alergias?: {
    idexpedientealergia: number;
    idalergia: { idalergia: number; nombre: string };
  }[];

  medicamentos?: {
    idexpedientemedicamento: number;
    idmedicamento: { idmedicamento: number; nombre: string };
  }[];

}

export interface ExpedienteClinicoGuardar {
  idpaciente: number;
  enfermedades: string;
  observaciones: string;
  apertura?: string;
  alergias?:
    | { idalergia: number }[]
    | { create: { idalergia: number }[]; delete: number[] };
  
  medicamentos?:
    | { idmedicamento: number }[]
    | { create: { idmedicamento: number }[]; delete: number[] };
}

@Injectable({ providedIn: 'root' })
export class ExpedienteclinicoService {
  constructor(private auth: AuthService) {}
  private url = environment.apiUrl + '/items/expedienteclinico';
  private urlPacientes = environment.apiUrl + '/items/paciente';

  private filtro(busqueda: string): Record<string, string> {
    const texto = busqueda.trim();
    return texto ? { filter: JSON.stringify({ _or: [
      { enfermedades: { _icontains: texto } },
      { observaciones: { _icontains: texto } }
    ] }) } : {};
  }

  listado(pagina = 1, porPagina = 8, busqueda = ''): Observable<ExpedienteClinico[]> {
    return defer(() => this.auth.cliente.get<{ data: ExpedienteClinico[] }>(this.url, {
      params: { page: pagina, limit: porPagina, sort: 'idexpediente', fields: '*,idpaciente.idpaciente,idpaciente.nombre,idpaciente.paterno,idpaciente.materno', ...this.filtro(busqueda) }
    })).pipe(map(response => response.data.data));
  }

    detalle(id: number): Observable<ExpedienteClinico> {
    return defer(() => this.auth.cliente.get<{ data: ExpedienteClinico }>(`${this.url}/${id}`, {
      params: {
        fields: '*,idpaciente.*,alergias.idexpedientealergia,alergias.idalergia.idalergia,alergias.idalergia.nombre,medicamentos.idexpedientemedicamento,medicamentos.idmedicamento.idmedicamento,medicamentos.idmedicamento.nombre'
      }
    })).pipe(map(response => response.data.data));
  }

  // Catálogo de pacientes para el select del formulario
  pacientes(): Observable<Paciente[]> {
    return defer(() => this.auth.cliente.get<{ data: Paciente[] }>(this.urlPacientes, {
      params: {
        fields: 'idpaciente,nombre,paterno,materno',
        sort: 'nombre',
        limit: -1
      }
    })).pipe(map(response => response.data.data));
  }

  // Respaldo para obtener un solo paciente si no viene expandido
  paciente(id: number): Observable<Paciente> {
    return defer(() => this.auth.cliente.get<{ data: Paciente }>(`${this.urlPacientes}/${id}`))
      .pipe(map(response => response.data.data));
  }

  crear(expediente: ExpedienteClinicoGuardar): Observable<ExpedienteClinico> {
    return defer(() => this.auth.cliente.post<{ data: ExpedienteClinico }>(this.url, expediente))
      .pipe(map(response => response.data.data));
  }

  actualizar(id: number, expediente: ExpedienteClinicoGuardar): Observable<ExpedienteClinico> {
    return defer(() => this.auth.cliente.patch<{ data: ExpedienteClinico }>(`${this.url}/${id}`, expediente))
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