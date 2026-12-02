import { Vec2, Rect, EntityType, Color } from '../types';
import { GAME_CONFIG } from '../utils/helpers';

export interface PressurePlateData {
  id: string;
  position: Vec2;
  color: Color;
  linkedGateIds: string[];
}

export class PressurePlate {
  public readonly id: string;
  public position: Vec2;
  public readonly color: Color;
  public readonly linkedGateIds: string[];
  public isPressed: boolean = false;
  public pressedBy: string[] = [];
  public readonly width: number;
  public readonly height: number;

  constructor(data: PressurePlateData) {
    this.id = data.id;
    this.position = { ...data.position };
    this.color = data.color;
    this.linkedGateIds = [...data.linkedGateIds];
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

  public press(entityId: string): void {
    if (!this.pressedBy.includes(entityId)) {
      this.pressedBy.push(entityId);
    }
    this.isPressed = true;
  }

  public release(entityId: string): void {
    this.pressedBy = this.pressedBy.filter((id) => id !== entityId);
    this.isPressed = this.pressedBy.length > 0;
  }

  public getType(): EntityType {
    return 'pressurePlate';
  }

  public isActive(): boolean {
    return this.isPressed;
  }
}

export function createPressurePlate(data: PressurePlateData): PressurePlate {
  return new PressurePlate(data);
}