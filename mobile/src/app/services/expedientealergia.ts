import { Injectable } from '@angular/core';
import { defer, map, Observable } from 'rxjs';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';
import { Alergia } from './alergia-service';
import { ExpedienteClinico } from './expedienteclinico';

export interface ExpedienteAlergia {
  idexpedientealergia: number;
  idalergia: number | Pick<Alergia, 'idalergia' | 'nombre'>;
  idexpediente: number | ExpedienteClinico;
  alergiaDetalle?: Pick<Alergia, 'idalergia' | 'nombre'>;
  expedienteDetalle?: ExpedienteClinico;
}

export interface ExpedienteAlergiaGuardar {
  idalergia: number;
  idexpediente: number;
}

@Injectable({
  providedIn: 'root',
})
export class ExpedientealergiaService {
  constructor(private auth: AuthService) {}
  private url = environment.apiUrl + '/items/expedientealergia';

  private readonly campos =
    '*,idalergia.idalergia,idalergia.nombre,idexpediente.idexpediente,idexpediente.apertura,idexpediente.idpaciente.idpaciente,idexpediente.idpaciente.nombre,idexpediente.idpaciente.paterno,idexpediente.idpaciente.materno';

  listado(pagina = 1, porPagina = 8): Observable<ExpedienteAlergia[]> {
    return defer(() => this.auth.cliente.get<{ data: ExpedienteAlergia[] }>(this.url, {
      params: {
        page: pagina,
        limit: porPagina,
        sort: '-idexpedientealergia',
        fields: this.campos
      }
    })).pipe(map(response => response.data.data));
  }

  detalle(id: number): Observable<ExpedienteAlergia> {
    return defer(() => this.auth.cliente.get<{ data: ExpedienteAlergia }>(`${this.url}/${id}`, {
      params: { fields: this.campos }
    })).pipe(map(response => response.data.data));
  }

  crear(datos: ExpedienteAlergiaGuardar): Observable<ExpedienteAlergia> {
    return defer(() => this.auth.cliente.post<{ data: ExpedienteAlergia }>(this.url, datos))
      .pipe(map(response => response.data.data));
  }

  eliminar(id: number): Observable<void> {
    return defer(() => this.auth.cliente.delete(`${this.url}/${id}`)).pipe(map(() => undefined));
  }
}