import { Vec2, Rect, EntityType } from '../types';
import { GAME_CONFIG } from '../utils/helpers';

export interface HazardData {
  id: string;
  position: Vec2;
  damage: number;
}

export class Hazard {
  public readonly id: string;
  public position: Vec2;
  public readonly damage: number;
  public readonly width: number;
  public readonly height: number;

  constructor(data: HazardData) {
    this.id = data.id;
    this.position = { ...data.position };
    this.damage = data.damage;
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

  public getType(): EntityType {
    return 'hazard';
  }
}

export function createHazard(data: HazardData): Hazard {
  return new Hazard(data);
}