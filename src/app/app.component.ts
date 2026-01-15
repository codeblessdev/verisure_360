import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Viewer360Component } from './viewer360/viewer360.component';
import { Plano2dComponent } from './plano2d/plano2d.component';
import { GameStateService } from './services/game-state.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, Viewer360Component, Plano2dComponent],
  template: `
    <div class="container">
      <div class="viewer-container">
        <app-viewer360></app-viewer360>
      </div>
      <div class="plano-container">
        <app-plano2d></app-plano2d>
      </div>
    </div>
  `,
  styles: [`
    .container {
      display: flex;
      height: 100vh;
      width: 100vw;
    }
    
    .viewer-container {
      flex: 1;
      height: 100%;
    }
    
    .plano-container {
      width: 400px;
      height: 100%;
      border-left: 2px solid #ddd;
      background: #f5f5f5;
    }
    
    @media (max-width: 768px) {
      .container {
        flex-direction: column;
      }
      
      .viewer-container {
        height: 60vh;
      }
      
      .plano-container {
        width: 100%;
        height: 40vh;
        border-left: none;
        border-top: 2px solid #ddd;
      }
    }
  `]
})
export class AppComponent {
  constructor(public gameState: GameStateService) {}
}
