import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Ambiente = 'living_1' | 'living_2' | 'living_3';

export interface Camera {
  id: string;
  ambiente: Ambiente;
  x: number;
  y: number;
  correcta: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class GameStateService {
  private ambienteActual$ = new BehaviorSubject<Ambiente>('living_1');
  private camarasSeleccionadas$ = new BehaviorSubject<string[]>([]);
  
  ambienteActual = this.ambienteActual$.asObservable();
  camarasSeleccionadas = this.camarasSeleccionadas$.asObservable();
  
  // Todas las cámaras son del living (mismo ambiente, diferentes perspectivas)
  private camaras: Camera[] = [
    { id: 'c1', ambiente: 'living_1', x: 30, y: 40, correcta: true },
    { id: 'c2', ambiente: 'living_1', x: 70, y: 30, correcta: false },
    { id: 'c3', ambiente: 'living_2', x: 25, y: 50, correcta: true },
    { id: 'c4', ambiente: 'living_2', x: 75, y: 60, correcta: true },
    { id: 'c5', ambiente: 'living_3', x: 50, y: 30, correcta: false },
    { id: 'c6', ambiente: 'living_3', x: 30, y: 70, correcta: true }
  ];
  
  getCamaras(): Camera[] {
    return this.camaras;
  }
  
  getCamarasPorAmbiente(ambiente: Ambiente): Camera[] {
    return this.camaras.filter(c => c.ambiente === ambiente);
  }
  
  setAmbienteActual(ambiente: Ambiente): void {
    this.ambienteActual$.next(ambiente);
  }
  
  getAmbienteActual(): Ambiente {
    return this.ambienteActual$.value;
  }
  
  toggleCamara(camaraId: string): void {
    const actuales = this.camarasSeleccionadas$.value;
    const index = actuales.indexOf(camaraId);
    
    if (index > -1) {
      actuales.splice(index, 1);
    } else {
      if (actuales.length < 5) {
        actuales.push(camaraId);
      }
    }
    
    this.camarasSeleccionadas$.next([...actuales]);
  }
  
  validarResultado(): { correctas: number; total: number; porcentaje: number } {
    const seleccionadas = this.camarasSeleccionadas$.value;
    const correctas = this.camaras.filter(c => 
      seleccionadas.includes(c.id) && c.correcta
    );
    
    return {
      correctas: correctas.length,
      total: seleccionadas.length,
      porcentaje: seleccionadas.length > 0 ? (correctas.length / seleccionadas.length) * 100 : 0
    };
  }
  
  reset(): void {
    this.camarasSeleccionadas$.next([]);
  }
}
