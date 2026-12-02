import { Vec2, Rect, EntityType, Color } from '../types';
import { GAME_CONFIG } from '../utils/helpers';

export interface GateData {
  id: string;
  position: Vec2;
  color: Color;
  isOpen: boolean;
  isVertical: boolean;
}

export class Gate {
  public readonly id: string;
  public position: Vec2;
  public readonly color: Color;
  public isOpen: boolean;
  public readonly isVertical: boolean;
  public readonly width: number;
  public readonly height: number;

  constructor(data: GateData) {
    this.id = data.id;
    this.position = { ...data.position };
    this.color = data.color;
    this.isOpen = data.isOpen;
    this.isVertical = data.isVertical;
    this.width = data.isVertical ? GAME_CONFIG.tileSize : GAME_CONFIG.tileSize * 2;
    this.height = data.isVertical ? GAME_CONFIG.tileSize * 2 : GAME_CONFIG.tileSize;
  }

  public getBounds(): Rect {
    return {
      x: this.position.x,
      y: this.position.y,
      width: this.width,
      height: this.height,
    };
  }

  public open(): void {
    this.isOpen = true;
  }

  public close(): void {
    this.isOpen = false;
  }

  public toggle(): void {
    this.isOpen = !this.isOpen;
  }

  public getType(): EntityType {
    return 'gate';
  }

  public isSolid(): boolean {
    return !this.isOpen;
  }
}

export function createGate(data: GateData): Gate {
  return new Gate(data);
}