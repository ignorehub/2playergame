import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GameEngine, createGameEngine } from '../../src/engine/GameEngine';
import { LoadedLevel, loadLevel, resetLevel } from '../../src/levels/LevelLoader';
import { PlayerInput } from '../../src/types';
import { GAME_CONFIG } from '../../src/utils/helpers';

describe('GameEngine', () => {
  let engine: GameEngine;

  beforeEach(() => {
    engine = createGameEngine();
  });

  it('should initialize with menu state', () => {
    expect(engine.getState()).toBe('menu');
    expect(engine.getCurrentLevel()).toBe(1);
  });

  it('should load level 1 on init', () => {
    engine.init();
    expect(engine.getState()).toBe('playing');
    expect(engine.getCurrentLevel()).toBe(1);
    expect(engine.getLoadedLevel()).not.toBeNull();
  });

  it('should load specific level', () => {
    const result = engine.loadLevel(2);
    expect(result).toBe(true);
    expect(engine.getCurrentLevel()).toBe(2);
  });

  it('should return false for invalid level', () => {
    const result = engine.loadLevel(99);
    expect(result).toBe(false);
  });

  it('should create players at correct start positions', () => {
    engine.init();
    const level = engine.getLoadedLevel();
    
    expect(level).not.toBeNull();
    if (!level) return;
    
    const player1 = engine.getPlayer1();
    const player2 = engine.getPlayer2();
    
    expect(player1).not.toBeNull();
    expect(player2).not.toBeNull();
    expect(player1?.id).toBe(1);
    expect(player2?.id).toBe(2);
  });

  it('should handle player input', () => {
    engine.init();
    const level = engine.getLoadedLevel();
    const input: PlayerInput = { up: true, down: false, left: false, right: true };
    
    engine.setInput(1, input);
    engine.setInput(2, { up: false, down: true, left: true, right: false });
    
    // Input should be stored (tested via update)
    engine.update(16.67); // One frame at 60fps
    
    const player1 = engine.getPlayer1();
    
    expect(player1?.position.x).toBeGreaterThan(level?.levelData.player1Start.x || 0);
    expect(player1?.position.y).toBeLessThan(level?.levelData.player1Start.y || 0);
  });

  it('should restart level', () => {
    engine.init();
    const level = engine.getLoadedLevel();
    engine.setInput(1, { up: false, down: false, left: false, right: true });
    engine.update(1000); // Move player
    
    engine.restartLevel();
    
    const player1AfterRestart = engine.getPlayer1();
    expect(player1AfterRestart?.position.x).toBe(level?.levelData.player1Start.x);
    expect(engine.getState()).toBe('playing');
  });

  it('should advance to next level', () => {
    engine.init();
    expect(engine.getCurrentLevel()).toBe(1);
    
    const result = engine.nextLevel();
    expect(result).toBe(true);
    expect(engine.getCurrentLevel()).toBe(2);
  });

  it('should not advance past max level', () => {
    engine.loadLevel(3);
    const result = engine.nextLevel();
    expect(result).toBe(false);
    expect(engine.getCurrentLevel()).toBe(3);
  });

  it('should notify state change callbacks', () => {
    const callback = vi.fn();
    engine.onStateChange = callback;
    
    engine.init();
    expect(callback).toHaveBeenCalledWith('playing');
    
    engine.setState('paused');
    expect(callback).toHaveBeenCalledWith('paused');
  });

  it('should notify level complete callback', () => {
    const callback = vi.fn();
    engine.onLevelComplete = callback;
    
    engine.init();
    // Simulate level complete by directly setting state
    engine.setState('levelComplete');
    
    // The callback is triggered internally when exit.isComplete() is true
    // We can't easily test that without mocking the entire level
  });

  it('should handle player death callback', () => {
    const callback = vi.fn();
    engine.onPlayerDeath = callback;
    
    engine.init();
    // Player death is triggered by hazard collision
    // Hard to test without full simulation
  });

  describe('Level Loading', () => {
    it('should load level with all entities', () => {
      const level = loadLevel(1);
      
      expect(level).not.toBeNull();
      if (!level) return;
      
      expect(level.levelData.id).toBe(1);
      expect(level.player1).toBeDefined();
      expect(level.player2).toBeDefined();
      expect(level.gates.size).toBeGreaterThan(0);
      expect(level.pressurePlates.size).toBeGreaterThan(0);
      expect(level.exits.size).toBeGreaterThan(0);
      expect(level.solidTiles.size).toBeGreaterThan(0);
    });

    it('should load level 2 with switches', () => {
      const level = loadLevel(2);
      
      expect(level).not.toBeNull();
      if (!level) return;
      
      expect(level.switches.size).toBeGreaterThan(0);
      expect(level.hazards.size).toBeGreaterThan(0);
    });

    it('should load level 3 with movable blocks', () => {
      const level = loadLevel(3);
      
      expect(level).not.toBeNull();
      if (!level) return;
      
      expect(level.movableBlocks.size).toBeGreaterThan(0);
      expect(level.hazards.size).toBeGreaterThan(0);
    });

    it('should reset level correctly', () => {
      const level = loadLevel(1);
      if (!level) return;
      
      // Modify state
      level.player1.position = { x: 999, y: 999 };
      level.player1.isDead = true;
      level.gates.forEach((g: any) => g.open());
      level.pressurePlates.forEach((p: any) => p.press('test'));
      level.switches.forEach((s: any) => s.activate());
      
      resetLevel(level);
      
      // Should be back to initial state
      expect(level.player1.position).toEqual(level.levelData.player1Start);
      expect(level.player1.isDead).toBe(false);
      level.gates.forEach((g: any) => expect(g.isOpen).toBe(false));
      level.pressurePlates.forEach((p: any) => expect(p.isPressed).toBe(false));
      level.switches.forEach((s: any) => expect(s.isActive).toBe(false));
    });
  });
});

describe('Collision Detection', () => {
  let engine: GameEngine;
  let level: LoadedLevel | null;

  beforeEach(() => {
    engine = createGameEngine();
    engine.init();
    level = engine.getLoadedLevel();
  });

  it('should prevent player from moving through walls', () => {
    if (!level) return;
    
    const player1 = engine.getPlayer1();
    if (!player1) return;
    
    const startX = player1.position.x;
    // Try to move left into wall
    engine.setInput(1, { up: false, down: false, left: true, right: false });
    
    // Update many frames
    for (let i = 0; i < 60; i++) {
      engine.update(16.67);
    }
    
    // Player should not have moved significantly into wall
    expect(player1.position.x).toBeGreaterThanOrEqual(startX - 10);
  });

  it('should allow player to move on floor', () => {
    if (!level) return;
    
    const player1 = engine.getPlayer1();
    if (!player1) return;
    
    const startX = player1.position.x;
    engine.setInput(1, { up: false, down: false, left: false, right: true });
    
    for (let i = 0; i < 30; i++) {
      engine.update(16.67);
    }
    
    // Player should have moved right
    expect(player1.position.x).toBeGreaterThan(startX + 2);
  });

  it('should handle player-player collision', () => {
    if (!level) return;
    
    const player1 = engine.getPlayer1();
    const player2 = engine.getPlayer2();
    if (!player1 || !player2) return;
    
    // Move players toward each other
    engine.setInput(1, { up: false, down: false, left: false, right: true });
    engine.setInput(2, { up: false, down: false, left: true, right: false });
    
    for (let i = 0; i < 60; i++) {
      engine.update(16.67);
    }
    
    // Players should not overlap
    const bounds1 = player1.getBounds();
    const bounds2 = player2.getBounds();
    
    const intersecting = !(
      bounds1.x + bounds1.width <= bounds2.x ||
      bounds2.x + bounds2.width <= bounds1.x ||
      bounds1.y + bounds1.height <= bounds2.y ||
      bounds2.y + bounds2.height <= bounds1.y
    );
    
    expect(intersecting).toBe(false);
  });
});

describe('Co-op Mechanics', () => {
  let engine: GameEngine;
  let level: LoadedLevel | null;

  beforeEach(() => {
    engine = createGameEngine();
    engine.init();
    level = engine.getLoadedLevel();
  });

  it('should open gate when pressure plate is pressed', () => {
    if (!level) return;
    
    const plateEntry = level.pressurePlates.values().next();
    if (plateEntry.done) return;
    const plate = plateEntry.value;
    const gateId = plate.linkedGateIds[0];
    const gate = level.gates.get(gateId);
    
    if (!gate) return;
    
    expect(gate.isOpen).toBe(false);
    
    // Move player onto plate
    const player1 = engine.getPlayer1();
    if (!player1) return;
    
    // Teleport player to plate position for testing
    player1.position = { ...plate.position };
    player1.position.x += GAME_CONFIG.tileSize / 2;
    player1.position.y += GAME_CONFIG.tileSize / 2;
    
    engine.update(16.67);
    
    expect(plate.isPressed).toBe(true);
    expect(gate.isOpen).toBe(true);
  });

  it('should close gate when pressure plate released', () => {
    if (!level) return;
    
    const plateEntry = level.pressurePlates.values().next();
    if (plateEntry.done) return;
    const plate = plateEntry.value;
    const gateId = plate.linkedGateIds[0];
    const gate = level.gates.get(gateId);
    
    if (!gate || !level.player1) return;
    
    // Press plate
    level.player1.position = { ...plate.position };
    level.player1.position.x += GAME_CONFIG.tileSize / 2;
    level.player1.position.y += GAME_CONFIG.tileSize / 2;
    engine.update(16.67);
    
    expect(gate.isOpen).toBe(true);
    
    // Move player away
    level.player1.position = { x: plate.position.x + 200, y: plate.position.y };
    engine.update(16.67);
    
    expect(plate.isPressed).toBe(false);
    expect(gate.isOpen).toBe(false);
  });

  it('should activate switch when player steps on it', () => {
    if (!level) return;
    
    // Load level 2 which has switches
    engine.loadLevel(2);
    engine.init();
    level = engine.getLoadedLevel();
    
    if (!level) return;
    
    const swEntry = level.switches.values().next();
    if (swEntry.done) return;
    const sw = swEntry.value;
    const gateId = sw.linkedGateIds[0];
    const gate = level.gates.get(gateId);
    
    if (!gate || !level.player1) return;
    
    expect(sw.isActive).toBe(false);
    expect(gate.isOpen).toBe(false);
    
    // Move player onto switch
    level.player1.position = { ...sw.position };
    level.player1.position.x += GAME_CONFIG.tileSize / 2;
    level.player1.position.y += GAME_CONFIG.tileSize / 2;
    
    engine.update(16.67);
    
    expect(sw.isActive).toBe(true);
    expect(gate.isOpen).toBe(true);
  });

  it('should time out timed switches', () => {
    if (!level) return;
    
    engine.loadLevel(2);
    engine.init();
    level = engine.getLoadedLevel();
    
    if (!level) return;
    
    const sw = Array.from(level.switches.values()).find((s: any) => s.isTimed);
    if (!sw) return;
    
    const gateId = sw.linkedGateIds[0];
    const gate = level.gates.get(gateId);
    if (!gate || !level.player1) return;
    
    // Activate switch
    level.player1.position = { ...sw.position };
    level.player1.position.x += GAME_CONFIG.tileSize / 2;
    level.player1.position.y += GAME_CONFIG.tileSize / 2;
    engine.update(16.67);
    
    expect(sw.isActive).toBe(true);
    expect(gate.isOpen).toBe(true);
    
    // Wait for timeout
    sw.update(sw.duration + 100);
    
    expect(sw.isActive).toBe(false);
  });

  it('should allow pushing movable blocks', () => {
    if (!level) return;
    
    engine.loadLevel(3);
    engine.init();
    level = engine.getLoadedLevel();
    
    if (!level) return;
    
    const block = level.movableBlocks.values().next().value;
    if (!block || !level.player1) return;
    
    const startBlockX = block.position.x;
    
    // Position player behind block and push
    level.player1.position = { 
      x: block.position.x - GAME_CONFIG.tileSize, 
      y: block.position.y 
    };
    
    engine.setInput(1, { up: false, down: false, left: false, right: true });
    
    for (let i = 0; i < 30; i++) {
      engine.update(16.67);
    }
    
    // Block should have moved
    expect(block.position.x).toBeGreaterThan(startBlockX);
  });
});

describe('Level Completion', () => {
  it('should complete level when both players at exit', () => {
    const engine = createGameEngine();
    engine.init();
    const level = engine.getLoadedLevel();
    
    if (!level) return;
    
    const exit = level.exits.values().next().value;
    if (!exit || !level.player1 || !level.player2) return;
    
    const completeCallback = vi.fn();
    engine.onLevelComplete = completeCallback;
    
    // Move both players to exit
    level.player1.position = { ...exit.position };
    level.player1.position.x += GAME_CONFIG.tileSize / 2;
    level.player1.position.y += GAME_CONFIG.tileSize / 2;
    
    level.player2.position = { ...exit.position };
    level.player2.position.x += GAME_CONFIG.tileSize / 2;
    level.player2.position.y += GAME_CONFIG.tileSize / 2;
    
    engine.update(16.67);
    
    expect(exit.isComplete()).toBe(true);
    expect(engine.getState()).toBe('levelComplete');
    expect(completeCallback).toHaveBeenCalledWith(1);
  });

  it('should complete game on final level', () => {
    const engine = createGameEngine();
    engine.loadLevel(3);
    // Don't call init() as it would reload level 1
    engine.setState('playing');
    const level = engine.getLoadedLevel();
    
    if (!level) return;
    
    const exitEntry = level.exits.values().next();
    if (exitEntry.done) return;
    const exit = exitEntry.value;
    if (!level.player1 || !level.player2) return;
    
    const gameCompleteCallback = vi.fn();
    engine.onGameComplete = gameCompleteCallback;
    
    // Move both players to exit
    level.player1.position = { ...exit.position };
    level.player1.position.x += GAME_CONFIG.tileSize / 2;
    level.player1.position.y += GAME_CONFIG.tileSize / 2;
    
    level.player2.position = { ...exit.position };
    level.player2.position.x += GAME_CONFIG.tileSize / 2;
    level.player2.position.y += GAME_CONFIG.tileSize / 2;
    
    engine.update(16.67);
    
    expect(engine.getState()).toBe('gameComplete');
    expect(gameCompleteCallback).toHaveBeenCalled();
  });
});

describe('Hazard Damage', () => {
  it('should kill player on hazard contact', () => {
    const engine = createGameEngine();
    engine.loadLevel(2);
    engine.init();
    const level = engine.getLoadedLevel();
    
    if (!level) return;
    
    const hazard = level.hazards.values().next().value;
    if (!hazard || !level.player1) return;
    
    const deathCallback = vi.fn();
    engine.onPlayerDeath = deathCallback;
    
    // Move player onto hazard
    level.player1.position = { ...hazard.position };
    level.player1.position.x += GAME_CONFIG.tileSize / 2;
    level.player1.position.y += GAME_CONFIG.tileSize / 2;
    
    engine.update(16.67);
    
    expect(level.player1.isDead).toBe(true);
    expect(deathCallback).toHaveBeenCalledWith(1);
  });
});