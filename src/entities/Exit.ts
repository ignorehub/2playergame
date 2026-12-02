import { Vec2, Rect, EntityType } from '../types';
import { GAME_CONFIG } from '../utils/helpers';

export interface ExitData {
  id: string;
  position: Vec2;
  requiredPlayers: number;
}

export class Exit {
  public readonly id: string;
  public position: Vec2;
  public readonly requiredPlayers: number;
  public playersAtExit: Set<number> = new Set();
  public readonly width: number;
  public readonly height: number;

  constructor(data: ExitData) {
    this.id = data.id;
    this.position = { ...data.position };
    this.requiredPlayers = data.requiredPlayers;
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

  public playerEnter(playerId: number): void {
    this.playersAtExit.add(playerId);
  }

  public playerExit(playerId: number): void {
    this.playersAtExit.delete(playerId);
  }

  public isComplete(): boolean {
    return this.playersAtExit.size >= this.requiredPlayers;
  }

  public reset(): void {
    this.playersAtExit.clear();
  }

  public getType(): EntityType {
    return 'exit';
  }
}

export function createExit(data: ExitData): Exit {
  return new Exit(data);
}