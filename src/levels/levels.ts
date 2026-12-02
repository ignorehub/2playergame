import { LevelData, TileType } from '../types';
import { GAME_CONFIG } from '../utils/helpers';

const TILE_SIZE = GAME_CONFIG.tileSize;

function createEmptyGrid(width: number, height: number): TileType[][] {
  return Array(height).fill(null).map(() => Array(width).fill('empty'));
}

function addWalls(grid: TileType[][]): void {
  const height = grid.length;
  const width = grid[0].length;
  for (let x = 0; x < width; x++) {
    grid[0][x] = 'wall';
    grid[height - 1][x] = 'wall';
  }
  for (let y = 0; y < height; y++) {
    grid[y][0] = 'wall';
    grid[y][width - 1] = 'wall';
  }
}

export const LEVELS: LevelData[] = [
  {
    id: 1,
    name: 'Training Facility',
    width: 20,
    height: 15,
    tileSize: TILE_SIZE,
    grid: (() => {
      const grid = createEmptyGrid(20, 15);
      addWalls(grid);
      
      // Player 1 starts top-left area
      grid[2][2] = 'player1Start';
      grid[2][3] = 'floor';
      grid[3][2] = 'floor';
      grid[3][3] = 'floor';
      
      // Player 2 starts top-right area
      grid[2][17] = 'player2Start';
      grid[2][16] = 'floor';
      grid[3][17] = 'floor';
      grid[3][16] = 'floor';
      
      // Central corridor connecting both sides
      for (let x = 4; x <= 15; x++) {
        grid[7][x] = 'floor';
      }
      
      // Vertical paths to center
      for (let y = 3; y <= 7; y++) {
        grid[y][4] = 'floor';
        grid[y][15] = 'floor';
      }
      
      // Exit at bottom center
      grid[13][9] = 'exit';
      grid[13][10] = 'exit';
      
      // Pressure plate tutorial - Player 1 holds plate, Player 2 passes gate
      grid[5][4] = 'pressurePlate';
      grid[5][10] = 'gate';
      grid[5][11] = 'gate';
      
      return grid;
    })(),
    pressurePlates: [
      {
        id: 'plate_1_1',
        position: { x: 4 * TILE_SIZE, y: 5 * TILE_SIZE },
        color: 'blue',
        linkedGateIds: ['gate_1_1', 'gate_1_2'],
      },
    ],
    gates: [
      {
        id: 'gate_1_1',
        position: { x: 10 * TILE_SIZE, y: 5 * TILE_SIZE },
        color: 'blue',
        isOpen: false,
        isVertical: false,
      },
      {
        id: 'gate_1_2',
        position: { x: 11 * TILE_SIZE, y: 5 * TILE_SIZE },
        color: 'blue',
        isOpen: false,
        isVertical: false,
      },
    ],
    switches: [],
    movableBlocks: [],
    exits: [
      {
        id: 'exit_1',
        position: { x: 9 * TILE_SIZE, y: 13 * TILE_SIZE },
        requiredPlayers: 2,
      },
    ],
    hazards: [],
    player1Start: { x: 2 * TILE_SIZE + TILE_SIZE / 2, y: 2 * TILE_SIZE + TILE_SIZE / 2 },
    player2Start: { x: 17 * TILE_SIZE + TILE_SIZE / 2, y: 2 * TILE_SIZE + TILE_SIZE / 2 },
  },
  {
    id: 2,
    name: 'Security Corridor',
    width: 20,
    height: 15,
    tileSize: TILE_SIZE,
    grid: (() => {
      const grid = createEmptyGrid(20, 15);
      addWalls(grid);
      
      // Player 1 starts left
      grid[7][2] = 'player1Start';
      for (let y = 6; y <= 8; y++) {
        for (let x = 2; x <= 4; x++) {
          grid[y][x] = 'floor';
        }
      }
      
      // Player 2 starts right
      grid[7][17] = 'player2Start';
      for (let y = 6; y <= 8; y++) {
        for (let x = 15; x <= 17; x++) {
          grid[y][x] = 'floor';
        }
      }
      
      // Two paths with switches and gates
      // Upper path
      for (let x = 4; x <= 15; x++) {
        grid[4][x] = 'floor';
      }
      // Lower path
      for (let x = 4; x <= 15; x++) {
        grid[10][x] = 'floor';
      }
      
      // Vertical connections
      for (let y = 4; y <= 10; y++) {
        grid[y][4] = 'floor';
        grid[y][15] = 'floor';
      }
      
      // Middle connection
      for (let y = 4; y <= 10; y++) {
        grid[y][9] = 'floor';
        grid[y][10] = 'floor';
      }
      
      // Exit
      grid[13][9] = 'exit';
      grid[13][10] = 'exit';
      
      // Switches and gates
      // Upper path - Player 1 hits switch to open gate for Player 2 on lower path
      grid[4][7] = 'switch';
      grid[10][12] = 'gate';
      grid[10][13] = 'gate';
      
      // Lower path - Player 2 hits switch to open gate for Player 1 on upper path
      grid[10][7] = 'switch';
      grid[4][12] = 'gate';
      grid[4][13] = 'gate';
      
      // Timed switch in middle
      grid[7][9] = 'switch';
      grid[7][10] = 'gate';
      
      return grid;
    })(),
    pressurePlates: [],
    gates: [
      {
        id: 'gate_2_1',
        position: { x: 12 * TILE_SIZE, y: 10 * TILE_SIZE },
        color: 'red',
        isOpen: false,
        isVertical: false,
      },
      {
        id: 'gate_2_2',
        position: { x: 13 * TILE_SIZE, y: 10 * TILE_SIZE },
        color: 'red',
        isOpen: false,
        isVertical: false,
      },
      {
        id: 'gate_2_3',
        position: { x: 12 * TILE_SIZE, y: 4 * TILE_SIZE },
        color: 'green',
        isOpen: false,
        isVertical: false,
      },
      {
        id: 'gate_2_4',
        position: { x: 13 * TILE_SIZE, y: 4 * TILE_SIZE },
        color: 'green',
        isOpen: false,
        isVertical: false,
      },
      {
        id: 'gate_2_5',
        position: { x: 10 * TILE_SIZE, y: 7 * TILE_SIZE },
        color: 'yellow',
        isOpen: false,
        isVertical: false,
      },
    ],
    switches: [
      {
        id: 'switch_2_1',
        position: { x: 7 * TILE_SIZE, y: 4 * TILE_SIZE },
        color: 'red',
        linkedGateIds: ['gate_2_1', 'gate_2_2'],
        isTimed: false,
      },
      {
        id: 'switch_2_2',
        position: { x: 7 * TILE_SIZE, y: 10 * TILE_SIZE },
        color: 'green',
        linkedGateIds: ['gate_2_3', 'gate_2_4'],
        isTimed: false,
      },
      {
        id: 'switch_2_3',
        position: { x: 9 * TILE_SIZE, y: 7 * TILE_SIZE },
        color: 'yellow',
        linkedGateIds: ['gate_2_5'],
        isTimed: true,
        duration: 5000,
      },
    ],
    movableBlocks: [],
    exits: [
      {
        id: 'exit_2',
        position: { x: 9 * TILE_SIZE, y: 13 * TILE_SIZE },
        requiredPlayers: 2,
      },
    ],
    hazards: [
      {
        id: 'hazard_2_1',
        position: { x: 8 * TILE_SIZE, y: 7 * TILE_SIZE },
        damage: 1,
      },
    ],
    player1Start: { x: 2 * TILE_SIZE + TILE_SIZE / 2, y: 7 * TILE_SIZE + TILE_SIZE / 2 },
    player2Start: { x: 17 * TILE_SIZE + TILE_SIZE / 2, y: 7 * TILE_SIZE + TILE_SIZE / 2 },
  },
  {
    id: 3,
    name: 'Vault Core',
    width: 20,
    height: 15,
    tileSize: TILE_SIZE,
    grid: (() => {
      const grid = createEmptyGrid(20, 15);
      addWalls(grid);
      
      // Player 1 starts bottom-left
      grid[12][2] = 'player1Start';
      for (let y = 11; y <= 13; y++) {
        for (let x = 2; x <= 4; x++) {
          grid[y][x] = 'floor';
        }
      }
      
      // Player 2 starts bottom-right
      grid[12][17] = 'player2Start';
      for (let y = 11; y <= 13; y++) {
        for (let x = 15; x <= 17; x++) {
          grid[y][x] = 'floor';
        }
      }
      
      // Complex maze with multiple rooms
      // Room 1 (left)
      for (let y = 2; y <= 5; y++) {
        for (let x = 2; x <= 8; x++) {
          grid[y][x] = 'floor';
        }
      }
      
      // Room 2 (right)
      for (let y = 2; y <= 5; y++) {
        for (let x = 11; x <= 17; x++) {
          grid[y][x] = 'floor';
        }
      }
      
      // Room 3 (middle upper)
      for (let y = 2; y <= 5; y++) {
        for (let x = 8; x <= 11; x++) {
          grid[y][x] = 'floor';
        }
      }
      
      // Room 4 (middle lower)
      for (let y = 6; y <= 10; y++) {
        for (let x = 2; x <= 17; x++) {
          if ((x >= 8 && x <= 11) || (y >= 8 && x >= 4 && x <= 15)) {
            grid[y][x] = 'floor';
          }
        }
      }
      
      // Corridors
      for (let y = 5; y <= 10; y++) {
        grid[y][8] = 'floor';
        grid[y][11] = 'floor';
      }
      
      for (let x = 4; x <= 15; x++) {
        grid[10][x] = 'floor';
      }
      
      // Exit at top center
      grid[1][9] = 'exit';
      grid[1][10] = 'exit';
      
      // Pressure plates
      grid[3][4] = 'pressurePlate';
      grid[3][15] = 'pressurePlate';
      grid[8][4] = 'pressurePlate';
      grid[8][15] = 'pressurePlate';
      
      // Gates
      grid[5][8] = 'gate';
      grid[5][9] = 'gate';
      grid[5][10] = 'gate';
      grid[5][11] = 'gate';
      grid[6][8] = 'gate';
      grid[6][11] = 'gate';
      grid[8][8] = 'gate';
      grid[8][11] = 'gate';
      
      // Switches
      grid[4][5] = 'switch';
      grid[4][14] = 'switch';
      grid[9][5] = 'switch';
      grid[9][14] = 'switch';
      
      // Movable blocks
      grid[7][5] = 'movableBlock';
      grid[7][14] = 'movableBlock';
      grid[9][9] = 'movableBlock';
      grid[9][10] = 'movableBlock';
      
      // Hazards
      grid[7][9] = 'hazard';
      grid[7][10] = 'hazard';
      
      return grid;
    })(),
    pressurePlates: [
      {
        id: 'plate_3_1',
        position: { x: 4 * TILE_SIZE, y: 3 * TILE_SIZE },
        color: 'red',
        linkedGateIds: ['gate_3_1', 'gate_3_2', 'gate_3_3', 'gate_3_4'],
      },
      {
        id: 'plate_3_2',
        position: { x: 15 * TILE_SIZE, y: 3 * TILE_SIZE },
        color: 'blue',
        linkedGateIds: ['gate_3_5', 'gate_3_6'],
      },
      {
        id: 'plate_3_3',
        position: { x: 4 * TILE_SIZE, y: 8 * TILE_SIZE },
        color: 'green',
        linkedGateIds: ['gate_3_7'],
      },
      {
        id: 'plate_3_4',
        position: { x: 15 * TILE_SIZE, y: 8 * TILE_SIZE },
        color: 'yellow',
        linkedGateIds: ['gate_3_8'],
      },
    ],
    gates: [
      {
        id: 'gate_3_1',
        position: { x: 8 * TILE_SIZE, y: 5 * TILE_SIZE },
        color: 'red',
        isOpen: false,
        isVertical: false,
      },
      {
        id: 'gate_3_2',
        position: { x: 9 * TILE_SIZE, y: 5 * TILE_SIZE },
        color: 'red',
        isOpen: false,
        isVertical: false,
      },
      {
        id: 'gate_3_3',
        position: { x: 10 * TILE_SIZE, y: 5 * TILE_SIZE },
        color: 'red',
        isOpen: false,
        isVertical: false,
      },
      {
        id: 'gate_3_4',
        position: { x: 11 * TILE_SIZE, y: 5 * TILE_SIZE },
        color: 'red',
        isOpen: false,
        isVertical: false,
      },
      {
        id: 'gate_3_5',
        position: { x: 8 * TILE_SIZE, y: 6 * TILE_SIZE },
        color: 'blue',
        isOpen: false,
        isVertical: true,
      },
      {
        id: 'gate_3_6',
        position: { x: 11 * TILE_SIZE, y: 6 * TILE_SIZE },
        color: 'blue',
        isOpen: false,
        isVertical: true,
      },
      {
        id: 'gate_3_7',
        position: { x: 8 * TILE_SIZE, y: 8 * TILE_SIZE },
        color: 'green',
        isOpen: false,
        isVertical: false,
      },
      {
        id: 'gate_3_8',
        position: { x: 11 * TILE_SIZE, y: 8 * TILE_SIZE },
        color: 'yellow',
        isOpen: false,
        isVertical: false,
      },
    ],
    switches: [
      {
        id: 'switch_3_1',
        position: { x: 5 * TILE_SIZE, y: 4 * TILE_SIZE },
        color: 'purple',
        linkedGateIds: ['gate_3_5'],
        isTimed: true,
        duration: 4000,
      },
      {
        id: 'switch_3_2',
        position: { x: 14 * TILE_SIZE, y: 4 * TILE_SIZE },
        color: 'orange',
        linkedGateIds: ['gate_3_6'],
        isTimed: true,
        duration: 4000,
      },
      {
        id: 'switch_3_3',
        position: { x: 5 * TILE_SIZE, y: 9 * TILE_SIZE },
        color: 'purple',
        linkedGateIds: ['gate_3_7'],
        isTimed: true,
        duration: 4000,
      },
      {
        id: 'switch_3_4',
        position: { x: 14 * TILE_SIZE, y: 9 * TILE_SIZE },
        color: 'orange',
        linkedGateIds: ['gate_3_8'],
        isTimed: true,
        duration: 4000,
      },
    ],
    movableBlocks: [
      {
        id: 'block_3_1',
        position: { x: 5 * TILE_SIZE, y: 7 * TILE_SIZE },
        color: 'gray',
      },
      {
        id: 'block_3_2',
        position: { x: 14 * TILE_SIZE, y: 7 * TILE_SIZE },
        color: 'gray',
      },
      {
        id: 'block_3_3',
        position: { x: 9 * TILE_SIZE, y: 9 * TILE_SIZE },
        color: 'gray',
      },
      {
        id: 'block_3_4',
        position: { x: 10 * TILE_SIZE, y: 9 * TILE_SIZE },
        color: 'gray',
      },
    ],
    exits: [
      {
        id: 'exit_3',
        position: { x: 9 * TILE_SIZE, y: 1 * TILE_SIZE },
        requiredPlayers: 2,
      },
    ],
    hazards: [
      {
        id: 'hazard_3_1',
        position: { x: 9 * TILE_SIZE, y: 7 * TILE_SIZE },
        damage: 1,
      },
      {
        id: 'hazard_3_2',
        position: { x: 10 * TILE_SIZE, y: 7 * TILE_SIZE },
        damage: 1,
      },
    ],
    player1Start: { x: 2 * TILE_SIZE + TILE_SIZE / 2, y: 12 * TILE_SIZE + TILE_SIZE / 2 },
    player2Start: { x: 17 * TILE_SIZE + TILE_SIZE / 2, y: 12 * TILE_SIZE + TILE_SIZE / 2 },
  },
];

export function getLevel(id: number): LevelData | undefined {
  return LEVELS.find((level) => level.id === id);
}

export function getMaxLevel(): number {
  return LEVELS.length;
}