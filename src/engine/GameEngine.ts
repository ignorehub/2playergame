import { GameStateType, PlayerInput, Rect } from '../types';
import { GAME_CONFIG } from '../utils/helpers';
import { Player } from '../entities/Player';
import { Gate } from '../entities/Gate';
import { Switch } from '../entities/Switch';
import { PressurePlate } from '../entities/PressurePlate';
import { MovableBlock } from '../entities/MovableBlock';
import { Exit } from '../entities/Exit';
import { Hazard } from '../entities/Hazard';
import { LoadedLevel, loadLevel, resetLevel } from '../levels/LevelLoader';

export class GameEngine {
  public state: GameStateType = 'menu';
  public currentLevel: number = 1;
  public maxLevel: number = 3;
  
  private loadedLevel: LoadedLevel | null = null;
  private inputState: { player1: PlayerInput; player2: PlayerInput } = {
    player1: { up: false, down: false, left: false, right: false },
    player2: { up: false, down: false, left: false, right: false },
  };
  
  private accumulator: number = 0;
  private readonly fixedTimeStep: number = 1000 / 60; // 60 FPS fixed timestep
  
  public onStateChange: ((state: GameStateType) => void) | null = null;
  public onLevelComplete: ((level: number) => void) | null = null;
  public onGameComplete: (() => void) | null = null;
  public onPlayerDeath: ((playerId: 1 | 2) => void) | null = null;

  constructor() {
    this.maxLevel = GAME_CONFIG.maxLevels;
  }

  public init(): void {
    this.loadLevel(1);
    this.state = 'playing';
    this.notifyStateChange();
  }

  public loadLevel(levelId: number): boolean {
    const loaded = loadLevel(levelId);
    if (!loaded) return false;
    
    this.loadedLevel = loaded;
    this.currentLevel = levelId;
    return true;
  }

  public restartLevel(): void {
    if (this.loadedLevel) {
      resetLevel(this.loadedLevel);
      this.state = 'playing';
      this.notifyStateChange();
    }
  }

  public nextLevel(): boolean {
    if (this.currentLevel < this.maxLevel) {
      return this.loadLevel(this.currentLevel + 1);
    }
    return false;
  }

  public setInput(player: 1 | 2, input: PlayerInput): void {
    this.inputState[`player${player}` as keyof typeof this.inputState] = input;
  }

  public update(deltaTime: number): void {
    if (this.state !== 'playing' || !this.loadedLevel) return;

    this.accumulator += deltaTime;
    
    while (this.accumulator >= this.fixedTimeStep) {
      this.fixedUpdate(this.fixedTimeStep);
      this.accumulator -= this.fixedTimeStep;
    }
  }

  private fixedUpdate(deltaTime: number): void {
    if (!this.loadedLevel) return;

    const { player1, player2, gates, switches, pressurePlates, movableBlocks, exits, hazards, solidTiles, levelData } = this.loadedLevel;

    // Update players
    player1.update(this.inputState.player1, deltaTime / 1000);
    player2.update(this.inputState.player2, deltaTime / 1000);

    // Collision detection and resolution for players
    this.resolvePlayerCollisions(player1, solidTiles, levelData.tileSize, levelData.width, levelData.height);
    this.resolvePlayerCollisions(player2, solidTiles, levelData.tileSize, levelData.width, levelData.height);

    // Check player-player collision
    this.resolvePlayerPlayerCollision(player1, player2);

    // Check player-movable block collisions
    this.resolvePlayerBlockCollisions(player1, movableBlocks, solidTiles, levelData.tileSize);
    this.resolvePlayerBlockCollisions(player2, movableBlocks, solidTiles, levelData.tileSize);

    // Update switches
    for (const sw of switches.values()) {
      sw.update(deltaTime);
    }

    // Check pressure plates
    this.updatePressurePlates(player1, pressurePlates, gates);
    this.updatePressurePlates(player2, pressurePlates, gates);

    // Check switches
    this.updateSwitches(player1, switches, gates);
    this.updateSwitches(player2, switches, gates);

    // Update gate solid tiles
    this.updateGateSolidTiles(gates, solidTiles, levelData.tileSize);

    // Check hazards
    this.checkHazards(player1, hazards);
    this.checkHazards(player2, hazards);

    // Check exits
    this.checkExits(player1, exits);
    this.checkExits(player2, exits);

    // Check level completion
    this.checkLevelComplete(exits);
  }

  private resolvePlayerCollisions(player: Player, solidTiles: Set<string>, tileSize: number, levelWidth: number, levelHeight: number): void {
    const bounds = player.getBounds();
    const halfSize = player.size / 2;

    // Check X axis
    const nextX = player.position.x + player.velocity.x * (1/60);
    const testBoundsX: Rect = {
      x: nextX - halfSize,
      y: bounds.y,
      width: player.size,
      height: player.size,
    };

    if (this.checkTileCollision(testBoundsX, solidTiles, tileSize)) {
      player.velocity.x = 0;
    } else {
      player.position.x = nextX;
    }

    // Check Y axis
    const nextY = player.position.y + player.velocity.y * (1/60);
    const testBoundsY: Rect = {
      x: bounds.x,
      y: nextY - halfSize,
      width: player.size,
      height: player.size,
    };

    if (this.checkTileCollision(testBoundsY, solidTiles, tileSize)) {
      player.velocity.y = 0;
    } else {
      player.position.y = nextY;
    }

    // Clamp to world bounds
    const worldWidth = levelWidth * tileSize;
    const worldHeight = levelHeight * tileSize;
    player.position.x = Math.max(halfSize, Math.min(worldWidth - halfSize, player.position.x));
    player.position.y = Math.max(halfSize, Math.min(worldHeight - halfSize, player.position.y));
  }

  private checkTileCollision(bounds: Rect, solidTiles: Set<string>, tileSize: number): boolean {
    const left = Math.floor(bounds.x / tileSize);
    const right = Math.floor((bounds.x + bounds.width - 1) / tileSize);
    const top = Math.floor(bounds.y / tileSize);
    const bottom = Math.floor((bounds.y + bounds.height - 1) / tileSize);

    for (let x = left; x <= right; x++) {
      for (let y = top; y <= bottom; y++) {
        if (solidTiles.has(`${x},${y}`)) {
          return true;
        }
      }
    }
    return false;
  }

  private resolvePlayerPlayerCollision(player1: Player, player2: Player): void {
    const bounds1 = player1.getBounds();
    const bounds2 = player2.getBounds();

    if (this.rectsIntersect(bounds1, bounds2)) {
      // Push players apart
      const dx = player1.position.x - player2.position.x;
      const dy = player1.position.y - player2.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy) || 1;
      const overlap = (player1.size + player2.size) / 2 - distance;
      
      if (overlap > 0) {
        const pushX = (dx / distance) * (overlap / 2);
        const pushY = (dy / distance) * (overlap / 2);
        
        player1.position.x += pushX;
        player1.position.y += pushY;
        player2.position.x -= pushX;
        player2.position.y -= pushY;
      }
    }
  }

  private resolvePlayerBlockCollisions(
    player: Player, 
    movableBlocks: Map<string, MovableBlock>, 
    solidTiles: Set<string>, 
    tileSize: number
  ): void {
    const playerBounds = player.getBounds();

    for (const block of movableBlocks.values()) {
      const blockBounds = block.getBounds();
      
      if (this.rectsIntersect(playerBounds, blockBounds)) {
        // Calculate overlap
        const dx = player.position.x - block.position.x;
        const dy = player.position.y - block.position.y;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);
        const overlapX = (player.size + block.width) / 2 - absDx;
        const overlapY = (player.size + block.height) / 2 - absDy;

        if (overlapX < overlapY) {
          // Push horizontally
          const pushX = dx > 0 ? overlapX : -overlapX;
          const newBlockX = block.position.x - pushX;
          
          // Check if block can move
          const testBlockBounds: Rect = {
            x: newBlockX,
            y: block.position.y,
            width: block.width,
            height: block.height,
          };
          
          if (!this.checkTileCollision(testBlockBounds, solidTiles, tileSize) && 
              !this.checkBlockBlockCollision(block, testBlockBounds, movableBlocks)) {
            block.position.x = newBlockX;
            player.position.x += pushX;
          } else {
            // Can't push block, push player back
            player.position.x -= pushX;
          }
        } else {
          // Push vertically
          const pushY = dy > 0 ? overlapY : -overlapY;
          const newBlockY = block.position.y - pushY;
          
          const testBlockBounds: Rect = {
            x: block.position.x,
            y: newBlockY,
            width: block.width,
            height: block.height,
          };
          
          if (!this.checkTileCollision(testBlockBounds, solidTiles, tileSize) && 
              !this.checkBlockBlockCollision(block, testBlockBounds, movableBlocks)) {
            block.position.y = newBlockY;
            player.position.y += pushY;
          } else {
            player.position.y -= pushY;
          }
        }
      }
    }
  }

  private checkBlockBlockCollision(
    excludeBlock: MovableBlock, 
    testBounds: Rect, 
    movableBlocks: Map<string, MovableBlock>
  ): boolean {
    for (const block of movableBlocks.values()) {
      if (block === excludeBlock) continue;
      if (this.rectsIntersect(testBounds, block.getBounds())) {
        return true;
      }
    }
    return false;
  }

  private updatePressurePlates(
    player: Player, 
    pressurePlates: Map<string, PressurePlate>, 
    gates: Map<string, Gate>
  ): void {
    const playerBounds = player.getBounds();

    for (const plate of pressurePlates.values()) {
      const plateBounds = plate.getBounds();
      
      if (this.rectsIntersect(playerBounds, plateBounds)) {
        plate.press(player.getId());
        this.openLinkedGates(plate.linkedGateIds, gates);
      } else {
        plate.release(player.getId());
        if (!plate.isPressed) {
          this.closeLinkedGates(plate.linkedGateIds, gates);
        }
      }
    }
  }

  private updateSwitches(
    player: Player, 
    switches: Map<string, Switch>, 
    gates: Map<string, Gate>
  ): void {
    const playerBounds = player.getBounds();

    for (const sw of switches.values()) {
      const switchBounds = sw.getBounds();
      
      if (this.rectsIntersect(playerBounds, switchBounds)) {
        if (!sw.isActive) {
          sw.activate();
          this.openLinkedGates(sw.linkedGateIds, gates);
        }
      }
    }
  }

  private openLinkedGates(gateIds: string[], gates: Map<string, Gate>): void {
    for (const gateId of gateIds) {
      const gate = gates.get(gateId);
      if (gate) {
        gate.open();
      }
    }
  }

  private closeLinkedGates(gateIds: string[], gates: Map<string, Gate>): void {
    for (const gateId of gateIds) {
      const gate = gates.get(gateId);
      if (gate && !this.isGateHeldOpenBySwitch(gateId) && !this.isGateHeldOpenByPlate(gateId)) {
        gate.close();
      }
    }
  }

  private isGateHeldOpenBySwitch(gateId: string): boolean {
    if (!this.loadedLevel) return false;
    for (const sw of this.loadedLevel.switches.values()) {
      if (sw.isActive && sw.linkedGateIds.includes(gateId)) {
        return true;
      }
    }
    return false;
  }

  private isGateHeldOpenByPlate(gateId: string): boolean {
    if (!this.loadedLevel) return false;
    for (const plate of this.loadedLevel.pressurePlates.values()) {
      if (plate.isPressed && plate.linkedGateIds.includes(gateId)) {
        return true;
      }
    }
    return false;
  }

  private updateGateSolidTiles(gates: Map<string, Gate>, solidTiles: Set<string>, tileSize: number): void {
    // Remove old gate tiles
    const keysToRemove: string[] = [];
    for (const key of solidTiles) {
      const [x, y] = key.split(',').map(Number);
      // Check if this tile belongs to a gate
      for (const gate of gates.values()) {
        const gateGrid = { x: Math.floor(gate.position.x / tileSize), y: Math.floor(gate.position.y / tileSize) };
        if ((x === gateGrid.x && y === gateGrid.y) ||
            (!gate.isVertical && x === gateGrid.x + 1 && y === gateGrid.y) ||
            (gate.isVertical && x === gateGrid.x && y === gateGrid.y + 1)) {
          keysToRemove.push(key);
        }
      }
    }
    for (const key of keysToRemove) {
      solidTiles.delete(key);
    }

    // Add closed gate tiles
    for (const gate of gates.values()) {
      if (!gate.isOpen) {
        const gateGrid = { x: Math.floor(gate.position.x / tileSize), y: Math.floor(gate.position.y / tileSize) };
        solidTiles.add(`${gateGrid.x},${gateGrid.y}`);
        if (!gate.isVertical) {
          solidTiles.add(`${gateGrid.x + 1},${gateGrid.y}`);
        } else {
          solidTiles.add(`${gateGrid.x},${gateGrid.y + 1}`);
        }
      }
    }
  }

  private checkHazards(player: Player, hazards: Map<string, Hazard>): void {
    const playerBounds = player.getBounds();

    for (const hazard of hazards.values()) {
      const hazardBounds = hazard.getBounds();
      
      if (this.rectsIntersect(playerBounds, hazardBounds)) {
        player.isDead = true;
        this.onPlayerDeath?.(player.id);
        this.state = 'playing'; // Could add game over state
        this.notifyStateChange();
        break;
      }
    }
  }

  private checkExits(player: Player, exits: Map<string, Exit>): void {
    const playerBounds = player.getBounds();

    for (const exit of exits.values()) {
      const exitBounds = exit.getBounds();
      
      if (this.rectsIntersect(playerBounds, exitBounds)) {
        if (!player.isAtExit) {
          player.isAtExit = true;
          exit.playerEnter(player.id);
        }
      } else {
        if (player.isAtExit) {
          player.isAtExit = false;
          exit.playerExit(player.id);
        }
      }
    }
  }

  private checkLevelComplete(exits: Map<string, Exit>): void {
    for (const exit of exits.values()) {
      if (exit.isComplete()) {
        this.state = 'levelComplete';
        this.notifyStateChange();
        this.onLevelComplete?.(this.currentLevel);
        
        if (this.currentLevel >= this.maxLevel) {
          this.state = 'gameComplete';
          this.notifyStateChange();
          this.onGameComplete?.();
        }
        break;
      }
    }
  }

  private rectsIntersect(a: Rect, b: Rect): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  public getLoadedLevel(): LoadedLevel | null {
    return this.loadedLevel;
  }

  public getState(): GameStateType {
    return this.state;
  }

  public getCurrentLevel(): number {
    return this.currentLevel;
  }

  public getPlayer1(): Player | null {
    return this.loadedLevel?.player1 || null;
  }

  public getPlayer2(): Player | null {
    return this.loadedLevel?.player2 || null;
  }

  public setState(state: GameStateType): void {
    this.state = state;
    this.notifyStateChange();
  }

  private notifyStateChange(): void {
    this.onStateChange?.(this.state);
  }
}

export function createGameEngine(): GameEngine {
  return new GameEngine();
}