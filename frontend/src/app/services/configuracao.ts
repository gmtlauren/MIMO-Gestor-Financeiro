
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Configuracao {
  _id?: string;
  saldoInicial: number;
}

@Injectable({
  providedIn: 'root'
})
export class ConfiguracaoService {

  private apiUrl = 'http://localhost:3000/api/configuracao/saldo-inicial';

  constructor(private http: HttpClient) {}

  buscarSaldoInicial(): Observable<Configuracao> {
    return this.http.get<Configuracao>(this.apiUrl);
  }

  salvarSaldoInicial(saldoInicial: number): Observable<Configuracao> {
    return this.http.put<Configuracao>(this.apiUrl, {
      saldoInicial: saldoInicial
    });
  }
}
