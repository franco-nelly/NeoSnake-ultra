# NeoSnake Ultra 🐍✨

An advanced, futuristic Snake game built with React, featuring stunning visual effects, power-ups, and multiple levels.

## Features

### Visual Effects
- **Futuristic Theme**: Gradient background with neon colors
- **Trail Effects**: Snake leaves a glowing trail
- **Particle System**: Explosions when eating food
- **Glow Effects**: Pulsing animations on food and power-ups
- **Grid System**: 40x30 grid with customizable cell size

### Gameplay
- **3 Levels**: Progressive difficulty with obstacles
  - Level 1: NeoGrid Beginner (no obstacles)
  - Level 2: CyberMaze (static wall obstacles)
  - Level 3: Quantum Rush (more obstacles, faster speed)
- **Dynamic Speed**: Increases as you eat food
- **Combo System**: Consecutive eating multiplies score
- **Max Length**: Snake can grow up to 200 segments
- **Wrap-Around**: Snake wraps around screen edges

### Power-Ups
- **⚡ Speed Boost**: Temporarily increases snake speed (5s)
- **⭐ Score Multiplier**: Doubles points for 10 seconds
- **🔀 Reverse Controls**: Inverts your controls (5s challenge)
- **🛡️ Invincibility**: Pass through obstacles and self (5s)

### Controls
- **Keyboard**: Arrow keys to move, Space to pause
- **Touch**: Swipe to change direction, tap to pause
- **Responsive**: Works on desktop, tablet, and mobile

### Score System
- Base points: 10 per food
- Combo multiplier: +10% per consecutive food
- Power-up multiplier: x2 when active
- High score tracking

## Installation

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

3. Build for production:
```bash
npm run build
```

## Technologies

- **React 18**: UI framework
- **Vite**: Build tool and dev server
- **TailwindCSS**: Utility-first styling
- **Lucide React**: Beautiful icons
- **CSS3**: Custom animations and effects

## Game Rules

- Eat the hexagon food to grow and score points
- Avoid hitting walls when not invincible
- Self-collision ends the game (unless invincible)
- Special colored food gives power-ups
- Speed increases with each food eaten
- Level up every 100 points

## Configuration

Edit `src/config.js` to customize:
- Grid size (rows/columns)
- Cell size
- Speed settings
- Level obstacles
- Power-up durations

## Author

Created by Nelly

## Version

1.0.0

Enjoy the game! 🎮✨
