import { describe, it, expect, beforeEach } from 'vitest';
import { Player, createPlayer } from '../../src/entities/Player';
import { Gate, createGate } from '../../src/entities/Gate';
import { Switch, createSwitch } from '../../src/entities/Switch';
import { PressurePlate, createPressurePlate } from '../../src/entities/PressurePlate';
import { MovableBlock, createMovableBlock } from '../../src/entities/MovableBlock';
import { Exit, createExit } from '../../src/entities/Exit';
import { Hazard, createHazard } from '../../src/entities/Hazard';
import { Vec2, PlayerInput, Color } from '../../src/types';
import { GAME_CONFIG } from '../../src/utils/helpers';

describe('Player', () => {
  let player: Player;
  const startPos: Vec2 = { x: 100, y: 100 };

  beforeEach(() => {
    player = createPlayer(1, startPos);
  });

  it('should create player with correct initial values', () => {
    expect(player.id).toBe(1);
    expect(player.position).toEqual(startPos);
    expect(player.size).toBe(GAME_CONFIG.playerSize);
    expect(player.speed).toBe(GAME_CONFIG.playerSpeed);
    expect(player.isAtExit).toBe(false);
    expect(player.isDead).toBe(false);
  });

  it('should return correct bounds', () => {
    const bounds = player.getBounds();
    const halfSize = player.size / 2;
    expect(bounds.x).toBe(startPos.x - halfSize);
    expect(bounds.y).toBe(startPos.y - halfSize);
    expect(bounds.width).toBe(player.size);
    expect(bounds.height).toBe(player.size);
  });

  it('should update position based on input', () => {
    const input: PlayerInput = { up: false, down: false, left: true, right: false };
    player.update(input, 1/60);
    
    expect(player.position.x).toBeLessThan(startPos.x);
    expect(player.position.y).toBe(startPos.y);
  });

  it('should handle diagonal movement with normalization', () => {
    const input: PlayerInput = { up: true, down: false, left: true, right: false };
    const initialX = player.position.x;
    const initialY = player.position.y;
    
    player.update(input, 1/60);
    
    const dx = initialX - player.position.x;
    const dy = initialY - player.position.y;
    expect(Math.abs(dx - dy)).toBeLessThan(0.1); // Should be roughly equal (normalized)
  });

  it('should reset to start position', () => {
    player.position = { x: 500, y: 500 };
    player.velocity = { x: 10, y: 10 };
    player.isAtExit = true;
    player.isDead = true;
    
    player.reset(startPos);
    
    expect(player.position).toEqual(startPos);
    expect(player.velocity).toEqual({ x: 0, y: 0 });
    expect(player.isAtExit).toBe(false);
    expect(player.isDead).toBe(false);
  });

  it('should return correct type and id', () => {
    expect(player.getType()).toBe('player');
    expect(player.getId()).toBe('player1');
  });
});

describe('Gate', () => {
  let gate: Gate;
  const gateData = {
    id: 'gate_1',
    position: { x: 200, y: 200 },
    color: 'blue' as Color,
    isOpen: false,
    isVertical: false,
  };

  beforeEach(() => {
    gate = createGate(gateData);
  });

  it('should create gate with correct properties', () => {
    expect(gate.id).toBe('gate_1');
    expect(gate.position).toEqual(gateData.position);
    expect(gate.color).toBe('blue');
    expect(gate.isOpen).toBe(false);
    expect(gate.isVertical).toBe(false);
  });

  it('should open and close correctly', () => {
    expect(gate.isOpen).toBe(false);
    
    gate.open();
    expect(gate.isOpen).toBe(true);
    
    gate.close();
    expect(gate.isOpen).toBe(false);
  });

  it('should toggle state', () => {
    gate.toggle();
    expect(gate.isOpen).toBe(true);
    
    gate.toggle();
    expect(gate.isOpen).toBe(false);
  });

  it('should return correct bounds', () => {
    const bounds = gate.getBounds();
    expect(bounds.x).toBe(gateData.position.x);
    expect(bounds.y).toBe(gateData.position.y);
    expect(bounds.width).toBe(GAME_CONFIG.tileSize * 2);
    expect(bounds.height).toBe(GAME_CONFIG.tileSize);
  });

  it('should be solid when closed', () => {
    expect(gate.isSolid()).toBe(true);
    gate.open();
    expect(gate.isSolid()).toBe(false);
  });

  it('should return correct type', () => {
    expect(gate.getType()).toBe('gate');
  });
});

describe('Switch', () => {
  let sw: Switch;
  const switchData = {
    id: 'switch_1',
    position: { x: 100, y: 100 },
    color: 'red' as Color,
    linkedGateIds: ['gate_1', 'gate_2'],
    isTimed: true,
    duration: 3000,
  };

  beforeEach(() => {
    sw = createSwitch(switchData);
  });

  it('should create switch with correct properties', () => {
    expect(sw.id).toBe('switch_1');
    expect(sw.position).toEqual(switchData.position);
    expect(sw.color).toBe('red');
    expect(sw.linkedGateIds).toEqual(['gate_1', 'gate_2']);
    expect(sw.isTimed).toBe(true);
    expect(sw.duration).toBe(3000);
    expect(sw.isActive).toBe(false);
  });

  it('should activate and start timer', () => {
    sw.activate();
    expect(sw.isActive).toBe(true);
    expect(sw.activationTimer).toBe(3000);
  });

  it('should deactivate', () => {
    sw.activate();
    sw.deactivate();
    expect(sw.isActive).toBe(false);
    expect(sw.activationTimer).toBe(0);
  });

  it('should count down timer on update', () => {
    sw.activate();
    sw.update(1000);
    expect(sw.activationTimer).toBe(2000);
    expect(sw.isActive).toBe(true);
  });

  it('should auto-deactivate when timer expires', () => {
    sw.activate();
    sw.update(3000);
    expect(sw.isActive).toBe(false);
    expect(sw.activationTimer).toBe(0);
  });

  it('should not count down when not timed', () => {
    const nonTimedSwitch = createSwitch({ ...switchData, isTimed: false });
    nonTimedSwitch.activate();
    nonTimedSwitch.update(5000);
    expect(nonTimedSwitch.isActive).toBe(true);
    expect(nonTimedSwitch.activationTimer).toBe(0);
  });

  it('should return correct bounds and type', () => {
    const bounds = sw.getBounds();
    expect(bounds.width).toBe(GAME_CONFIG.tileSize);
    expect(bounds.height).toBe(GAME_CONFIG.tileSize);
    expect(sw.getType()).toBe('switch');
  });
});

describe('PressurePlate', () => {
  let plate: PressurePlate;
  const plateData = {
    id: 'plate_1',
    position: { x: 150, y: 150 },
    color: 'green' as Color,
    linkedGateIds: ['gate_1'],
  };

  beforeEach(() => {
    plate = createPressurePlate(plateData);
  });

  it('should create pressure plate with correct properties', () => {
    expect(plate.id).toBe('plate_1');
    expect(plate.position).toEqual(plateData.position);
    expect(plate.color).toBe('green');
    expect(plate.linkedGateIds).toEqual(['gate_1']);
    expect(plate.isPressed).toBe(false);
    expect(plate.pressedBy).toEqual([]);
  });

  it('should track entities pressing it', () => {
    plate.press('player1');
    expect(plate.isPressed).toBe(true);
    expect(plate.pressedBy).toContain('player1');
    
    plate.press('player2');
    expect(plate.pressedBy).toContain('player2');
    expect(plate.pressedBy.length).toBe(2);
  });

  it('should release entities', () => {
    plate.press('player1');
    plate.press('player2');
    plate.release('player1');
    expect(plate.pressedBy).not.toContain('player1');
    expect(plate.pressedBy).toContain('player2');
    expect(plate.isPressed).toBe(true);
  });

  it('should be not pressed when all entities release', () => {
    plate.press('player1');
    plate.release('player1');
    expect(plate.isPressed).toBe(false);
    expect(plate.pressedBy).toEqual([]);
  });

  it('should return correct bounds and type', () => {
    const bounds = plate.getBounds();
    expect(bounds.width).toBe(GAME_CONFIG.tileSize);
    expect(bounds.height).toBe(GAME_CONFIG.tileSize);
    expect(plate.getType()).toBe('pressurePlate');
  });

  it('isActive should match isPressed', () => {
    expect(plate.isActive()).toBe(false);
    plate.press('player1');
    expect(plate.isActive()).toBe(true);
  });
});

describe('MovableBlock', () => {
  let block: MovableBlock;
  const blockData = {
    id: 'block_1',
    position: { x: 300, y: 300 },
    color: 'gray' as Color,
  };

  beforeEach(() => {
    block = createMovableBlock(blockData);
  });

  it('should create block with correct properties', () => {
    expect(block.id).toBe('block_1');
    expect(block.position).toEqual(blockData.position);
    expect(block.color).toBe('gray');
    expect(block.velocity).toEqual({ x: 0, y: 0 });
  });

  it('should set position', () => {
    const newPos: Vec2 = { x: 400, y: 400 };
    block.setPosition(newPos);
    expect(block.position).toEqual(newPos);
  });

  it('should move by delta', () => {
    block.move({ x: 10, y: -5 });
    expect(block.position.x).toBe(310);
    expect(block.position.y).toBe(295);
  });

  it('should return correct bounds and type', () => {
    const bounds = block.getBounds();
    expect(bounds.width).toBe(GAME_CONFIG.tileSize);
    expect(bounds.height).toBe(GAME_CONFIG.tileSize);
    expect(block.getType()).toBe('movableBlock');
  });

  it('should always be solid', () => {
    expect(block.isSolid()).toBe(true);
  });
});

describe('Exit', () => {
  let exit: Exit;
  const exitData = {
    id: 'exit_1',
    position: { x: 500, y: 500 },
    requiredPlayers: 2,
  };

  beforeEach(() => {
    exit = createExit(exitData);
  });

  it('should create exit with correct properties', () => {
    expect(exit.id).toBe('exit_1');
    expect(exit.position).toEqual(exitData.position);
    expect(exit.requiredPlayers).toBe(2);
    expect(exit.playersAtExit.size).toBe(0);
  });

  it('should track players at exit', () => {
    exit.playerEnter(1);
    expect(exit.playersAtExit.has(1)).toBe(true);
    expect(exit.playersAtExit.size).toBe(1);
    
    exit.playerEnter(2);
    expect(exit.playersAtExit.size).toBe(2);
  });

  it('should remove players from exit', () => {
    exit.playerEnter(1);
    exit.playerEnter(2);
    exit.playerExit(1);
    expect(exit.playersAtExit.has(1)).toBe(false);
    expect(exit.playersAtExit.size).toBe(1);
  });

  it('should report complete when required players present', () => {
    expect(exit.isComplete()).toBe(false);
    exit.playerEnter(1);
    expect(exit.isComplete()).toBe(false);
    exit.playerEnter(2);
    expect(exit.isComplete()).toBe(true);
  });

  it('should reset', () => {
    exit.playerEnter(1);
    exit.playerEnter(2);
    exit.reset();
    expect(exit.playersAtExit.size).toBe(0);
    expect(exit.isComplete()).toBe(false);
  });

  it('should return correct bounds and type', () => {
    const bounds = exit.getBounds();
    expect(bounds.width).toBe(GAME_CONFIG.tileSize);
    expect(bounds.height).toBe(GAME_CONFIG.tileSize);
    expect(exit.getType()).toBe('exit');
  });
});

describe('Hazard', () => {
  let hazard: Hazard;
  const hazardData = {
    id: 'hazard_1',
    position: { x: 100, y: 100 },
    damage: 1,
  };

  beforeEach(() => {
    hazard = createHazard(hazardData);
  });

  it('should create hazard with correct properties', () => {
    expect(hazard.id).toBe('hazard_1');
    expect(hazard.position).toEqual(hazardData.position);
    expect(hazard.damage).toBe(1);
  });

  it('should return correct bounds and type', () => {
    const bounds = hazard.getBounds();
    expect(bounds.width).toBe(GAME_CONFIG.tileSize);
    expect(bounds.height).toBe(GAME_CONFIG.tileSize);
    expect(hazard.getType()).toBe('hazard');
  });
});