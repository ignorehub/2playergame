// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { InputManager, createInputManager } from '../../src/input/InputManager';
import { PlayerInput, InputState } from '../../src/types';

describe('InputManager', () => {
  let inputManager: InputManager;

  beforeEach(() => {
    inputManager = createInputManager();
    inputManager.init();
  });

  afterEach(() => {
    inputManager.destroy();
  });

  it('should initialize with all keys released', () => {
    const state = inputManager.getState();
    expect(state.player1.up).toBe(false);
    expect(state.player1.down).toBe(false);
    expect(state.player1.left).toBe(false);
    expect(state.player1.right).toBe(false);
    expect(state.player2.up).toBe(false);
    expect(state.player2.down).toBe(false);
    expect(state.player2.left).toBe(false);
    expect(state.player2.right).toBe(false);
  });

  it('should track player 1 WASD keys', () => {
    // Simulate keydown events
    const keyDownW = new KeyboardEvent('keydown', { code: 'KeyW' });
    const keyDownA = new KeyboardEvent('keydown', { code: 'KeyA' });
    const keyDownS = new KeyboardEvent('keydown', { code: 'KeyS' });
    const keyDownD = new KeyboardEvent('keydown', { code: 'KeyD' });

    window.dispatchEvent(keyDownW);
    window.dispatchEvent(keyDownA);
    window.dispatchEvent(keyDownS);
    window.dispatchEvent(keyDownD);

    const state = inputManager.getState();
    expect(state.player1.up).toBe(true);
    expect(state.player1.left).toBe(true);
    expect(state.player1.down).toBe(true);
    expect(state.player1.right).toBe(true);
    expect(state.player2.up).toBe(false);
  });

  it('should track player 2 Arrow keys', () => {
    const keyDownUp = new KeyboardEvent('keydown', { code: 'ArrowUp' });
    const keyDownLeft = new KeyboardEvent('keydown', { code: 'ArrowLeft' });
    const keyDownDown = new KeyboardEvent('keydown', { code: 'ArrowDown' });
    const keyDownRight = new KeyboardEvent('keydown', { code: 'ArrowRight' });

    window.dispatchEvent(keyDownUp);
    window.dispatchEvent(keyDownLeft);
    window.dispatchEvent(keyDownDown);
    window.dispatchEvent(keyDownRight);

    const state = inputManager.getState();
    expect(state.player2.up).toBe(true);
    expect(state.player2.left).toBe(true);
    expect(state.player2.down).toBe(true);
    expect(state.player2.right).toBe(true);
    expect(state.player1.up).toBe(false);
  });

  it('should release keys on keyup', () => {
    const keyDownW = new KeyboardEvent('keydown', { code: 'KeyW' });
    const keyUpW = new KeyboardEvent('keyup', { code: 'KeyW' });

    window.dispatchEvent(keyDownW);
    expect(inputManager.getState().player1.up).toBe(true);

    window.dispatchEvent(keyUpW);
    expect(inputManager.getState().player1.up).toBe(false);
  });

  it('should handle simultaneous multi-key presses', () => {
    const keyDownW = new KeyboardEvent('keydown', { code: 'KeyW' });
    const keyDownD = new KeyboardEvent('keydown', { code: 'KeyD' });
    const keyDownUp = new KeyboardEvent('keydown', { code: 'ArrowUp' });
    const keyDownRight = new KeyboardEvent('keydown', { code: 'ArrowRight' });

    window.dispatchEvent(keyDownW);
    window.dispatchEvent(keyDownD);
    window.dispatchEvent(keyDownUp);
    window.dispatchEvent(keyDownRight);

    const state = inputManager.getState();
    expect(state.player1.up).toBe(true);
    expect(state.player1.right).toBe(true);
    expect(state.player2.up).toBe(true);
    expect(state.player2.right).toBe(true);
  });

  it('should prevent default on arrow keys and space', () => {
    const preventDefault = vi.fn();
    
    const keyDownArrow = new KeyboardEvent('keydown', { code: 'ArrowUp' });
    Object.defineProperty(keyDownArrow, 'preventDefault', { value: preventDefault });
    
    const keyDownSpace = new KeyboardEvent('keydown', { code: 'Space' });
    Object.defineProperty(keyDownSpace, 'preventDefault', { value: preventDefault });

    window.dispatchEvent(keyDownArrow);
    window.dispatchEvent(keyDownSpace);

    expect(preventDefault).toHaveBeenCalledTimes(2);
  });

  it('should get individual player input', () => {
    const keyDownW = new KeyboardEvent('keydown', { code: 'KeyW' });
    const keyDownUp = new KeyboardEvent('keydown', { code: 'ArrowUp' });

    window.dispatchEvent(keyDownW);
    window.dispatchEvent(keyDownUp);

    const p1Input = inputManager.getPlayerInput(1);
    const p2Input = inputManager.getPlayerInput(2);

    expect(p1Input.up).toBe(true);
    expect(p1Input.down).toBe(false);
    expect(p2Input.up).toBe(true);
    expect(p2Input.down).toBe(false);
  });

  it('should reset all inputs', () => {
    const keyDownW = new KeyboardEvent('keydown', { code: 'KeyW' });
    const keyDownUp = new KeyboardEvent('keydown', { code: 'ArrowUp' });

    window.dispatchEvent(keyDownW);
    window.dispatchEvent(keyDownUp);

    inputManager.reset();

    const state = inputManager.getState();
    expect(state.player1.up).toBe(false);
    expect(state.player2.up).toBe(false);
  });

  it('should clear inputs on window blur', () => {
    const keyDownW = new KeyboardEvent('keydown', { code: 'KeyW' });
    const keyDownUp = new KeyboardEvent('keydown', { code: 'ArrowUp' });

    window.dispatchEvent(keyDownW);
    window.dispatchEvent(keyDownUp);

    // Simulate blur
    window.dispatchEvent(new Event('blur'));

    const state = inputManager.getState();
    expect(state.player1.up).toBe(false);
    expect(state.player2.up).toBe(false);
  });

  it('should handle alternative keys (Space for P1 jump, Shift for P2 jump)', () => {
    const keyDownSpace = new KeyboardEvent('keydown', { code: 'Space' });
    const keyDownShift = new KeyboardEvent('keydown', { code: 'ShiftLeft' });

    window.dispatchEvent(keyDownSpace);
    window.dispatchEvent(keyDownShift);

    const state = inputManager.getState();
    expect(state.player1.up).toBe(true); // Space maps to P1 up
    expect(state.player2.up).toBe(true); // Shift maps to P2 up
  });

  it('should not affect other keys', () => {
    const keyDownEnter = new KeyboardEvent('keydown', { code: 'Enter' });
    const keyDownEscape = new KeyboardEvent('keydown', { code: 'Escape' });

    window.dispatchEvent(keyDownEnter);
    window.dispatchEvent(keyDownEscape);

    const state = inputManager.getState();
    // These keys should not be tracked
    expect(state.player1.up).toBe(false);
    expect(state.player1.down).toBe(false);
    expect(state.player2.up).toBe(false);
    expect(state.player2.down).toBe(false);
  });
});

describe('Input State Types', () => {
  it('should have correct PlayerInput structure', () => {
    const input: PlayerInput = {
      up: true,
      down: false,
      left: true,
      right: false,
    };

    expect(input.up).toBe(true);
    expect(input.down).toBe(false);
    expect(input.left).toBe(true);
    expect(input.right).toBe(false);
  });

  it('should have correct InputState structure', () => {
    const state: InputState = {
      player1: { up: false, down: false, left: false, right: false },
      player2: { up: true, down: false, left: false, right: true },
    };

    expect(state.player1.up).toBe(false);
    expect(state.player2.up).toBe(true);
    expect(state.player2.right).toBe(true);
  });
});