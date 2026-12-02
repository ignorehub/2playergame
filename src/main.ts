import { GameEngine, createGameEngine } from './engine/GameEngine';
import { GameRenderer, createGameRenderer } from './rendering/GameRenderer';
import { InputManager, createInputManager } from './input/InputManager';
import { GameStateType } from './types';

class Game {
  private canvas: HTMLCanvasElement;
  private gameEngine: GameEngine;
  private renderer: GameRenderer;
  private inputManager: InputManager;
  private lastTime: number = 0;
  private animationFrameId: number | null = null;
  private isRunning: boolean = false;

  constructor() {
    this.canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    if (!this.canvas) {
      throw new Error('Canvas element not found');
    }

    this.gameEngine = createGameEngine();
    this.renderer = createGameRenderer(this.canvas, this.gameEngine);
    this.inputManager = createInputManager();
    this.inputManager.init();

    this.setupEventListeners();
    this.setupEngineCallbacks();
  }

  private setupEventListeners(): void {
    // Keyboard input for game controls
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    
    // Prevent default for game keys
    const gameKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyR', 'Enter', 'Escape'];
    window.addEventListener('keydown', (e) => {
      if (gameKeys.includes(e.code)) {
        e.preventDefault();
      }
    });
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const state = this.gameEngine.getState();
    
    switch (event.code) {
      case 'Enter':
        if (state === 'menu') {
          this.gameEngine.init();
        } else if (state === 'levelComplete') {
          this.nextLevel();
        }
        break;
      case 'Space':
        if (state === 'levelComplete') {
          this.nextLevel();
        } else if (state === 'playing') {
          this.togglePause();
        }
        break;
      case 'KeyR':
        if (state === 'playing' || state === 'levelComplete' || state === 'gameComplete') {
          this.restart();
        }
        break;
      case 'Escape':
        if (state === 'playing') {
          this.togglePause();
        } else if (state === 'paused') {
          this.togglePause();
        }
        break;
      case 'Digit1':
      case 'Digit2':
      case 'Digit3':
        if (state === 'menu') {
          const level = parseInt(event.code.replace('Digit', ''), 10);
          this.startLevel(level);
        }
        break;
    }
  }

  private setupEngineCallbacks(): void {
    this.gameEngine.onStateChange = (state) => {
      this.onStateChange(state);
    };
    
    this.gameEngine.onLevelComplete = (level) => {
      this.onLevelComplete(level);
    };
    
    this.gameEngine.onGameComplete = () => {
      this.onGameComplete();
    };
    
    this.gameEngine.onPlayerDeath = (playerId) => {
      this.onPlayerDeath(playerId);
    };
  }

  private onStateChange(state: GameStateType): void {
    this.updateUI(state);
  }

  private onLevelComplete(level: number): void {
    this.showNotification(`Level ${level} Complete!`);
  }

  private onGameComplete(): void {
    this.showNotification('Mission Accomplished!', 5000);
  }

  private onPlayerDeath(playerId: 1 | 2): void {
    this.showNotification(`Player ${playerId} eliminated!`, 2000);
    // Restart level after short delay
    setTimeout(() => this.restart(), 1500);
  }

  private updateUI(state: GameStateType): void {
    const levelSelect = document.getElementById('level-select') as HTMLSelectElement;
    const restartBtn = document.getElementById('restart-btn') as HTMLButtonElement;
    const nextLevelBtn = document.getElementById('next-level-btn') as HTMLButtonElement;
    
    if (levelSelect) {
      levelSelect.value = this.gameEngine.getCurrentLevel().toString();
      levelSelect.disabled = state !== 'menu';
    }
    
    if (restartBtn) {
      restartBtn.disabled = state === 'menu';
    }
    
    if (nextLevelBtn) {
      nextLevelBtn.disabled = state !== 'levelComplete';
    }
  }

  private showNotification(message: string, duration: number = 3000): void {
    const container = document.getElementById('notifications');
    if (!container) return;
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
      background: rgba(44, 62, 80, 0.95);
      color: #ecf0f1;
      padding: 12px 24px;
      border-radius: 8px;
      margin-bottom: 8px;
      animation: slideIn 0.3s ease-out;
      border-left: 4px solid #f39c12;
    `;
    
    container.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-in forwards';
      setTimeout(() => notification.remove(), 300);
    }, duration);
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    this.gameLoop(this.lastTime);
  }

  public stop(): void {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  private gameLoop(currentTime: number): void {
    if (!this.isRunning) return;
    
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;
    
    // Cap delta time to prevent spiral of death
    const cappedDelta = Math.min(deltaTime, 100);
    
    this.gameEngine.update(cappedDelta);
    this.renderer.render(cappedDelta);
    
    this.animationFrameId = requestAnimationFrame(this.gameLoop.bind(this));
  }

  private nextLevel(): void {
    if (this.gameEngine.nextLevel()) {
      this.gameEngine.setState('playing');
    }
  }

  private restart(): void {
    this.gameEngine.restartLevel();
  }

  private togglePause(): void {
    const state = this.gameEngine.getState();
    if (state === 'playing') {
      this.gameEngine.setState('paused');
    } else if (state === 'paused') {
      this.gameEngine.setState('playing');
    }
  }

  private startLevel(level: number): void {
    if (this.gameEngine.loadLevel(level)) {
      this.gameEngine.init();
    }
  }

  public destroy(): void {
    this.stop();
    this.inputManager.destroy();
    this.renderer.destroy();
    window.removeEventListener('keydown', this.handleKeyDown.bind(this));
  }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  game.start();
  
  // Make game globally accessible for debugging
  (window as any).game = game;
  
  // Handle page unload
  window.addEventListener('beforeunload', () => {
    game.destroy();
  });
});