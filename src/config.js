// Game configuration
export const CONFIG = {
  GRID_ROWS: 30,
  GRID_COLS: 40,
  CELL_SIZE: 32,
  INITIAL_SPEED: 5,
  MAX_SPEED: 20,
  SPEED_INCREMENT: 0.5,
  BASE_POINTS: 10,
  MAX_LENGTH: 200,
  TRAIL_LENGTH: 10,
  FRAME_RATE: 60
};

// Levels configuration
export const LEVELS = [
  {
    id: 1,
    name: "NeoGrid Beginner",
    speedMultiplier: 1,
    foodSpawnRate: 1,
    obstacles: []
  },
  {
    id: 2,
    name: "CyberMaze",
    speedMultiplier: 1.5,
    foodSpawnRate: 1.2,
    obstacles: [
      { type: "wall", positions: [[5,5],[5,6],[5,7],[6,5],[7,5]] },
      { type: "wall", positions: [[15,15],[15,16],[15,17],[16,15],[17,15]] },
      { type: "wall", positions: [[25,10],[26,10],[27,10]] }
    ]
  },
  {
    id: 3,
    name: "Quantum Rush",
    speedMultiplier: 2,
    foodSpawnRate: 1.5,
    obstacles: [
      { type: "wall", positions: [[10,10],[10,11],[10,12],[11,10],[12,10]] },
      { type: "wall", positions: [[20,20],[20,21],[20,22],[21,20],[22,20]] },
      { type: "wall", positions: [[30,15],[31,15],[32,15]] }
    ]
  }
];

// Power-up types
export const POWER_UPS = {
  SPEED_BOOST: { name: 'Speed Boost', duration: 5000, color: '#ffff00' },
  SCORE_MULTIPLIER: { name: 'Score Multiplier', duration: 10000, color: '#ffd700' },
  REVERSE_CONTROLS: { name: 'Reverse Controls', duration: 5000, color: '#ff6b6b' },
  INVINCIBILITY: { name: 'Invincibility', duration: 5000, color: '#00ff88' }
};
