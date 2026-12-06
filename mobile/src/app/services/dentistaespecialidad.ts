import { Injectable } from '@angular/core';
import { defer, map, Observable } from 'rxjs';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';

export interface Dentistaespecialidad {
  iddentistaespecialidad: number;
  idespecialidad: number | { idespecialidad: number; nombre: string };
  iddentista: number | { iddentista: number; nombre: string; paterno: string; materno: string };
}

export interface DentistaespecialidadGuardar {
  idespecialidad: number;
  iddentista: number;
}

@Injectable({ providedIn: 'root' })
export class DentistaespecialidadService {
  constructor(private auth: AuthService) {}
  private url = environment.apiUrl + '/items/dentistaespecialidad';

  private readonly campos =
    '*,idespecialidad.idespecialidad,idespecialidad.nombre,iddentista.iddentista,iddentista.nombre,iddentista.paterno,iddentista.materno';

  listado(pagina = 1, porPagina = 8): Observable<Dentistaespecialidad[]> {
    return defer(() => this.auth.cliente.get<{ data: Dentistaespecialidad[] }>(this.url, {
      params: {
        page: pagina,
        limit: porPagina,
        sort: 'iddentistaespecialidad',
        fields: this.campos
      }
    })).pipe(map(response => response.data.data));
  }

  detalle(id: number): Observable<Dentistaespecialidad> {
    return defer(() => this.auth.cliente.get<{ data: Dentistaespecialidad }>(`${this.url}/${id}`, {
      params: { fields: this.campos }
    })).pipe(map(response => response.data.data));
  }

  crear(datos: DentistaespecialidadGuardar): Observable<Dentistaespecialidad> {
    return defer(() => this.auth.cliente.post<{ data: Dentistaespecialidad }>(this.url, datos))
      .pipe(map(response => response.data.data));
  }

  actualizar(id: number, datos: DentistaespecialidadGuardar): Observable<Dentistaespecialidad> {
    return defer(() => this.auth.cliente.patch<{ data: Dentistaespecialidad }>(`${this.url}/${id}`, datos))
      .pipe(map(response => response.data.data));
  }

  eliminar(id: number): Observable<void> {
    return defer(() => this.auth.cliente.delete(`${this.url}/${id}`)).pipe(map(() => undefined));
  }

  total(): Observable<number> {
    return defer(() => this.auth.cliente.get<{ data: { count: string | number }[] }>(this.url, {
      params: { 'aggregate[count]': '*' }
    })).pipe(map(response => Number(response.data.data[0]?.count ?? 0)));
  }
}