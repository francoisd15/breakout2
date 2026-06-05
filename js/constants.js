// Rero Technicolor Palette
const COLORS = {
  background: 0x0a0a1a,
  primary: 0x0066ff,
  secondary: 0xff00aa,
  cyan: 0x00ffff,
  orange: 0xff6600,
  green: 0x00ff66,
  purple: 0x9933ff,
  white: 0xffffff,
};

const BRICK_COLORS = [
  0xff00aa, // Magenta - row 1
  0x9933ff, // Purple - row 2
  0x0066ff, // Blue - row 3
  0x00ffff, // Cyan - row 4
  0x00ff66, // Green - row 5
  0xff6600, // Orange - row 6
];

// Game state
const GameState = {
  START: "start",
  PLAYING: "playing",
  PAUSED: "paused",
  LIFE_LOST: "lifeLost",
  GAME_OVER: "gameOver",
  VICTORY: "victory",
};
