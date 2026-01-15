import { Component, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameStateService, Ambiente } from '../services/game-state.service';
import * as Marzipano from 'marzipano';

interface Escena {
  id: Ambiente;
  url: string;
  yaw: number;
  pitch: number;
}

interface HotspotConfig {
  ambiente: Ambiente;
  yaw: number;
  pitch: number;
  label: string;
}

@Component({
  selector: 'app-viewer360',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div #viewerContainer class="viewer-wrapper"></div>
  `,
  styles: [`
    .viewer-wrapper {
      width: 100%;
      height: 100%;
      position: relative;
    }
    
    ::ng-deep .hotspot-floor {
      pointer-events: auto;
    }
    
    ::ng-deep .hotspot-circle {
      position: relative;
    }
    
    ::ng-deep .hotspot-label {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
  `]
})
export class Viewer360Component implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('viewerContainer', { static: true }) viewerContainer!: ElementRef;
  
  private viewer: any;
  private scenes: Map<Ambiente, any> = new Map();
  private currentScene: any;
  
  escenas: Escena[] = [
    { id: 'living_1', url: 'assets/living_1.jpg', yaw: 0, pitch: 0 },
    { id: 'living_2', url: 'assets/living_2.jpg', yaw: 0, pitch: 0 },
    { id: 'living_3', url: 'assets/living_3.jpg', yaw: 0, pitch: 0 }
  ];
  
  // Mapeo de hotspots: desde cada perspectiva, qué otras perspectivas están conectadas
  // pitch más negativo = más cerca del suelo
  // -Math.PI/2 = directamente hacia abajo (suelo), -Math.PI/2.1 = ligeramente visible desde el suelo
  hotspotsConfig: Map<Ambiente, HotspotConfig[]> = new Map([
    ['living_1', [
      { ambiente: 'living_2', yaw: Math.PI / 2, pitch: Math.PI / 1.5, label: 'Vista 2' },
      { ambiente: 'living_3', yaw: Math.PI / 1.5, pitch: Math.PI / 1.5, label: 'Vista 3' }
    ]],
    ['living_2', [
      { ambiente: 'living_1', yaw: -Math.PI / 2, pitch: Math.PI / 1.5, label: 'Vista 1' },
      { ambiente: 'living_3', yaw: Math.PI, pitch: Math.PI / 1.5, label: 'Vista 3' }
    ]],
    ['living_3', [
      { ambiente: 'living_1', yaw: Math.PI / 2, pitch: Math.PI / 1.5, label: 'Vista 1' },
      { ambiente: 'living_2', yaw: 0, pitch: Math.PI / 1.5, label: 'Vista 2' }
    ]]
  ]);
  
  constructor(private gameState: GameStateService) {}
  
  private viewerReady = false;
  
  private subscription: any;
  
  ngOnInit(): void {
    this.subscription = this.gameState.ambienteActual.subscribe(ambiente => {
      console.log('Cambio de ambiente detectado en viewer360:', ambiente, 'Viewer ready:', this.viewerReady);
      if (this.viewerReady) {
        this.switchScene(ambiente);
      } else {
        console.log('Viewer no está listo aún, esperando...');
      }
    });
  }
  
  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.viewer) {
      this.viewer.destroy();
    }
  }
  
  ngAfterViewInit(): void {
    this.initViewer();
  }
  
  
  private initViewer(): void {
    this.viewer = new Marzipano.Viewer(this.viewerContainer.nativeElement);
    
    this.escenas.forEach(escena => {
      console.log('Creando escena para:', escena.id, 'URL:', escena.url);
      
      // Validar que la imagen sea equirectangular (2:1)
      this.validarImagen(escena.url, escena.id);
      
      const source = Marzipano.ImageUrlSource.fromString(escena.url);
      
      // Múltiples niveles de resolución para mejor calidad
      // Marzipano detectará automáticamente el tamaño real de la imagen
      const geometry = new Marzipano.EquirectGeometry([
        { width: 512 },
        { width: 1024 },
        { width: 2048 },
        { width: 4096 }
      ]);
      
      // FOV más amplio = menos zoom (90 grados = vista muy amplia)
      const viewLimiter = Marzipano.RectilinearView.limit.traditional(4096, 120 * Math.PI / 180);
      // FOV inicial de 90 grados para vista amplia (menos zoom)
      const view = new Marzipano.RectilinearView(
        { yaw: escena.yaw, pitch: escena.pitch, fov: 120 * Math.PI / 180 }, 
        viewLimiter
      );
      
      const scene = this.viewer.createScene({
        source: source,
        geometry: geometry,
        view: view,
        pinFirstLevel: true
      });
      
      this.scenes.set(escena.id, scene);
      console.log('Escena creada:', escena.id, scene);
    });
    
    console.log('Total escenas creadas:', this.scenes.size);
    console.log('Escenas disponibles:', Array.from(this.scenes.keys()));
    
    const ambienteInicial = this.gameState.getAmbienteActual();
    this.viewerReady = true;
    
    // Esperar un momento para que el viewer esté completamente inicializado
    setTimeout(() => {
      this.switchScene(ambienteInicial);
    }, 100);
  }
  
  private validarImagen(url: string, nombre: string): void {
    const img = new Image();
    img.onload = () => {
      const ratio = img.width / img.height;
      const esEquirectangular = Math.abs(ratio - 2.0) < 0.1; // Tolerancia del 10%
      
      console.log(`Imagen ${nombre}:`, {
        ancho: img.width,
        alto: img.height,
        ratio: ratio.toFixed(2),
        esEquirectangular: esEquirectangular ? '✅ SÍ' : '❌ NO (debe ser 2:1)'
      });
      
      if (!esEquirectangular) {
        console.warn(`⚠️ ${nombre} no es equirectangular! Debe tener proporción 2:1 (ancho = 2 × alto)`);
        console.warn(`   Actual: ${img.width} × ${img.height} (ratio: ${ratio.toFixed(2)})`);
        console.warn(`   Debería ser: ${img.height * 2} × ${img.height} o similar`);
      }
    };
    img.onerror = () => {
      console.error(`❌ Error al cargar imagen ${nombre}:`, url);
    };
    img.src = url;
  }
  
  private agregarHotspots(): void {
    if (!this.currentScene) return;
    
    const ambienteActual = this.gameState.getAmbienteActual();
    const hotspots = this.hotspotsConfig.get(ambienteActual) || [];
    
    hotspots.forEach(config => {
      const hotspot = this.createHotspotElement(config.ambiente, config.label);
      this.currentScene.hotspotContainer().createHotspot(
        hotspot, 
        { yaw: config.yaw, pitch: config.pitch }
      );
    });
  }
  
  private createHotspotElement(ambienteId: Ambiente, label: string): HTMLElement {
    const hotspot = document.createElement('div');
    hotspot.className = 'hotspot-floor';
    
    const circle = document.createElement('div');
    circle.className = 'hotspot-circle';
    circle.style.cssText = `
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.9);
      border: 3px solid #2196F3;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      position: relative;
    `;
    
    const dot = document.createElement('div');
    dot.style.cssText = `
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #2196F3;
    `;
    circle.appendChild(dot);
    
    const labelEl = document.createElement('div');
    labelEl.className = 'hotspot-label';
    labelEl.textContent = label;
    labelEl.style.cssText = `
      position: absolute;
      bottom: -25px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.7);
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      white-space: nowrap;
      opacity: 0;
      transition: opacity 0.3s;
      pointer-events: none;
    `;
    
    hotspot.appendChild(circle);
    hotspot.appendChild(labelEl);
    
    hotspot.style.cssText = `
      position: relative;
    `;
    
    circle.addEventListener('mouseenter', () => {
      circle.style.transform = 'scale(1.15)';
      circle.style.background = 'rgba(255, 255, 255, 1)';
      circle.style.borderColor = '#1976D2';
      labelEl.style.opacity = '1';
    });
    
    circle.addEventListener('mouseleave', () => {
      circle.style.transform = 'scale(1)';
      circle.style.background = 'rgba(255, 255, 255, 0.9)';
      circle.style.borderColor = '#2196F3';
      labelEl.style.opacity = '0';
    });
    
    circle.addEventListener('click', (e) => {
      e.stopPropagation();
      this.gameState.setAmbienteActual(ambienteId);
    });
    
    return hotspot;
  }
  
  private switchScene(ambiente: Ambiente): void {
    const scene = this.scenes.get(ambiente);
    if (!scene) {
      console.error('No se encontró escena para ambiente:', ambiente);
      return;
    }
    
    // Si ya estamos en esta escena, solo actualizar hotspots
    if (this.currentScene === scene) {
      console.log('Ya estamos en la escena:', ambiente, '- actualizando hotspots');
      this.agregarHotspots();
      return;
    }
    
    console.log('Cambiando a ambiente:', ambiente);
    console.log('Escena actual ID:', this.currentScene ? 'existe' : 'null');
    console.log('Nueva escena ID:', scene ? 'existe' : 'null');
    
    // Guardar referencia a la escena anterior para limpiar
    const previousScene = this.currentScene;
    
    // Limpiar hotspots anteriores
    if (previousScene) {
      try {
        previousScene.hotspotContainer().destroyAll();
        console.log('Hotspots anteriores eliminados');
      } catch (e) {
        console.warn('Error al limpiar hotspots:', e);
      }
    }
    
    // Cambiar a la nueva escena
    try {
      console.log('Llamando a switchTo()...');
      scene.switchTo({ transitionDuration: 1000 });
      this.currentScene = scene;
      console.log('Escena cambiada exitosamente a:', ambiente);
      
      // Agregar hotspots después de que la transición comience
      setTimeout(() => {
        this.agregarHotspots();
      }, 600);
    } catch (error) {
      console.error('Error al cambiar escena:', error);
      // Intentar de nuevo sin transición
      try {
        console.log('Reintentando sin transición...');
        scene.switchTo();
        this.currentScene = scene;
        setTimeout(() => {
          this.agregarHotspots();
        }, 300);
      } catch (e2) {
        console.error('Error crítico al cambiar escena:', e2);
      }
    }
  }
}
