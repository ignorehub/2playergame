import { Vec2, Rect, EntityType, Color } from '../types';
import { GAME_CONFIG } from '../utils/helpers';

export interface MovableBlockData {
  id: string;
  position: Vec2;
  color: Color;
}

export class MovableBlock {
  public readonly id: string;
  public position: Vec2;
  public readonly color: Color;
  public readonly width: number;
  public readonly height: number;
  public velocity: Vec2 = { x: 0, y: 0 };

  constructor(data: MovableBlockData) {
    this.id = data.id;
    this.position = { ...data.position };
    this.color = data.color;
    this.width = GAME_CONFIG.tileSize;
    this.height = GAME_CONFIG.tileSize;
  }

  public getBounds(): Rect {
    return {
      x: this.position.x,
      y: this.position.y,
      width: this.width,
      height: this.height,
    };
  }

  public setPosition(position: Vec2): void {
    this.position = { ...position };
  }

  public move(delta: Vec2): void {
    this.position.x += delta.x;
    this.position.y += delta.y;
  }

  public getType(): EntityType {
    return 'movableBlock';
  }

  public isSolid(): boolean {
    return true;
  }
}

export function createMovableBlock(data: MovableBlockData): MovableBlock {
  return new MovableBlock(data);
}