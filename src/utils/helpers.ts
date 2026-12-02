import { Vec2, Rect, TileType, LevelData, GameConfig } from '../types';

export const GAME_CONFIG: GameConfig = {
  canvasWidth: 800,
  canvasHeight: 600,
  tileSize: 40,
  playerSpeed: 3,
  playerSize: 32,
  maxLevels: 3,
};

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function pointInRect(point: Vec2, rect: Rect): boolean {
  return (
    point.x >= rect.x &&
    point.x < rect.x + rect.width &&
    point.y >= rect.y &&
    point.y < rect.y + rect.height
  );
}

export function gridToWorld(gridX: number, gridY: number, tileSize: number): Vec2 {
  return { x: gridX * tileSize, y: gridY * tileSize };
}

export function worldToGrid(worldX: number, worldY: number, tileSize: number): Vec2 {
  return { x: Math.floor(worldX / tileSize), y: Math.floor(worldY / tileSize) };
}

export function getTileAtGrid(level: LevelData, gridX: number, gridY: number): TileType {
  if (gridX < 0 || gridX >= level.width || gridY < 0 || gridY >= level.height) {
    return 'wall';
  }
  return level.grid[gridY][gridX];
}

export function isSolidTile(tile: TileType): boolean {
  return tile === 'wall';
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export const COLORS: Record<string, string> = {
  red: '#e74c3c',
  blue: '#3498db',
  green: '#2ecc71',
  yellow: '#f1c40f',
  purple: '#9b59b6',
  orange: '#e67e22',
  white: '#ecf0f1',
  black: '#2c3e50',
  gray: '#95a5a6',
  darkGray: '#7f8c8d',
  lightGray: '#bdc3c7',
  player1: '#27ae60',
  player2: '#2980b9',
  exit: '#f39c12',
  hazard: '#c0392b',
};

export function getColor(name: string): string {
  return COLORS[name] || COLORS.white;
}