export type Vec2 = { x: number; y: number };

export type Rect = { x: number; y: number; width: number; height: number };

export type PlayerId = 1 | 2;

export type PlayerInput = {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
};

export type GameStateType = 'menu' | 'playing' | 'levelComplete' | 'gameComplete' | 'paused';

export type TileType = 
  | 'empty'
  | 'wall'
  | 'floor'
  | 'player1Start'
  | 'player2Start'
  | 'exit'
  | 'pressurePlate'
  | 'gate'
  | 'switch'
  | 'movableBlock'
  | 'hazard';

export type EntityType = 'player' | 'gate' | 'switch' | 'pressurePlate' | 'movableBlock' | 'exit' | 'hazard';

export type Color = 
  | 'red'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'purple'
  | 'orange'
  | 'gray';

export interface LevelData {
  id: number;
  name: string;
  width: number;
  height: number;
  tileSize: number;
  grid: TileType[][];
  pressurePlates: PressurePlateData[];
  gates: GateData[];
  switches: SwitchData[];
  movableBlocks: MovableBlockData[];
  exits: ExitData[];
  hazards: HazardData[];
  player1Start: Vec2;
  player2Start: Vec2;
}

export interface PressurePlateData {
  id: string;
  position: Vec2;
  color: Color;
  linkedGateIds: string[];
}

export interface GateData {
  id: string;
  position: Vec2;
  color: Color;
  isOpen: boolean;
  isVertical: boolean;
}

export interface SwitchData {
  id: string;
  position: Vec2;
  color: Color;
  linkedGateIds: string[];
  isTimed: boolean;
  duration?: number;
}

export interface MovableBlockData {
  id: string;
  position: Vec2;
  color: Color;
}

export interface ExitData {
  id: string;
  position: Vec2;
  requiredPlayers: number;
}

export interface HazardData {
  id: string;
  position: Vec2;
  damage: number;
}

export interface GameConfig {
  canvasWidth: number;
  canvasHeight: number;
  tileSize: number;
  playerSpeed: number;
  playerSize: number;
  maxLevels: number;
}

export interface InputState {
  player1: PlayerInput;
  player2: PlayerInput;
}

export interface CollisionResult {
  collided: boolean;
  entityId?: string;
  entityType?: EntityType;
  position?: Vec2;
}