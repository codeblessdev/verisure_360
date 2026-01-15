import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameStateService, Ambiente, Camera } from '../services/game-state.service';
import { Subscription } from 'rxjs';

interface AmbienteCoords {
  ambiente: Ambiente;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

@Component({
  selector: 'app-plano2d',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="plano-wrapper">
      <h2>Plano 2D</h2>
      
      <div class="instrucciones">
        <p><strong>🎯 Objetivo:</strong> Selecciona las cámaras de seguridad correctas (máx. 5)</p>
        <p class="leyenda">
          <span class="leyenda-item"><span class="leyenda-color camara-normal"></span> Cámara</span>
          <span class="leyenda-item"><span class="leyenda-color camara-seleccionada"></span> Seleccionada</span>
        </p>
      </div>
      
      <div class="plano-container">
        <svg [attr.viewBox]="'0 0 ' + svgWidth + ' ' + svgHeight" class="plano-svg">
          <!-- Ambientes -->
          <rect
            *ngFor="let amb of ambientes"
            [attr.x]="amb.x"
            [attr.y]="amb.y"
            [attr.width]="amb.width"
            [attr.height]="amb.height"
            [class.ambiente-activo]="amb.ambiente === ambienteActual"
            class="ambiente"
            [attr.data-ambiente]="amb.ambiente"
            (click)="cambiarAmbiente(amb.ambiente)"
          />
          
          <!-- Labels -->
          <text
            *ngFor="let amb of ambientes"
            [attr.x]="amb.x + amb.width / 2"
            [attr.y]="amb.y + amb.height / 2"
            class="ambiente-label"
            text-anchor="middle"
            dominant-baseline="middle"
          >{{ amb.label }}</text>
          
          <!-- Avatar -->
          <circle
            [attr.cx]="avatarX"
            [attr.cy]="avatarY"
            r="8"
            class="avatar"
          />
          <text
            [attr.x]="avatarX"
            [attr.y]="avatarY - 15"
            class="avatar-label"
            text-anchor="middle"
         >Tú</text>
          
          <!-- Cámaras -->
          <g *ngFor="let cam of camarasVisibles">
            <circle
              [attr.cx]="cam.x"
              [attr.cy]="cam.y"
              r="8"
              [class.camara-seleccionada]="estaSeleccionada(cam.id)"
              class="camara"
              (click)="toggleCamara(cam.id)"
              [attr.data-camara]="cam.id"
              [title]="'Cámara ' + cam.id"
            />
            <text
              [attr.x]="cam.x"
              [attr.y]="cam.y - 12"
              class="camara-label"
              text-anchor="middle"
              [class.camara-label-seleccionada]="estaSeleccionada(cam.id)"
            >📹</text>
          </g>
        </svg>
      </div>
      
      <div class="controles">
        <div class="info">
          <p><strong>Ambiente:</strong> {{ getAmbienteLabel(ambienteActual) }}</p>
          <p><strong>Cámaras seleccionadas:</strong> {{ camarasSeleccionadas.length }}/5</p>
          <p *ngIf="camarasSeleccionadas.length >= 5" class="alerta-limite">
            ⚠️ Límite alcanzado (5 cámaras)
          </p>
        </div>
        
        <button 
          class="btn-validar"
          (click)="validar()"
          [disabled]="camarasSeleccionadas.length === 0"
        >
          Validar Selección
        </button>
        
        <div *ngIf="resultado" class="resultado" [class.exito]="resultado.porcentaje === 100">
          <p *ngIf="resultado.porcentaje === 100" class="resultado-texto">
            ✅ ¡100% seguro! Todas las cámaras son correctas
          </p>
          <p *ngIf="resultado.porcentaje < 100" class="resultado-texto">
            ⚠️ {{ resultado.correctas }} de {{ resultado.total }} cámaras correctas
            <br>
            <small>Intenta seleccionar otras cámaras</small>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .plano-wrapper {
      padding: 20px;
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }
    
    h2 {
      margin-bottom: 10px;
      font-size: 1.5em;
    }
    
    .instrucciones {
      background: #e3f2fd;
      padding: 12px;
      border-radius: 6px;
      margin-bottom: 15px;
      font-size: 0.85em;
    }
    
    .instrucciones p {
      margin: 5px 0;
    }
    
    .leyenda {
      display: flex;
      gap: 15px;
      margin-top: 8px;
      flex-wrap: wrap;
    }
    
    .leyenda-item {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    
    .leyenda-color {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid #333;
    }
    
    .leyenda-color.camara-normal {
      background: #666;
    }
    
    .leyenda-color.camara-seleccionada {
      background: #4caf50;
    }
    
    .plano-container {
      flex: 1;
      border: 2px solid #333;
      background: white;
      border-radius: 8px;
      overflow: hidden;
    }
    
    .plano-svg {
      width: 100%;
      height: 100%;
    }
    
    .ambiente {
      fill: #e0e0e0;
      stroke: #999;
      stroke-width: 2;
      transition: all 0.3s;
      cursor: pointer;
    }
    
    .ambiente:hover {
      fill: #d0d0d0;
    }
    
    .ambiente-activo {
      fill: #b3d9ff;
      stroke: #0066cc;
      stroke-width: 3;
    }
    
    .ambiente-label {
      font-size: 14px;
      font-weight: bold;
      fill: #333;
      pointer-events: none;
    }
    
    .avatar {
      fill: #ff4444;
      stroke: #cc0000;
      stroke-width: 2;
      transition: all 0.5s ease;
      pointer-events: none;
    }
    
    .camara {
      fill: #666;
      stroke: #333;
      stroke-width: 2;
      cursor: pointer;
      transition: all 0.2s;
    }
    
    .camara:hover {
      r: 10;
      fill: #888;
    }
    
    .camara-seleccionada {
      fill: #4caf50;
      stroke: #2e7d32;
      stroke-width: 3;
      r: 10;
    }
    
    .camara-label {
      font-size: 12px;
      pointer-events: none;
      user-select: none;
    }
    
    .camara-label-seleccionada {
      filter: drop-shadow(0 0 2px rgba(76, 175, 80, 0.8));
    }
    
    .avatar-label {
      font-size: 10px;
      fill: #ff4444;
      font-weight: bold;
      pointer-events: none;
      user-select: none;
    }
    
    .alerta-limite {
      color: #f57c00;
      font-weight: bold;
      margin-top: 5px;
    }
    
    .controles {
      margin-top: 15px;
    }
    
    .info {
      margin-bottom: 10px;
      font-size: 0.9em;
    }
    
    .btn-validar {
      width: 100%;
      padding: 12px;
      background: #2196F3;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 1em;
      font-weight: bold;
      cursor: pointer;
      transition: background 0.3s;
    }
    
    .btn-validar:hover:not(:disabled) {
      background: #1976D2;
    }
    
    .btn-validar:disabled {
      background: #ccc;
      cursor: not-allowed;
    }
    
    .resultado {
      margin-top: 15px;
      padding: 15px;
      border-radius: 6px;
      background: #fff3cd;
      border: 2px solid #ffc107;
      text-align: center;
      font-weight: bold;
    }
    
    .resultado.exito {
      background: #d4edda;
      border-color: #28a745;
      color: #155724;
    }
    
    .resultado-texto {
      margin: 0;
      line-height: 1.5;
    }
    
    .resultado-texto small {
      font-weight: normal;
      opacity: 0.8;
    }
  `]
})
export class Plano2dComponent implements OnInit, OnDestroy {
  svgWidth = 200;
  svgHeight = 200;
  
  ambienteActual: Ambiente = 'living_1';
  camarasSeleccionadas: string[] = [];
  camarasVisibles: Camera[] = [];
  resultado: { correctas: number; total: number; porcentaje: number } | null = null;
  
  private subs: Subscription[] = [];
  
  ambientes: AmbienteCoords[] = [
    { ambiente: 'living_1', x: 20, y: 20, width: 50, height: 50, label: 'Vista 1' },
    { ambiente: 'living_2', x: 80, y: 20, width: 50, height: 50, label: 'Vista 2' },
    { ambiente: 'living_3', x: 50, y: 80, width: 50, height: 50, label: 'Vista 3' }
  ];
  
  get avatarX(): number {
    const amb = this.ambientes.find(a => a.ambiente === this.ambienteActual);
    return amb ? amb.x + amb.width / 2 : 50;
  }
  
  get avatarY(): number {
    const amb = this.ambientes.find(a => a.ambiente === this.ambienteActual);
    return amb ? amb.y + amb.height / 2 : 50;
  }
  
  constructor(private gameState: GameStateService) {}
  
  ngOnInit(): void {
    this.subs.push(
      this.gameState.ambienteActual.subscribe(amb => {
        this.ambienteActual = amb;
        this.actualizarCamarasVisibles();
      })
    );
    
    this.subs.push(
      this.gameState.camarasSeleccionadas.subscribe(cams => {
        this.camarasSeleccionadas = cams;
      })
    );
    
    this.actualizarCamarasVisibles();
  }
  
  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }
  
  private actualizarCamarasVisibles(): void {
    this.camarasVisibles = this.gameState.getCamarasPorAmbiente(this.ambienteActual);
  }
  
  cambiarAmbiente(ambiente: Ambiente): void {
    this.gameState.setAmbienteActual(ambiente);
  }
  
  toggleCamara(camaraId: string): void {
    this.gameState.toggleCamara(camaraId);
  }
  
  estaSeleccionada(camaraId: string): boolean {
    return this.camarasSeleccionadas.includes(camaraId);
  }
  
  validar(): void {
    this.resultado = this.gameState.validarResultado();
  }
  
  getAmbienteLabel(ambiente: Ambiente): string {
    const amb = this.ambientes.find(a => a.ambiente === ambiente);
    if (amb) return amb.label;
    // Fallback para mostrar el número de vista
    if (ambiente.startsWith('living_')) {
      return `Vista ${ambiente.split('_')[1]}`;
    }
    return ambiente;
  }
}
