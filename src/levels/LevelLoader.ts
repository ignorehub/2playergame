import { LevelData, Vec2 } from '../types';
import { LEVELS, getLevel } from './levels';
import { Player, createPlayer } from '../entities/Player';
import { Gate, createGate } from '../entities/Gate';
import { Switch, createSwitch } from '../entities/Switch';
import { PressurePlate, createPressurePlate } from '../entities/PressurePlate';
import { MovableBlock, createMovableBlock } from '../entities/MovableBlock';
import { Exit, createExit } from '../entities/Exit';
import { Hazard, createHazard } from '../entities/Hazard';

export interface LoadedLevel {
  levelData: LevelData;
  player1: Player;
  player2: Player;
  gates: Map<string, Gate>;
  switches: Map<string, Switch>;
  pressurePlates: Map<string, PressurePlate>;
  movableBlocks: Map<string, MovableBlock>;
  exits: Map<string, Exit>;
  hazards: Map<string, Hazard>;
  solidTiles: Set<string>;
}

function tileKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function loadLevel(levelId: number): LoadedLevel | null {
  const levelData = getLevel(levelId);
  if (!levelData) return null;

  const player1 = createPlayer(1, levelData.player1Start);
  const player2 = createPlayer(2, levelData.player2Start);

  const gates = new Map<string, Gate>();
  for (const gateData of levelData.gates) {
    gates.set(gateData.id, createGate(gateData));
  }

  const switches = new Map<string, Switch>();
  for (const switchData of levelData.switches) {
    switches.set(switchData.id, createSwitch(switchData));
  }

  const pressurePlates = new Map<string, PressurePlate>();
  for (const plateData of levelData.pressurePlates) {
    pressurePlates.set(plateData.id, createPressurePlate(plateData));
  }

  const movableBlocks = new Map<string, MovableBlock>();
  for (const blockData of levelData.movableBlocks) {
    movableBlocks.set(blockData.id, createMovableBlock(blockData));
  }

  const exits = new Map<string, Exit>();
  for (const exitData of levelData.exits) {
    exits.set(exitData.id, createExit(exitData));
  }

  const hazards = new Map<string, Hazard>();
  for (const hazardData of levelData.hazards) {
    hazards.set(hazardData.id, createHazard(hazardData));
  }

  const solidTiles = new Set<string>();
  for (let y = 0; y < levelData.height; y++) {
    for (let x = 0; x < levelData.width; x++) {
      if (levelData.grid[y][x] === 'wall') {
        solidTiles.add(tileKey(x, y));
      }
    }
  }

  // Add gate positions as solid when closed
  for (const gate of gates.values()) {
    if (!gate.isOpen) {
      const gridPos = worldToGrid(gate.position.x, gate.position.y, levelData.tileSize);
      solidTiles.add(tileKey(gridPos.x, gridPos.y));
      if (!gate.isVertical) {
        solidTiles.add(tileKey(gridPos.x + 1, gridPos.y));
      } else {
        solidTiles.add(tileKey(gridPos.x, gridPos.y + 1));
      }
    }
  }

  // Add movable block positions as solid
  for (const block of movableBlocks.values()) {
    const gridPos = worldToGrid(block.position.x, block.position.y, levelData.tileSize);
    solidTiles.add(tileKey(gridPos.x, gridPos.y));
  }

  return {
    levelData,
    player1,
    player2,
    gates,
    switches,
    pressurePlates,
    movableBlocks,
    exits,
    hazards,
    solidTiles,
  };
}

function worldToGrid(worldX: number, worldY: number, tileSize: number): Vec2 {
  return { x: Math.floor(worldX / tileSize), y: Math.floor(worldY / tileSize) };
}

export function resetLevel(loadedLevel: LoadedLevel): void {
  const { levelData, player1, player2, gates, switches, pressurePlates, movableBlocks, exits, solidTiles } = loadedLevel;
  
  player1.reset(levelData.player1Start);
  player2.reset(levelData.player2Start);

  // Reset gates
  for (const gateData of levelData.gates) {
    const gate = gates.get(gateData.id);
    if (gate) {
      gate.isOpen = gateData.isOpen;
      gate.position = { ...gateData.position };
    }
  }

  // Reset switches
  for (const switchData of levelData.switches) {
    const sw = switches.get(switchData.id);
    if (sw) {
      sw.isActive = false;
      sw.activationTimer = 0;
    }
  }

  // Reset pressure plates
  for (const plateData of levelData.pressurePlates) {
    const plate = pressurePlates.get(plateData.id);
    if (plate) {
      plate.isPressed = false;
      plate.pressedBy = [];
    }
  }

  // Reset movable blocks
  for (const blockData of levelData.movableBlocks) {
    const block = movableBlocks.get(blockData.id);
    if (block) {
      block.position = { ...blockData.position };
      block.velocity = { x: 0, y: 0 };
    }
  }

  // Reset exits
  for (const exit of exits.values()) {
    exit.reset();
  }

  // Rebuild solid tiles
  solidTiles.clear();
  for (let y = 0; y < levelData.height; y++) {
    for (let x = 0; x < levelData.width; x++) {
      if (levelData.grid[y][x] === 'wall') {
        solidTiles.add(tileKey(x, y));
      }
    }
  }

  for (const gate of gates.values()) {
    if (!gate.isOpen) {
      const gridPos = worldToGrid(gate.position.x, gate.position.y, levelData.tileSize);
      solidTiles.add(tileKey(gridPos.x, gridPos.y));
      if (!gate.isVertical) {
        solidTiles.add(tileKey(gridPos.x + 1, gridPos.y));
      } else {
        solidTiles.add(tileKey(gridPos.x, gridPos.y + 1));
      }
    }
  }

  for (const block of movableBlocks.values()) {
    const gridPos = worldToGrid(block.position.x, block.position.y, levelData.tileSize);
    solidTiles.add(tileKey(gridPos.x, gridPos.y));
  }
}

export function getAvailableLevels(): LevelData[] {
  return LEVELS;
}