import { GameEngine } from '../engine/GameEngine';
import { LoadedLevel } from '../levels/LevelLoader';
import { Player } from '../entities/Player';
import { Gate } from '../entities/Gate';
import { Switch } from '../entities/Switch';
import { PressurePlate } from '../entities/PressurePlate';
import { MovableBlock } from '../entities/MovableBlock';
import { Exit } from '../entities/Exit';
import { Hazard } from '../entities/Hazard';
import { GameStateType } from '../types';
import { GAME_CONFIG, getColor } from '../utils/helpers';

export class GameRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private gameEngine: GameEngine;
  
  private showControls: boolean = true;
  private controlHintTimer: number = 0;
  private readonly controlHintDuration: number = 10000; // 10 seconds

  constructor(canvas: HTMLCanvasElement, gameEngine: GameEngine) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get 2D context');
    this.ctx = ctx;
    this.gameEngine = gameEngine;
    
    this.resizeCanvas();
    window.addEventListener('resize', this.resizeCanvas.bind(this));
  }

  private resizeCanvas(): void {
    const container = this.canvas.parentElement;
    if (container) {
      const rect = container.getBoundingClientRect();
      const maxWidth = Math.min(rect.width - 32, GAME_CONFIG.canvasWidth);
      const maxHeight = Math.min(rect.height - 32, GAME_CONFIG.canvasHeight);
      
      const scale = Math.min(maxWidth / GAME_CONFIG.canvasWidth, maxHeight / GAME_CONFIG.canvasHeight, 1);
      
      this.canvas.width = GAME_CONFIG.canvasWidth * scale;
      this.canvas.height = GAME_CONFIG.canvasHeight * scale;
      this.canvas.style.width = `${GAME_CONFIG.canvasWidth * scale}px`;
      this.canvas.style.height = `${GAME_CONFIG.canvasHeight * scale}px`;
    }
  }

  public render(deltaTime: number): void {
    const state = this.gameEngine.getState();
    const loadedLevel = this.gameEngine.getLoadedLevel();
    
    this.ctx.save();
    this.ctx.scale(
      this.canvas.width / GAME_CONFIG.canvasWidth,
      this.canvas.height / GAME_CONFIG.canvasHeight
    );

    // Clear
    this.ctx.fillStyle = '#1a1a2e';
    this.ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);

    if (loadedLevel) {
      this.renderLevel(loadedLevel);
    }

    this.renderUI(state, deltaTime);

    this.ctx.restore();
  }

  private renderLevel(loadedLevel: LoadedLevel): void {
    const { levelData, player1, player2, gates, switches, pressurePlates, movableBlocks, exits, hazards } = loadedLevel;
    const tileSize = levelData.tileSize;

    // Render floor tiles
    this.ctx.fillStyle = '#16213e';
    for (let y = 0; y < levelData.height; y++) {
      for (let x = 0; x < levelData.width; x++) {
        if (levelData.grid[y][x] === 'floor' || 
            levelData.grid[y][x] === 'player1Start' || 
            levelData.grid[y][x] === 'player2Start' ||
            levelData.grid[y][x] === 'pressurePlate' ||
            levelData.grid[y][x] === 'switch' ||
            levelData.grid[y][x] === 'exit') {
          this.ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
        }
      }
    }

    // Render walls
    this.ctx.fillStyle = '#0f0f23';
    for (let y = 0; y < levelData.height; y++) {
      for (let x = 0; x < levelData.width; x++) {
        if (levelData.grid[y][x] === 'wall') {
          this.ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          
          // Wall border
          this.ctx.strokeStyle = '#2a2a4a';
          this.ctx.lineWidth = 1;
          this.ctx.strokeRect(x * tileSize + 0.5, y * tileSize + 0.5, tileSize - 1, tileSize - 1);
        }
      }
    }

    // Render hazards
    for (const hazard of hazards.values()) {
      this.renderHazard(hazard);
    }

    // Render pressure plates
    for (const plate of pressurePlates.values()) {
      this.renderPressurePlate(plate);
    }

    // Render switches
    for (const sw of switches.values()) {
      this.renderSwitch(sw);
    }

    // Render gates
    for (const gate of gates.values()) {
      this.renderGate(gate);
    }

    // Render movable blocks
    for (const block of movableBlocks.values()) {
      this.renderMovableBlock(block);
    }

    // Render exits
    for (const exit of exits.values()) {
      this.renderExit(exit);
    }

    // Render players
    this.renderPlayer(player1);
    this.renderPlayer(player2);

    // Render player indicators
    this.renderPlayerIndicator(player1, 'P1');
    this.renderPlayerIndicator(player2, 'P2');
  }

  private renderHazard(hazard: Hazard): void {
    const bounds = hazard.getBounds();
    
    // Animated hazard
    const time = Date.now() / 200;
    const pulse = Math.sin(time) * 0.3 + 0.7;
    
    this.ctx.fillStyle = `rgba(192, 57, 43, ${pulse})`;
    this.ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
    
    // Hazard pattern
    this.ctx.strokeStyle = '#c0392b';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(bounds.x, bounds.y);
    this.ctx.lineTo(bounds.x + bounds.width, bounds.y + bounds.height);
    this.ctx.moveTo(bounds.x + bounds.width, bounds.y);
    this.ctx.lineTo(bounds.x, bounds.y + bounds.height);
    this.ctx.stroke();
  }

  private renderPressurePlate(plate: PressurePlate): void {
    const bounds = plate.getBounds();
    const color = getColor(plate.color);
    
    // Base
    this.ctx.fillStyle = plate.isPressed ? color : this.darkenColor(color, 0.5);
    this.ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
    
    // Plate symbol
    this.ctx.fillStyle = plate.isPressed ? '#fff' : '#ccc';
    this.ctx.font = 'bold 20px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('⬜', bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 + 2);
    
    // Glow when pressed
    if (plate.isPressed) {
      this.ctx.shadowColor = color;
      this.ctx.shadowBlur = 15;
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = 3;
      this.ctx.strokeRect(bounds.x + 2, bounds.y + 2, bounds.width - 4, bounds.height - 4);
      this.ctx.shadowBlur = 0;
    }
  }

  private renderSwitch(sw: Switch): void {
    const bounds = sw.getBounds();
    const color = getColor(sw.color);
    
    // Base
    this.ctx.fillStyle = sw.isActive ? color : this.darkenColor(color, 0.4);
    this.ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
    
    // Switch symbol
    this.ctx.fillStyle = sw.isActive ? '#fff' : '#aaa';
    this.ctx.font = 'bold 22px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(sw.isTimed ? '⏱' : '🔘', bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 + 2);
    
    // Timer ring
    if (sw.isTimed && sw.isActive) {
      const progress = 1 - sw.activationTimer / sw.duration;
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 3;
      this.ctx.lineCap = 'round';
      this.ctx.beginPath();
      this.ctx.arc(
        bounds.x + bounds.width / 2,
        bounds.y + bounds.height / 2,
        bounds.width / 2 - 4,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * progress
      );
      this.ctx.stroke();
    }
    
    // Glow when active
    if (sw.isActive) {
      this.ctx.shadowColor = color;
      this.ctx.shadowBlur = 15;
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = 3;
      this.ctx.strokeRect(bounds.x + 2, bounds.y + 2, bounds.width - 4, bounds.height - 4);
      this.ctx.shadowBlur = 0;
    }
  }

  private renderGate(gate: Gate): void {
    const bounds = gate.getBounds();
    const color = getColor(gate.color);
    
    if (gate.isOpen) {
      // Open gate - just frame
      this.ctx.strokeStyle = this.darkenColor(color, 0.3);
      this.ctx.lineWidth = 4;
      this.ctx.setLineDash([8, 8]);
      this.ctx.strokeRect(bounds.x + 2, bounds.y + 2, bounds.width - 4, bounds.height - 4);
      this.ctx.setLineDash([]);
      
      // Open indicator
      this.ctx.fillStyle = this.darkenColor(color, 0.3);
      this.ctx.font = '16px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('▷', bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    } else {
      // Closed gate - solid
      const gradient = this.ctx.createLinearGradient(bounds.x, bounds.y, bounds.x + bounds.width, bounds.y + bounds.height);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, this.darkenColor(color, 0.7));
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
      
      // Gate bars
      this.ctx.strokeStyle = this.darkenColor(color, 0.5);
      this.ctx.lineWidth = 2;
      if (gate.isVertical) {
        for (let i = 1; i < 3; i++) {
          const y = bounds.y + (bounds.height / 3) * i;
          this.ctx.beginPath();
          this.ctx.moveTo(bounds.x, y);
          this.ctx.lineTo(bounds.x + bounds.width, y);
          this.ctx.stroke();
        }
      } else {
        for (let i = 1; i < 3; i++) {
          const x = bounds.x + (bounds.width / 3) * i;
          this.ctx.beginPath();
          this.ctx.moveTo(x, bounds.y);
          this.ctx.lineTo(x, bounds.y + bounds.height);
          this.ctx.stroke();
        }
      }
      
      // Lock symbol
      this.ctx.fillStyle = '#fff';
      this.ctx.font = '20px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('🔒', bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 + 2);
    }
  }

  private renderMovableBlock(block: MovableBlock): void {
    const bounds = block.getBounds();
    const color = getColor(block.color);
    
    // Block body
    const gradient = this.ctx.createLinearGradient(bounds.x, bounds.y, bounds.x + bounds.width, bounds.y + bounds.height);
    gradient.addColorStop(0, this.lightenColor(color, 0.2));
    gradient.addColorStop(1, this.darkenColor(color, 0.3));
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
    
    // Block border
    this.ctx.strokeStyle = this.darkenColor(color, 0.5);
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(bounds.x + 1, bounds.y + 1, bounds.width - 2, bounds.height - 2);
    
    // Block pattern
    this.ctx.fillStyle = this.darkenColor(color, 0.2);
    this.ctx.fillRect(bounds.x + 4, bounds.y + 4, bounds.width - 8, bounds.height - 8);
  }

  private renderExit(exit: Exit): void {
    const bounds = exit.getBounds();
    const progress = exit.playersAtExit.size / exit.requiredPlayers;
    
    // Exit base
    const gradient = this.ctx.createRadialGradient(
      bounds.x + bounds.width / 2, bounds.y + bounds.height / 2, 0,
      bounds.x + bounds.width / 2, bounds.y + bounds.height / 2, bounds.width / 2
    );
    gradient.addColorStop(0, '#f39c12');
    gradient.addColorStop(1, '#e67e22');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
    
    // Pulse animation
    const time = Date.now() / 300;
    const pulseScale = 1 + Math.sin(time) * 0.1;
    
    this.ctx.save();
    this.ctx.translate(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    this.ctx.scale(pulseScale, pulseScale);
    this.ctx.translate(-(bounds.x + bounds.width / 2), -(bounds.y + bounds.height / 2));
    
    // Exit symbol
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 28px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('🚪', bounds.x + bounds.width / 2, bounds.y + bounds.height / 2 + 3);
    
    this.ctx.restore();
    
    // Progress indicator
    if (exit.playersAtExit.size > 0) {
      this.ctx.fillStyle = '#2ecc71';
      this.ctx.fillRect(
        bounds.x,
        bounds.y - 8,
        bounds.width * progress,
        6
      );
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(bounds.x, bounds.y - 8, bounds.width, 6);
    }
    
    // Glow
    this.ctx.shadowColor = '#f39c12';
    this.ctx.shadowBlur = 20;
    this.ctx.strokeStyle = '#f39c12';
    this.ctx.lineWidth = 3;
    this.ctx.strokeRect(bounds.x + 2, bounds.y + 2, bounds.width - 4, bounds.height - 4);
    this.ctx.shadowBlur = 0;
  }

  private renderPlayer(player: Player): void {
    const bounds = player.getBounds();
    const color = player.color;
    
    if (player.isDead) {
      // Death animation
      this.ctx.globalAlpha = 0.5;
      this.ctx.fillStyle = '#c0392b';
      this.ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);
      this.ctx.globalAlpha = 1;
      return;
    }
    
    // Player body
    const gradient = this.ctx.createRadialGradient(
      player.position.x, player.position.y, 0,
      player.position.x, player.position.y, player.size / 2
    );
    gradient.addColorStop(0, this.lightenColor(color, 0.3));
    gradient.addColorStop(0.7, color);
    gradient.addColorStop(1, this.darkenColor(color, 0.4));
    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.arc(player.position.x, player.position.y, player.size / 2 - 2, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Player outline
    this.ctx.strokeStyle = this.darkenColor(color, 0.5);
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(player.position.x, player.position.y, player.size / 2 - 2, 0, Math.PI * 2);
    this.ctx.stroke();
    
    // Direction indicator
    if (player.velocity.x !== 0 || player.velocity.y !== 0) {
      const angle = Math.atan2(player.velocity.y, player.velocity.x);
      const indicatorLength = player.size / 2;
      this.ctx.fillStyle = '#fff';
      this.ctx.beginPath();
      this.ctx.moveTo(
        player.position.x + Math.cos(angle) * (player.size / 2 - 4),
        player.position.y + Math.sin(angle) * (player.size / 2 - 4)
      );
      this.ctx.lineTo(
        player.position.x + Math.cos(angle - 0.5) * indicatorLength,
        player.position.y + Math.sin(angle - 0.5) * indicatorLength
      );
      this.ctx.lineTo(
        player.position.x + Math.cos(angle + 0.5) * indicatorLength,
        player.position.y + Math.sin(angle + 0.5) * indicatorLength
      );
      this.ctx.fill();
    }
    
    // At exit indicator
    if (player.isAtExit) {
      this.ctx.fillStyle = '#f39c12';
      this.ctx.font = '16px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'bottom';
      this.ctx.fillText('✓', player.position.x, bounds.y - 4);
    }
  }

  private renderPlayerIndicator(player: Player, label: string): void {
    const bounds = player.getBounds();
    const color = player.color;
    
    // Health/Status bar background
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.fillRect(bounds.x - 2, bounds.y - 20, bounds.width + 4, 16);
    
    // Label
    this.ctx.fillStyle = color;
    this.ctx.font = 'bold 12px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(label, player.position.x, bounds.y - 12);
  }

  private renderUI(state: GameStateType, deltaTime: number): void {
    const loadedLevel = this.gameEngine.getLoadedLevel();
    
    // Level info
    this.ctx.fillStyle = '#ecf0f1';
    this.ctx.font = 'bold 24px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'top';
    this.ctx.fillText(`Level ${this.gameEngine.getCurrentLevel()}`, 16, 16);
    
    if (loadedLevel) {
      this.ctx.font = '16px Arial';
      this.ctx.fillText(loadedLevel.levelData.name, 16, 44);
    }

    // Control hints
    if (this.showControls) {
      this.controlHintTimer += deltaTime;
      if (this.controlHintTimer >= this.controlHintDuration) {
        this.showControls = false;
      }
      
      const alpha = Math.max(0, 1 - (this.controlHintTimer / this.controlHintDuration));
      this.ctx.globalAlpha = alpha * 0.8;
      
      this.ctx.fillStyle = '#2c3e50';
      this.ctx.fillRect(16, GAME_CONFIG.canvasHeight - 100, 350, 80);
      
      this.ctx.fillStyle = '#ecf0f1';
      this.ctx.font = '14px Arial';
      this.ctx.textAlign = 'left';
      this.ctx.fillText('Player 1 (Green): WASD to move', 24, GAME_CONFIG.canvasHeight - 80);
      this.ctx.fillText('Player 2 (Blue): Arrow Keys to move', 24, GAME_CONFIG.canvasHeight - 56);
      this.ctx.fillText('Press R to restart level', 24, GAME_CONFIG.canvasHeight - 32);
      
      this.ctx.globalAlpha = 1;
    }

    // State overlays
    switch (state) {
      case 'menu':
        this.renderMenuOverlay();
        break;
      case 'levelComplete':
        this.renderLevelCompleteOverlay();
        break;
      case 'gameComplete':
        this.renderGameCompleteOverlay();
        break;
      case 'paused':
        this.renderPauseOverlay();
        break;
    }
  }

  private renderMenuOverlay(): void {
    this.renderOverlay('CYBER VAULT INFILTRATION', [
      'Two agents. One mission.',
      'Work together to reach the exit.',
      '',
      'Press ENTER to start'
    ]);
  }

  private renderLevelCompleteOverlay(): void {
    this.renderOverlay('LEVEL COMPLETE!', [
      `Level ${this.gameEngine.getCurrentLevel()} cleared`,
      '',
      'Press SPACE for next level',
      'Press R to replay'
    ]);
  }

  private renderGameCompleteOverlay(): void {
    this.renderOverlay('MISSION ACCOMPLISHED!', [
      'Both agents have escaped the vault!',
      '',
      'Thanks for playing!',
      '',
      'Press R to play again'
    ]);
  }

  private renderPauseOverlay(): void {
    this.renderOverlay('PAUSED', [
      'Press ESC to resume'
    ]);
  }

  private renderOverlay(title: string, lines: string[]): void {
    // Darken background
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    this.ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight);
    
    // Title
    this.ctx.fillStyle = '#f39c12';
    this.ctx.font = 'bold 48px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(title, GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight / 2 - 80);
    
    // Lines
    this.ctx.fillStyle = '#ecf0f1';
    this.ctx.font = '20px Arial';
    lines.forEach((line, i) => {
      this.ctx.fillText(line, GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight / 2 - 20 + i * 32);
    });
  }

  private darkenColor(color: string, factor: number): string {
    // Simple color darkening
    const num = parseInt(color.replace('#', ''), 16);
    const r = Math.max(0, Math.floor(((num >> 16) & 0xff) * (1 - factor)));
    const g = Math.max(0, Math.floor(((num >> 8) & 0xff) * (1 - factor)));
    const b = Math.max(0, Math.floor((num & 0xff) * (1 - factor)));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  private lightenColor(color: string, factor: number): string {
    const num = parseInt(color.replace('#', ''), 16);
    const r = Math.min(255, Math.floor(((num >> 16) & 0xff) + (255 - ((num >> 16) & 0xff)) * factor));
    const g = Math.min(255, Math.floor(((num >> 8) & 0xff) + (255 - ((num >> 8) & 0xff)) * factor));
    const b = Math.min(255, Math.floor((num & 0xff) + (255 - (num & 0xff)) * factor));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  public destroy(): void {
    window.removeEventListener('resize', this.resizeCanvas.bind(this));
  }
}

export function createGameRenderer(canvas: HTMLCanvasElement, gameEngine: GameEngine): GameRenderer {
  return new GameRenderer(canvas, gameEngine);
}