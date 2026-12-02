import { Vec2, Rect, EntityType, Color } from '../types';
import { GAME_CONFIG } from '../utils/helpers';

export interface SwitchData {
  id: string;
  position: Vec2;
  color: Color;
  linkedGateIds: string[];
  isTimed: boolean;
  duration?: number;
}

export class Switch {
  public readonly id: string;
  public position: Vec2;
  public readonly color: Color;
  public readonly linkedGateIds: string[];
  public readonly isTimed: boolean;
  public readonly duration: number;
  public isActive: boolean = false;
  public activationTimer: number = 0;
  public readonly width: number;
  public readonly height: number;

  constructor(data: SwitchData) {
    this.id = data.id;
    this.position = { ...data.position };
    this.color = data.color;
    this.linkedGateIds = [...data.linkedGateIds];
    this.isTimed = data.isTimed;
    this.duration = data.duration || 3000;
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

  public activate(): void {
    this.isActive = true;
    if (this.isTimed) {
      this.activationTimer = this.duration;
    }
  }

  public deactivate(): void {
    this.isActive = false;
    this.activationTimer = 0;
  }

  public update(deltaTime: number): void {
    if (this.isTimed && this.isActive) {
      this.activationTimer -= deltaTime;
      if (this.activationTimer <= 0) {
        this.deactivate();
      }
    }
  }

  public getType(): EntityType {
    return 'switch';
  }
}

export function createSwitch(data: SwitchData): Switch {
  return new Switch(data);
}