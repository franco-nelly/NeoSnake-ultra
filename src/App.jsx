import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Circle, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Hexagon, Zap, Star, Shuffle, Shield, Play, Pause, RotateCcw, X } from 'lucide-react';
import { CONFIG, LEVELS, POWER_UPS } from './config';

function App() {
  const [gameState, setGameState] = useState('menu');
  const [snake, setSnake] = useState([{ x: 20, y: 15 }]);
  const [direction, setDirection] = useState({ x: 1, y: 0 });
  const [nextDirection, setNextDirection] = useState({ x: 1, y: 0 });
  const [food, setFood] = useState({ x: 10, y: 10, type: 'normal' });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [speed, setSpeed] = useState(CONFIG.INITIAL_SPEED);
  const [level, setLevel] = useState(1);
  const [activePowerUps, setActivePowerUps] = useState([]);
  const [trails, setTrails] = useState([]);
  const [particles, setParticles] = useState([]);
  const [comboCount, setComboCount] = useState(0);
  const [reverseControls, setReverseControls] = useState(false);
  const [invincible, setInvincible] = useState(false);
  const [scoreMultiplier, setScoreMultiplier] = useState(1);
  
  const gameLoopRef = useRef(null);
  const lastMoveTimeRef = useRef(0);
  const touchStartRef = useRef({ x: 0, y: 0 });

  const currentLevel = LEVELS.find(l => l.id === level) || LEVELS[0];

  const getRandomPowerUpType = () => {
    const types = ['speedBoost', 'scoreMultiplier', 'reverseControls', 'invincibility'];
    return types[Math.floor(Math.random() * types.length)];
  };

  const spawnFood = useCallback((snakeBody, obstacles) => {
    let newFood, attempts = 0;
    do {
      newFood = {
        x: Math.floor(Math.random() * CONFIG.GRID_COLS),
        y: Math.floor(Math.random() * CONFIG.GRID_ROWS),
        type: Math.random() < 0.15 ? getRandomPowerUpType() : 'normal'
      };
      attempts++;
    } while (
      attempts < 100 &&
      (snakeBody.some(s => s.x === newFood.x && s.y === newFood.y) ||
       obstacles.some(o => o.x === newFood.x && o.y === newFood.y))
    );
    setFood(newFood);
  }, []);

  const initGame = useCallback(() => {
    const startX = Math.floor(CONFIG.GRID_COLS / 2);
    const startY = Math.floor(CONFIG.GRID_ROWS / 2);
    setSnake([{ x: startX, y: startY }]);
    setDirection({ x: 1, y: 0 });
    setNextDirection({ x: 1, y: 0 });
    setScore(0);
    setSpeed(CONFIG.INITIAL_SPEED);
    setLevel(1);
    setActivePowerUps([]);
    setTrails([]);
    setParticles([]);
    setComboCount(0);
    setReverseControls(false);
    setInvincible(false);
    setScoreMultiplier(1);
    spawnFood([{ x: startX, y: startY }], []);
  }, [spawnFood]);

  const createParticles = useCallback((x, y, color) => {
    const newParticles = Array.from({ length: 8 }, (_, i) => ({
      id: Date.now() + i,
      x, y,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      color,
      life: 1
    }));
    setParticles(prev => [...prev, ...newParticles]);
  }, []);

  const applyPowerUp = useCallback((type) => {
    const key = type.toUpperCase().replace(' ', '_');
    const powerUp = POWER_UPS[key];
    if (!powerUp) return;

    const powerUpData = { id: Date.now(), type, ...powerUp, endTime: Date.now() + powerUp.duration };
    setActivePowerUps(prev => [...prev, powerUpData]);

    if (type === 'speedBoost') setSpeed(prev => Math.min(prev + 5, CONFIG.MAX_SPEED));
    else if (type === 'scoreMultiplier') setScoreMultiplier(2);
    else if (type === 'reverseControls') setReverseControls(true);
    else if (type === 'invincibility') setInvincible(true);

    setTimeout(() => {
      setActivePowerUps(prev => prev.filter(p => p.id !== powerUpData.id));
      if (type === 'speedBoost') setSpeed(prev => Math.max(prev - 5, CONFIG.INITIAL_SPEED));
      else if (type === 'scoreMultiplier') setScoreMultiplier(1);
      else if (type === 'reverseControls') setReverseControls(false);
      else if (type === 'invincibility') setInvincible(false);
    }, powerUp.duration);
  }, []);

  const getObstacles = useCallback(() => {
    const obstacles = [];
    currentLevel.obstacles.forEach(obs => {
      obs.positions.forEach(([x, y]) => obstacles.push({ x, y, type: obs.type }));
    });
    return obstacles;
  }, [currentLevel]);

  const checkCollision = useCallback((head, snakeBody, obstacles) => {
    if (head.x < 0 || head.x >= CONFIG.GRID_COLS || head.y < 0 || head.y >= CONFIG.GRID_ROWS) return !invincible;
    if (snakeBody.slice(1).some(s => s.x === head.x && s.y === head.y)) return !invincible;
    if (obstacles.some(o => o.x === head.x && o.y === head.y)) return !invincible;
    return false;
  }, [invincible]);

  const moveSnake = useCallback(() => {
    setSnake(prevSnake => {
      const head = prevSnake[0];
      let newHead = { x: head.x + direction.x, y: head.y + direction.y };

      if (newHead.x < 0) newHead.x = CONFIG.GRID_COLS - 1;
      if (newHead.x >= CONFIG.GRID_COLS) newHead.x = 0;
      if (newHead.y < 0) newHead.y = CONFIG.GRID_ROWS - 1;
      if (newHead.y >= CONFIG.GRID_ROWS) newHead.y = 0;

      const obstacles = getObstacles();

      if (checkCollision(newHead, prevSnake, obstacles)) {
        setGameState('gameOver');
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      let newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        const points = CONFIG.BASE_POINTS * scoreMultiplier * (1 + comboCount * 0.1);
        setScore(prev => Math.floor(prev + points));
        setComboCount(prev => prev + 1);
        setSpeed(prev => Math.min(prev + CONFIG.SPEED_INCREMENT, CONFIG.MAX_SPEED));
        createParticles(food.x, food.y, food.type === 'normal' ? '#ff00ff' : '#ffd700');
        if (food.type !== 'normal') applyPowerUp(food.type);
        if (score > 0 && score % 100 === 0 && level < LEVELS.length) setLevel(prev => prev + 1);
        spawnFood(newSnake, obstacles);
        if (newSnake.length > CONFIG.MAX_LENGTH) newSnake = newSnake.slice(0, CONFIG.MAX_LENGTH);
      } else {
        newSnake.pop();
        setComboCount(0);
      }

      if (prevSnake.length > 0) {
        setTrails(prev => [...prev.slice(-CONFIG.TRAIL_LENGTH), { x: head.x, y: head.y, id: Date.now() }]);
      }

      return newSnake;
    });

    setDirection(nextDirection);
  }, [direction, nextDirection, food, score, highScore, level, scoreMultiplier, comboCount, checkCollision, spawnFood, createParticles, applyPowerUp, getObstacles]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const gameLoop = (timestamp) => {
      const moveInterval = 1000 / (speed * currentLevel.speedMultiplier);
      
      if (timestamp - lastMoveTimeRef.current >= moveInterval) {
        moveSnake();
        lastMoveTimeRef.current = timestamp;
      }

      setParticles(prev => prev.map(p => ({ ...p, x: p.x + p.vx * 0.1, y: p.y + p.vy * 0.1, life: p.life - 0.02 })).filter(p => p.life > 0));

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [gameState, moveSnake, speed, currentLevel]);

  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setGameState(gameState === 'playing' ? 'paused' : gameState === 'paused' ? 'playing' : gameState);
        return;
      }

      if (gameState !== 'playing') return;

      const dirMap = reverseControls ? {
        'ArrowUp': { x: 0, y: 1 }, 'ArrowDown': { x: 0, y: -1 },
        'ArrowLeft': { x: 1, y: 0 }, 'ArrowRight': { x: -1, y: 0 }
      } : {
        'ArrowUp': { x: 0, y: -1 }, 'ArrowDown': { x: 0, y: 1 },
        'ArrowLeft': { x: -1, y: 0 }, 'ArrowRight': { x: 1, y: 0 }
      };

      const newDir = dirMap[e.code];
      if (newDir && (newDir.x !== -direction.x || newDir.y !== -direction.y)) {
        e.preventDefault();
        setNextDirection(newDir);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState, direction, reverseControls]);

  useEffect(() => {
    const handleTouchStart = (e) => {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const handleTouchEnd = (e) => {
      if (gameState !== 'playing') return;

      const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
      const dx = touchEnd.x - touchStartRef.current.x;
      const dy = touchEnd.y - touchStartRef.current.y;

      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        setGameState('paused');
        return;
      }

      let newDir = Math.abs(dx) > Math.abs(dy) 
        ? (dx > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 })
        : (dy > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 });

      if (reverseControls) newDir = { x: -newDir.x, y: -newDir.y };
      if (newDir.x !== -direction.x || newDir.y !== -direction.y) setNextDirection(newDir);
    };

    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [gameState, direction, reverseControls]);

  const getDirectionIcon = () => {
    if (direction.x === 1) return <ArrowRight className="w-full h-full" />;
    if (direction.x === -1) return <ArrowLeft className="w-full h-full" />;
    if (direction.y === 1) return <ArrowDown className="w-full h-full" />;
    return <ArrowUp className="w-full h-full" />;
  };

  const getPowerUpIcon = (type) => {
    if (type === 'speedBoost') return <Zap className="w-6 h-6" style={{ color: '#ffff00', fill: '#ffff00' }} />;
    if (type === 'scoreMultiplier') return <Star className="w-6 h-6" style={{ color: '#ffd700', fill: '#ffd700' }} />;
    if (type === 'reverseControls') return <Shuffle className="w-6 h-6" style={{ color: '#ff6b6b' }} />;
    if (type === 'invincibility') return <Shield className="w-6 h-6" style={{ color: '#00ff88', fill: '#00ff88' }} />;
    return <Hexagon className="w-6 h-6" style={{ color: '#ff00ff', fill: '#ff00ff' }} />;
  };

  return (
    <div className="w-screen h-screen flex items-center justify-center overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' }}>
      
      {gameState === 'menu' && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black bg-opacity-80">
          <div className="text-center">
            <h1 className="text-7xl font-bold mb-4 gradient-text glow-effect">NeoSnake Ultra</h1>
            <p className="text-xl text-cyan-400 mb-8">A Futuristic Snake Experience</p>
            <button onClick={() => { initGame(); setGameState('playing'); }}
              className="px-12 py-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-2xl font-bold rounded-lg hover:from-cyan-400 hover:to-blue-400 transition-all glow-effect flex items-center gap-3 mx-auto">
              <Play className="w-8 h-8" /> Start Game
            </button>
            <div className="mt-8 text-cyan-300">
              <p className="mb-2">Controls:</p>
              <p>Arrow Keys to Move • Space to Pause</p>
              <p className="mt-2 text-sm">Touch: Swipe to Move • Tap to Pause</p>
            </div>
            {highScore > 0 && <div className="mt-6 text-yellow-400 text-xl">High Score: {highScore}</div>}
          </div>
        </div>
      )}

      {gameState === 'paused' && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black bg-opacity-70">
          <div className="text-center">
            <h2 className="text-5xl font-bold mb-8 text-cyan-400 glow-effect">PAUSED</h2>
            <button onClick={() => setGameState('playing')}
              className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xl font-bold rounded-lg hover:from-green-400 hover:to-emerald-400 transition-all flex items-center gap-2 mx-auto">
              <Play className="w-6 h-6" /> Resume
            </button>
          </div>
        </div>
      )}

      {gameState === 'gameOver' && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black bg-opacity-80">
          <div className="text-center">
            <h2 className="text-6xl font-bold mb-4 text-red-500 glow-effect">GAME OVER</h2>
            <p className="text-3xl text-cyan-400 mb-2">Score: {score}</p>
            {score === highScore && score > 0 && <p className="text-xl text-yellow-400 mb-6">🏆 New High Score! 🏆</p>}
            <div className="flex gap-4 justify-center">
              <button onClick={() => { initGame(); setGameState('playing'); }}
                className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xl font-bold rounded-lg hover:from-cyan-400 hover:to-blue-400 transition-all flex items-center gap-2">
                <RotateCcw className="w-6 h-6" /> Restart
              </button>
              <button onClick={() => setGameState('menu')}
                className="px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xl font-bold rounded-lg hover:from-purple-400 hover:to-pink-400 transition-all flex items-center gap-2">
                <X className="w-6 h-6" /> Menu
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="absolute top-4 left-4 right-4 flex justify-between items-start z-40">
        <div className="bg-black bg-opacity-70 rounded-lg p-4 backdrop-blur-sm">
          <div className="text-cyan-400 text-sm mb-1">Score</div>
          <div className="text-4xl font-bold gradient-text">{score}</div>
          {comboCount > 0 && <div className="text-yellow-400 text-sm mt-1">Combo x{comboCount + 1}</div>}
        </div>

        <div className="bg-black bg-opacity-70 rounded-lg p-4 backdrop-blur-sm">
          <div className="text-cyan-400 text-sm mb-1">Level {level}</div>
          <div className="text-lg text-white">{currentLevel.name}</div>
          <div className="text-cyan-400 text-sm mt-1">Speed: {(speed * currentLevel.speedMultiplier).toFixed(1)}</div>
        </div>

        <div className="bg-black bg-opacity-70 rounded-lg p-4 backdrop-blur-sm min-w-[200px]">
          <div className="text-cyan-400 text-sm mb-2">Active Power-ups</div>
          {activePowerUps.length === 0 ? (
            <div className="text-gray-500 text-sm">None</div>
          ) : (
            <div className="space-y-1">
              {activePowerUps.map(powerUp => {
                const Icon = powerUp.name === 'Speed Boost' ? Zap : powerUp.name === 'Score Multiplier' ? Star : powerUp.name === 'Reverse Controls' ? Shuffle : Shield;
                const timeLeft = Math.ceil((powerUp.endTime - Date.now()) / 1000);
                return (
                  <div key={powerUp.id} className="flex items-center gap-2 text-sm text-white">
                    <Icon className="w-4 h-4" style={{ color: powerUp.color }} />
                    <span>{powerUp.name}</span>
                    <span className="text-cyan-400">({timeLeft}s)</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="relative" style={{ width: CONFIG.GRID_COLS * CONFIG.CELL_SIZE, height: CONFIG.GRID_ROWS * CONFIG.CELL_SIZE, border: '2px solid #00fffc', borderRadius: '8px', boxShadow: '0 0 30px rgba(0, 255, 252, 0.5)', background: 'rgba(0, 0, 0, 0.5)' }}>
        
        <svg className="absolute inset-0 pointer-events-none opacity-20">
          {Array.from({ length: CONFIG.GRID_ROWS }).map((_, i) => (
            <line key={`h-${i}`} x1="0" y1={i * CONFIG.CELL_SIZE} x2={CONFIG.GRID_COLS * CONFIG.CELL_SIZE} y2={i * CONFIG.CELL_SIZE} stroke="#444" strokeWidth="1" />
          ))}
          {Array.from({ length: CONFIG.GRID_COLS }).map((_, i) => (
            <line key={`v-${i}`} x1={i * CONFIG.CELL_SIZE} y1="0" x2={i * CONFIG.CELL_SIZE} y2={CONFIG.GRID_ROWS * CONFIG.CELL_SIZE} stroke="#444" strokeWidth="1" />
          ))}
        </svg>

        {trails.map((trail, index) => (
          <div key={trail.id} className="absolute trail-effect"
            style={{ left: trail.x * CONFIG.CELL_SIZE, top: trail.y * CONFIG.CELL_SIZE, width: CONFIG.CELL_SIZE, height: CONFIG.CELL_SIZE,
              background: `radial-gradient(circle, rgba(0, 255, 252, ${0.3 * (index / trails.length)}), transparent)`, borderRadius: '4px' }} />
        ))}

        {getObstacles().map((obstacle, index) => (
          <div key={`obstacle-${index}`} className="absolute"
            style={{ left: obstacle.x * CONFIG.CELL_SIZE, top: obstacle.y * CONFIG.CELL_SIZE, width: CONFIG.CELL_SIZE, height: CONFIG.CELL_SIZE,
              background: 'linear-gradient(135deg, #ff4444, #cc0000)', borderRadius: '4px', boxShadow: '0 0 10px rgba(255, 0, 0, 0.5)' }} />
        ))}

        {snake.map((segment, index) => (
          <div key={index} className="absolute flex items-center justify-center transition-all duration-100"
            style={{ left: segment.x * CONFIG.CELL_SIZE, top: segment.y * CONFIG.CELL_SIZE, width: CONFIG.CELL_SIZE, height: CONFIG.CELL_SIZE,
              background: index === 0 ? 'linear-gradient(135deg, #00fffc, #00cfff)' : `linear-gradient(135deg, rgba(0, 255, 252, ${1 - index * 0.01}), rgba(0, 207, 255, ${1 - index * 0.01}))`,
              borderRadius: '4px', boxShadow: index === 0 ? '0 0 20px rgba(0, 255, 252, 0.8)' : invincible ? '0 0 15px rgba(0, 255, 136, 0.6)' : 'none',
              border: invincible ? '2px solid #00ff88' : 'none', zIndex: index === 0 ? 20 : 10 }}>
            {index === 0 ? <div className="w-6 h-6 text-white">{getDirectionIcon()}</div> : <Circle className="w-4 h-4 text-white opacity-80" />}
          </div>
        ))}

        <div className="absolute flex items-center justify-center pulse-effect glow-effect"
          style={{ left: food.x * CONFIG.CELL_SIZE, top: food.y * CONFIG.CELL_SIZE, width: CONFIG.CELL_SIZE, height: CONFIG.CELL_SIZE, zIndex: 15 }}>
          {getPowerUpIcon(food.type)}
        </div>

        {particles.map(particle => (
          <div key={particle.id} className="absolute rounded-full pointer-events-none"
            style={{ left: particle.x * CONFIG.CELL_SIZE, top: particle.y * CONFIG.CELL_SIZE, width: '6px', height: '6px',
              background: particle.color, opacity: particle.life, boxShadow: `0 0 ${10 * particle.life}px ${particle.color}`, zIndex: 30 }} />
        ))}
      </div>

      {gameState === 'playing' && (
        <button onClick={() => setGameState('paused')}
          className="absolute bottom-4 right-4 p-3 bg-cyan-500 text-white rounded-lg hover:bg-cyan-400 transition-all z-40">
          <Pause className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}

export default App;
