import { describe, it, expect } from 'vitest';
import { 
  clamp, 
  rectsIntersect, 
  pointInRect, 
  gridToWorld, 
  worldToGrid, 
  getTileAtGrid, 
  isSolidTile, 
  generateId,
  deepClone,
  getColor
} from '../../src/utils/helpers';
import { Vec2, Rect, LevelData } from '../../src/types';

describe('Utility Functions', () => {
  describe('clamp', () => {
    it('should return value within range', () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-5, 0, 10)).toBe(0);
      expect(clamp(15, 0, 10)).toBe(10);
    });

    it('should handle equal min and max', () => {
      expect(clamp(5, 5, 5)).toBe(5);
    });
  });

  describe('rectsIntersect', () => {
    it('should return true for overlapping rectangles', () => {
      const a: Rect = { x: 0, y: 0, width: 10, height: 10 };
      const b: Rect = { x: 5, y: 5, width: 10, height: 10 };
      expect(rectsIntersect(a, b)).toBe(true);
    });

    it('should return false for non-overlapping rectangles', () => {
      const a: Rect = { x: 0, y: 0, width: 10, height: 10 };
      const b: Rect = { x: 20, y: 20, width: 10, height: 10 };
      expect(rectsIntersect(a, b)).toBe(false);
    });

    it('should return true for edge touching', () => {
      const a: Rect = { x: 0, y: 0, width: 10, height: 10 };
      const b: Rect = { x: 10, y: 0, width: 10, height: 10 };
      expect(rectsIntersect(a, b)).toBe(false); // Edge touching is not intersection
    });

    it('should return true for containment', () => {
      const a: Rect = { x: 0, y: 0, width: 20, height: 20 };
      const b: Rect = { x: 5, y: 5, width: 10, height: 10 };
      expect(rectsIntersect(a, b)).toBe(true);
    });
  });

  describe('pointInRect', () => {
    it('should return true for point inside rect', () => {
      const point: Vec2 = { x: 5, y: 5 };
      const rect: Rect = { x: 0, y: 0, width: 10, height: 10 };
      expect(pointInRect(point, rect)).toBe(true);
    });

    it('should return false for point outside rect', () => {
      const point: Vec2 = { x: 15, y: 15 };
      const rect: Rect = { x: 0, y: 0, width: 10, height: 10 };
      expect(pointInRect(point, rect)).toBe(false);
    });

    it('should return true for point on left/top edge', () => {
      const point: Vec2 = { x: 0, y: 0 };
      const rect: Rect = { x: 0, y: 0, width: 10, height: 10 };
      expect(pointInRect(point, rect)).toBe(true);
    });

    it('should return false for point on right/bottom edge', () => {
      const point: Vec2 = { x: 10, y: 10 };
      const rect: Rect = { x: 0, y: 0, width: 10, height: 10 };
      expect(pointInRect(point, rect)).toBe(false);
    });
  });

  describe('gridToWorld / worldToGrid', () => {
    const tileSize = 40;

    it('should convert grid to world coordinates', () => {
      expect(gridToWorld(0, 0, tileSize)).toEqual({ x: 0, y: 0 });
      expect(gridToWorld(1, 1, tileSize)).toEqual({ x: 40, y: 40 });
      expect(gridToWorld(5, 3, tileSize)).toEqual({ x: 200, y: 120 });
    });

    it('should convert world to grid coordinates', () => {
      expect(worldToGrid(0, 0, tileSize)).toEqual({ x: 0, y: 0 });
      expect(worldToGrid(39, 39, tileSize)).toEqual({ x: 0, y: 0 });
      expect(worldToGrid(40, 40, tileSize)).toEqual({ x: 1, y: 1 });
      expect(worldToGrid(200, 120, tileSize)).toEqual({ x: 5, y: 3 });
    });

    it('should be inverse operations', () => {
      const grid: Vec2 = { x: 7, y: 4 };
      const world = gridToWorld(grid.x, grid.y, tileSize);
      const backToGrid = worldToGrid(world.x, world.y, tileSize);
      expect(backToGrid).toEqual(grid);
    });
  });

  describe('getTileAtGrid', () => {
    const levelData: LevelData = {
      id: 1,
      name: 'Test',
      width: 10,
      height: 10,
      tileSize: 40,
      grid: Array(10).fill(null).map(() => Array(10).fill('empty')),
      pressurePlates: [],
      gates: [],
      switches: [],
      movableBlocks: [],
      exits: [],
      hazards: [],
      player1Start: { x: 0, y: 0 },
      player2Start: { x: 0, y: 0 },
    };

    // Set some walls
    levelData.grid[0][0] = 'wall';
    levelData.grid[5][5] = 'wall';

    it('should return tile at valid coordinates', () => {
      expect(getTileAtGrid(levelData, 0, 0)).toBe('wall');
      expect(getTileAtGrid(levelData, 5, 5)).toBe('wall');
      expect(getTileAtGrid(levelData, 1, 1)).toBe('empty');
    });

    it('should return wall for out of bounds', () => {
      expect(getTileAtGrid(levelData, -1, 0)).toBe('wall');
      expect(getTileAtGrid(levelData, 10, 0)).toBe('wall');
      expect(getTileAtGrid(levelData, 0, -1)).toBe('wall');
      expect(getTileAtGrid(levelData, 0, 10)).toBe('wall');
    });
  });

  describe('isSolidTile', () => {
    it('should return true for wall', () => {
      expect(isSolidTile('wall')).toBe(true);
    });

    it('should return false for non-solid tiles', () => {
      expect(isSolidTile('empty')).toBe(false);
      expect(isSolidTile('floor')).toBe(false);
      expect(isSolidTile('player1Start')).toBe(false);
      expect(isSolidTile('pressurePlate')).toBe(false);
      expect(isSolidTile('gate')).toBe(false);
    });
  });

  describe('generateId', () => {
    it('should generate unique IDs', () => {
      const ids = new Set<string>();
      for (let i = 0; i < 100; i++) {
        ids.add(generateId());
      }
      expect(ids.size).toBe(100);
    });

    it('should generate strings of reasonable length', () => {
      const id = generateId();
      expect(id.length).toBeGreaterThan(10);
      expect(id.length).toBeLessThan(30);
    });
  });

  describe('deepClone', () => {
    it('should create deep copy of objects', () => {
      const original = { a: 1, b: { c: 2, d: [3, 4] } };
      const cloned = deepClone(original);
      
      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned.b).not.toBe(original.b);
      expect(cloned.b.d).not.toBe(original.b.d);
    });

    it('should handle arrays', () => {
      const original = [1, [2, 3], { a: 4 }];
      const cloned = deepClone(original);
      
      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
    });

    it('should handle primitives', () => {
      expect(deepClone(42)).toBe(42);
      expect(deepClone('hello')).toBe('hello');
      expect(deepClone(true)).toBe(true);
      expect(deepClone(null)).toBe(null);
    });
  });

  describe('getColor', () => {
    it('should return correct colors for known names', () => {
      expect(getColor('red')).toBe('#e74c3c');
      expect(getColor('blue')).toBe('#3498db');
      expect(getColor('green')).toBe('#2ecc71');
      expect(getColor('yellow')).toBe('#f1c40f');
      expect(getColor('purple')).toBe('#9b59b6');
      expect(getColor('orange')).toBe('#e67e22');
      expect(getColor('white')).toBe('#ecf0f1');
      expect(getColor('black')).toBe('#2c3e50');
    });

    it('should return white for unknown colors', () => {
      expect(getColor('unknown')).toBe('#ecf0f1');
      expect(getColor('')).toBe('#ecf0f1');
    });
  });
});