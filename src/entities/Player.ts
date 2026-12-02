import { Vec2, Rect, PlayerId, PlayerInput, EntityType } from '../types';
import { GAME_CONFIG } from '../utils/helpers';

export class Player {
  public readonly id: PlayerId;
  public position: Vec2;
  public velocity: Vec2 = { x: 0, y: 0 };
  public readonly size: number;
  public readonly speed: number;
  public readonly color: string;
  public isAtExit: boolean = false;
  public isDead: boolean = false;

  constructor(id: PlayerId, startPosition: Vec2) {
    this.id = id;
    this.position = { ...startPosition };
    this.size = GAME_CONFIG.playerSize;
    this.speed = GAME_CONFIG.playerSpeed;
    this.color = id === 1 ? '#27ae60' : '#2980b9';
  }

  public getBounds(): Rect {
    const halfSize = this.size / 2;
    return {
      x: this.position.x - halfSize,
      y: this.position.y - halfSize,
      width: this.size,
      height: this.size,
    };
  }

  public update(input: PlayerInput, deltaTime: number): void {
    this.velocity.x = 0;
    this.velocity.y = 0;

    if (input.left) this.velocity.x = -this.speed;
    if (input.right) this.velocity.x = this.speed;
    if (input.up) this.velocity.y = -this.speed;
    if (input.down) this.velocity.y = this.speed;

    if (this.velocity.x !== 0 && this.velocity.y !== 0) {
      const factor = 1 / Math.sqrt(2);
      this.velocity.x *= factor;
      this.velocity.y *= factor;
    }

    this.position.x += this.velocity.x * deltaTime;
    this.position.y += this.velocity.y * deltaTime;
  }

  public setPosition(position: Vec2): void {
    this.position = { ...position };
  }

  public reset(startPosition: Vec2): void {
    this.position = { ...startPosition };
    this.velocity = { x: 0, y: 0 };
    this.isAtExit = false;
    this.isDead = false;
  }

  public getType(): EntityType {
    return 'player';
  }

  public getId(): string {
    return `player${this.id}`;
  }
}

export function createPlayer(id: PlayerId, startPosition: Vec2): Player {
  return new Player(id, startPosition);
}