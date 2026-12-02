import { PlayerInput, InputState } from '../types';

const DEFAULT_INPUT: PlayerInput = {
  up: false,
  down: false,
  left: false,
  right: false,
};

export class InputManager {
  private state: InputState = {
    player1: { ...DEFAULT_INPUT },
    player2: { ...DEFAULT_INPUT },
  };

  private keyMap: Record<string, { player: 1 | 2; action: keyof PlayerInput }> = {
    KeyW: { player: 1, action: 'up' },
    KeyA: { player: 1, action: 'left' },
    KeyS: { player: 1, action: 'down' },
    KeyD: { player: 1, action: 'right' },
    ArrowUp: { player: 2, action: 'up' },
    ArrowLeft: { player: 2, action: 'left' },
    ArrowDown: { player: 2, action: 'down' },
    ArrowRight: { player: 2, action: 'right' },
    Space: { player: 1, action: 'up' },
    ShiftLeft: { player: 2, action: 'up' },
  };

  private preventedKeys = new Set([
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'Space',
    'ShiftLeft',
    'ShiftRight',
  ]);

  private boundHandleKeyDown: (event: KeyboardEvent) => void;
  private boundHandleKeyUp: (event: KeyboardEvent) => void;
  private boundHandleBlur: () => void;
  private isInitialized: boolean = false;

  constructor() {
    this.boundHandleKeyDown = this.handleKeyDown.bind(this);
    this.boundHandleKeyUp = this.handleKeyUp.bind(this);
    this.boundHandleBlur = this.handleBlur.bind(this);
  }

  public init(): void {
    if (this.isInitialized || typeof window === 'undefined') return;
    window.addEventListener('keydown', this.boundHandleKeyDown);
    window.addEventListener('keyup', this.boundHandleKeyUp);
    window.addEventListener('blur', this.boundHandleBlur);
    this.isInitialized = true;
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const mapping = this.keyMap[event.code];
    if (mapping) {
      event.preventDefault();
      this.state[`player${mapping.player}` as keyof InputState][mapping.action] = true;
    }

    if (this.preventedKeys.has(event.code)) {
      event.preventDefault();
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    const mapping = this.keyMap[event.code];
    if (mapping) {
      this.state[`player${mapping.player}` as keyof InputState][mapping.action] = false;
    }
  }

  private handleBlur(): void {
    this.state.player1 = { ...DEFAULT_INPUT };
    this.state.player2 = { ...DEFAULT_INPUT };
  }

  public getState(): Readonly<InputState> {
    return this.state;
  }

  public getPlayerInput(player: 1 | 2): Readonly<PlayerInput> {
    return this.state[`player${player}` as keyof InputState];
  }

  public reset(): void {
    this.state.player1 = { ...DEFAULT_INPUT };
    this.state.player2 = { ...DEFAULT_INPUT };
  }

  public destroy(): void {
    if (typeof window === 'undefined') return;
    window.removeEventListener('keydown', this.boundHandleKeyDown);
    window.removeEventListener('keyup', this.boundHandleKeyUp);
    window.removeEventListener('blur', this.boundHandleBlur);
    this.isInitialized = false;
  }
}

export function createInputManager(): InputManager {
  return new InputManager();
}