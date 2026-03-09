import React, { useRef, useEffect, useState, useCallback } from 'react';
import { scenes, introDialogs, tileColors, solidTiles, TILE, type GameScene, type GameInteraction } from './gameData';
import DialogBox from './DialogBox';
import InGameDialog from './InGameDialog';

const CANVAS_W = 640;
const CANVAS_H = 416;
const TILE_SIZE = 32;

type GamePhase = 'intro' | 'playing';

interface DialogEntry {
  text: string;
  color?: string;
}

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<GamePhase>('intro');
  const [introIndex, setIntroIndex] = useState(0);
  const [currentSceneName, setCurrentSceneName] = useState('school');
  const [playerPos, setPlayerPos] = useState({ x: 9, y: 10 });
  const [playerDir, setPlayerDir] = useState<'down' | 'up' | 'left' | 'right'>('down');
  const [inGameDialog, setInGameDialog] = useState<DialogEntry[] | null>(null);
  const [dialogIndex, setDialogIndex] = useState(0);
  const [completedInteractions, setCompletedInteractions] = useState<Set<string>>(new Set());
  const [entryDialogShown, setEntryDialogShown] = useState<Set<string>>(new Set());
  const [passwordPrompt, setPasswordPrompt] = useState<GameInteraction | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [unlockedDoors, setUnlockedDoors] = useState<Set<string>>(new Set());
  const keysRef = useRef<Set<string>>(new Set());
  const moveTimerRef = useRef<number>(0);

  const scene = scenes[currentSceneName];

  const handleIntroNext = () => {
    if (introIndex < introDialogs.length - 1) {
      setIntroIndex(prev => prev + 1);
    } else {
      setPhase('playing');
    }
  };

  useEffect(() => {
    if (phase === 'playing' && scene.entryDialogs && !entryDialogShown.has(currentSceneName)) {
      setInGameDialog(scene.entryDialogs);
      setDialogIndex(0);
      setEntryDialogShown(prev => new Set(prev).add(currentSceneName));
    }
  }, [phase, currentSceneName, scene, entryDialogShown]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key.toLowerCase());
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const checkInteraction = useCallback((px: number, py: number) => {
    const dirs = [
      { x: 0, y: -1 },
      { x: 0, y: 1 },
      { x: -1, y: 0 },
      { x: 1, y: 0 },
    ];
    for (const d of dirs) {
      const tx = px + d.x;
      const ty = py + d.y;
      for (const inter of scene.interactions) {
        if (inter.x === tx && inter.y === ty) {
          if (inter.once && completedInteractions.has(inter.id)) continue;
          return inter;
        }
      }
    }
    return null;
  }, [scene, completedInteractions]);

  // Game loop
  useEffect(() => {
    if (phase !== 'playing' || inGameDialog || passwordPrompt) return;

    const interval = setInterval(() => {
      const keys = keysRef.current;
      let dx = 0, dy = 0;
      let dir: 'down' | 'up' | 'left' | 'right' = playerDir;

      if (keys.has('arrowup') || keys.has('w')) { dy = -1; dir = 'up'; }
      else if (keys.has('arrowdown') || keys.has('s')) { dy = 1; dir = 'down'; }
      else if (keys.has('arrowleft') || keys.has('a')) { dx = -1; dir = 'left'; }
      else if (keys.has('arrowright') || keys.has('d')) { dx = 1; dir = 'right'; }

      if (dx === 0 && dy === 0) {
        if (keys.has('e') || keys.has('enter')) {
          keys.delete('e');
          keys.delete('enter');
          const inter = checkInteraction(playerPos.x, playerPos.y);
          if (inter) {
            if (inter.requiresPassword && !unlockedDoors.has(inter.id)) {
              setPasswordPrompt(inter);
              setPasswordInput('');
              setPasswordError(false);
            } else if (inter.requiresPassword && unlockedDoors.has(inter.id) && inter.passwordTarget && inter.passwordSpawn) {
              setCurrentSceneName(inter.passwordTarget);
              setPlayerPos(inter.passwordSpawn);
            } else {
              setInGameDialog(inter.dialogs);
              setDialogIndex(0);
              if (inter.once) {
                setCompletedInteractions(prev => new Set(prev).add(inter.id));
              }
            }
          }
        }
        return;
      }

      setPlayerDir(dir);

      const newX = playerPos.x + dx;
      const newY = playerPos.y + dy;

      if (newY < 0 || newY >= scene.map.length || newX < 0 || newX >= scene.map[0].length) return;

      const tile = scene.map[newY][newX];
      if (solidTiles.includes(tile)) return;

      for (const exit of scene.exits) {
        if (exit.x === newX && exit.y === newY) {
          setCurrentSceneName(exit.toScene);
          setPlayerPos(exit.spawnAt);
          return;
        }
      }

      setPlayerPos({ x: newX, y: newY });
    }, 120);

    return () => clearInterval(interval);
  }, [phase, playerPos, playerDir, scene, inGameDialog, checkInteraction, passwordPrompt, unlockedDoors]);

  const handlePasswordSubmit = () => {
    if (!passwordPrompt) return;
    if (passwordInput === passwordPrompt.requiresPassword) {
      setUnlockedDoors(prev => new Set(prev).add(passwordPrompt.id));
      setPasswordPrompt(null);
      if (passwordPrompt.passwordTarget && passwordPrompt.passwordSpawn) {
        setCurrentSceneName(passwordPrompt.passwordTarget);
        setPlayerPos(passwordPrompt.passwordSpawn);
      }
    } else {
      setPasswordError(true);
      setTimeout(() => setPasswordError(false), 1500);
      setPasswordInput('');
    }
  };

  // Render
  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const map = scene.map;
    const offsetX = Math.floor(CANVAS_W / 2 - playerPos.x * TILE_SIZE - TILE_SIZE / 2);
    const offsetY = Math.floor(CANVAS_H / 2 - playerPos.y * TILE_SIZE - TILE_SIZE / 2);

    for (let y = 0; y < map.length; y++) {
      for (let x = 0; x < map[y].length; x++) {
        const tile = map[y][x];
        const drawX = x * TILE_SIZE + offsetX;
        const drawY = y * TILE_SIZE + offsetY;

        if (drawX > CANVAS_W || drawY > CANVAS_H || drawX + TILE_SIZE < 0 || drawY + TILE_SIZE < 0) continue;

        ctx.fillStyle = tileColors[tile] || '#000';
        ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);

        // Tile details
        if (tile === TILE.WALL) {
          ctx.strokeStyle = '#3a3a3a';
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX + 0.5, drawY + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
          // brick lines
          ctx.fillStyle = '#333';
          ctx.fillRect(drawX, drawY + 10, TILE_SIZE, 1);
          ctx.fillRect(drawX, drawY + 21, TILE_SIZE, 1);
          ctx.fillRect(drawX + 16, drawY, 1, 10);
          ctx.fillRect(drawX + 8, drawY + 10, 1, 11);
        }
        if (tile === TILE.ROAD) {
          if (x === 9 || x === 10) {
            ctx.fillStyle = '#666';
            ctx.fillRect(drawX + 14, drawY, 4, TILE_SIZE);
          }
          // Subtle road texture
          ctx.fillStyle = '#2a2a2a';
          ctx.fillRect(drawX + ((x*7+y*3)%28), drawY + ((x*3+y*7)%28), 2, 2);
        }
        if (tile === TILE.CABINET) {
          ctx.fillStyle = '#7a5a2a';
          ctx.fillRect(drawX + 4, drawY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.fillStyle = '#3a2a0a';
          ctx.fillRect(drawX + 12, drawY + 10, 8, 4);
          // handle
          ctx.fillStyle = '#aa8844';
          ctx.fillRect(drawX + 15, drawY + 14, 2, 2);
        }
        if (tile === TILE.BOARD) {
          ctx.fillStyle = '#2a5a2a';
          ctx.fillRect(drawX + 2, drawY + 4, TILE_SIZE - 4, TILE_SIZE - 10);
          // chalk marks
          ctx.fillStyle = '#aaddaa';
          ctx.fillRect(drawX + 6, drawY + 8, 12, 1);
          ctx.fillRect(drawX + 8, drawY + 12, 8, 1);
        }
        if (tile === TILE.DESK) {
          ctx.fillStyle = '#6a5530';
          ctx.fillRect(drawX + 4, drawY + 6, TILE_SIZE - 8, TILE_SIZE - 12);
          // legs
          ctx.fillStyle = '#4a3520';
          ctx.fillRect(drawX + 5, drawY + 22, 3, 8);
          ctx.fillRect(drawX + 24, drawY + 22, 3, 8);
        }
        if (tile === TILE.DOOR) {
          ctx.fillStyle = '#5a4020';
          ctx.fillRect(drawX + 8, drawY, TILE_SIZE - 16, TILE_SIZE);
          ctx.fillStyle = '#aa8844';
          ctx.fillRect(drawX + 20, drawY + 14, 2, 2);
        }
        if (tile === TILE.LOCKER) {
          ctx.fillStyle = '#5a6a7a';
          ctx.fillRect(drawX + 2, drawY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.strokeStyle = '#4a5a6a';
          ctx.strokeRect(drawX + 4, drawY + 4, 10, TILE_SIZE - 8);
          ctx.strokeRect(drawX + 18, drawY + 4, 10, TILE_SIZE - 8);
          // vents
          ctx.fillStyle = '#3a4a5a';
          ctx.fillRect(drawX + 6, drawY + 6, 6, 1);
          ctx.fillRect(drawX + 6, drawY + 8, 6, 1);
        }
        if (tile === TILE.SOFA) {
          ctx.fillStyle = '#4a2a5a';
          ctx.fillRect(drawX + 2, drawY + 4, TILE_SIZE - 4, TILE_SIZE - 6);
          // cushion
          ctx.fillStyle = '#5a3a6a';
          ctx.fillRect(drawX + 4, drawY + 6, TILE_SIZE - 8, TILE_SIZE - 12);
        }
        if (tile === TILE.TABLE) {
          ctx.fillStyle = '#5a4020';
          ctx.fillRect(drawX + 2, drawY + 6, TILE_SIZE - 4, TILE_SIZE - 10);
          ctx.fillStyle = '#4a3520';
          ctx.fillRect(drawX + 4, drawY + 24, 3, 6);
          ctx.fillRect(drawX + 25, drawY + 24, 3, 6);
        }
        if (tile === TILE.EXIT_DOWN || tile === TILE.EXIT_UP) {
          ctx.fillStyle = '#1a1a2e';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          // arrow indicator
          ctx.fillStyle = 'rgba(255,255,255,0.15)';
          ctx.beginPath();
          ctx.moveTo(drawX + 16, tile === TILE.EXIT_DOWN ? drawY + 24 : drawY + 8);
          ctx.lineTo(drawX + 10, tile === TILE.EXIT_DOWN ? drawY + 16 : drawY + 16);
          ctx.lineTo(drawX + 22, tile === TILE.EXIT_DOWN ? drawY + 16 : drawY + 16);
          ctx.fill();
        }
        if (tile === TILE.GRASS) {
          ctx.fillStyle = '#0d350d';
          for (let i = 0; i < 5; i++) {
            const gx = drawX + ((x * 7 + i * 13) % 24) + 4;
            const gy = drawY + ((y * 11 + i * 7) % 24) + 4;
            ctx.fillRect(gx, gy, 2, 4);
          }
          // extra grass detail
          ctx.fillStyle = '#0a2d0a';
          ctx.fillRect(drawX + ((x*3+y*5)%20)+4, drawY + ((x*9+y*2)%20)+4, 1, 3);
        }
        if (tile === TILE.TREE) {
          ctx.fillStyle = '#3a2a1a';
          ctx.fillRect(drawX + 12, drawY + 18, 8, 14);
          ctx.fillStyle = '#0a4a0a';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 14, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0d350d';
          ctx.beginPath();
          ctx.arc(drawX + 12, drawY + 16, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#084008';
          ctx.beginPath();
          ctx.arc(drawX + 20, drawY + 12, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        if (tile === TILE.FENCE) {
          ctx.fillStyle = '#6a5a4a';
          ctx.fillRect(drawX, drawY + 10, TILE_SIZE, 4);
          ctx.fillRect(drawX + 4, drawY + 4, 3, 20);
          ctx.fillRect(drawX + 25, drawY + 4, 3, 20);
        }
        if (tile === TILE.LAMP) {
          ctx.fillStyle = '#555';
          ctx.fillRect(drawX + 14, drawY + 8, 4, 24);
          ctx.fillStyle = '#ffdd66';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 6, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,221,102,0.12)';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 6, 20, 0, Math.PI * 2);
          ctx.fill();
        }
        if (tile === TILE.RUG) {
          ctx.fillStyle = '#5a2222';
          ctx.fillRect(drawX + 1, drawY + 1, TILE_SIZE - 2, TILE_SIZE - 2);
          ctx.strokeStyle = '#7a3333';
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX + 3, drawY + 3, TILE_SIZE - 6, TILE_SIZE - 6);
          // pattern
          ctx.fillStyle = '#6a2828';
          ctx.fillRect(drawX + 8, drawY + 8, 2, 2);
          ctx.fillRect(drawX + 22, drawY + 22, 2, 2);
        }
        if (tile === TILE.BED) {
          ctx.fillStyle = '#3a3060';
          ctx.fillRect(drawX + 2, drawY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = '#eeddcc';
          ctx.fillRect(drawX + 4, drawY + 2, TILE_SIZE - 8, 8);
        }
        if (tile === TILE.SHELF) {
          ctx.fillStyle = '#6a5a4a';
          ctx.fillRect(drawX + 2, drawY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = '#5a4a3a';
          ctx.fillRect(drawX + 4, drawY + 10, TILE_SIZE - 8, 3);
          ctx.fillRect(drawX + 4, drawY + 20, TILE_SIZE - 8, 3);
        }
        if (tile === TILE.SINK) {
          ctx.fillStyle = '#6a7a8a';
          ctx.fillRect(drawX + 4, drawY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.fillStyle = '#8a9aaa';
          ctx.fillRect(drawX + 8, drawY + 8, TILE_SIZE - 16, TILE_SIZE - 16);
          // faucet
          ctx.fillStyle = '#aabbcc';
          ctx.fillRect(drawX + 14, drawY + 4, 4, 6);
        }
        if (tile === TILE.STOVE) {
          ctx.fillStyle = '#4a4a4a';
          ctx.fillRect(drawX + 2, drawY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = '#2a2a2a';
          ctx.beginPath(); ctx.arc(drawX + 11, drawY + 11, 4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(drawX + 21, drawY + 11, 4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(drawX + 11, drawY + 21, 4, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(drawX + 21, drawY + 21, 4, 0, Math.PI * 2); ctx.fill();
        }
        if (tile === TILE.FRIDGE) {
          ctx.fillStyle = '#6a7a8a';
          ctx.fillRect(drawX + 4, drawY + 2, TILE_SIZE - 8, TILE_SIZE - 4);
          ctx.strokeStyle = '#5a6a7a';
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX + 5, drawY + 3, TILE_SIZE - 10, 14);
          ctx.strokeRect(drawX + 5, drawY + 18, TILE_SIZE - 10, 10);
          ctx.fillStyle = '#4a5a6a';
          ctx.fillRect(drawX + 22, drawY + 8, 2, 6);
          ctx.fillRect(drawX + 22, drawY + 21, 2, 4);
        }
        if (tile === TILE.TOILET) {
          ctx.fillStyle = '#cccccc';
          ctx.fillRect(drawX + 8, drawY + 4, 16, 20);
          ctx.fillStyle = '#aaaaaa';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 18, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        if (tile === TILE.BATHTUB) {
          ctx.fillStyle = '#7a8a9a';
          ctx.fillRect(drawX + 2, drawY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = '#5a6a7a';
          ctx.fillRect(drawX + 4, drawY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        }
        if (tile === TILE.MIRROR) {
          ctx.fillStyle = '#8aaacc';
          ctx.fillRect(drawX + 6, drawY + 2, TILE_SIZE - 12, TILE_SIZE - 4);
          ctx.strokeStyle = '#aabbdd';
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX + 7, drawY + 3, TILE_SIZE - 14, TILE_SIZE - 6);
          // reflection shine
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fillRect(drawX + 9, drawY + 5, 3, 8);
        }
        if (tile === TILE.BOOKSHELF) {
          ctx.fillStyle = '#5a4530';
          ctx.fillRect(drawX + 2, drawY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          const bookColors = ['#8a2222','#22448a','#2a6a2a','#8a6a22'];
          for (let b = 0; b < 4; b++) {
            ctx.fillStyle = bookColors[b];
            ctx.fillRect(drawX + 4 + b * 6, drawY + 4, 5, 12);
          }
          for (let b = 0; b < 4; b++) {
            ctx.fillStyle = bookColors[(b + 2) % 4];
            ctx.fillRect(drawX + 4 + b * 6, drawY + 18, 5, 10);
          }
        }
        if (tile === TILE.FLOWER) {
          ctx.fillStyle = '#0d350d';
          ctx.fillRect(drawX + 14, drawY + 16, 4, 12);
          const flowerColors = ['#cc4444','#dd88dd','#eeee44'];
          ctx.fillStyle = flowerColors[(x + y) % 3];
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 14, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        if (tile === TILE.TRASH) {
          ctx.fillStyle = '#4a4a3a';
          ctx.fillRect(drawX + 8, drawY + 8, 16, 18);
          ctx.fillStyle = '#5a5a4a';
          ctx.fillRect(drawX + 6, drawY + 6, 20, 4);
        }
        if (tile === TILE.BENCH) {
          ctx.fillStyle = '#6a5a4a';
          ctx.fillRect(drawX + 2, drawY + 12, TILE_SIZE - 4, 8);
          ctx.fillStyle = '#5a4a3a';
          ctx.fillRect(drawX + 4, drawY + 20, 4, 8);
          ctx.fillRect(drawX + 24, drawY + 20, 4, 8);
        }
        if (tile === TILE.WINDOW) {
          ctx.fillStyle = '#2a2a2a';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#2a4a6a';
          ctx.fillRect(drawX + 4, drawY + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.strokeStyle = '#5a5a5a';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(drawX + TILE_SIZE / 2, drawY + 4);
          ctx.lineTo(drawX + TILE_SIZE / 2, drawY + TILE_SIZE - 4);
          ctx.moveTo(drawX + 4, drawY + TILE_SIZE / 2);
          ctx.lineTo(drawX + TILE_SIZE - 4, drawY + TILE_SIZE / 2);
          ctx.stroke();
          // moonlight glow
          ctx.fillStyle = 'rgba(100,150,200,0.1)';
          ctx.fillRect(drawX + 5, drawY + 5, TILE_SIZE - 10, TILE_SIZE - 10);
        }
        if (tile === TILE.CARPET) {
          ctx.fillStyle = '#3a1a1a';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#4a2222';
          ctx.fillRect(drawX + 2, drawY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        }
        if (tile === TILE.HOUSE_WALL) {
          ctx.fillStyle = '#5a4a3a';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#4a3a2a';
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX + 1, drawY + 1, TILE_SIZE - 2, TILE_SIZE - 2);
          ctx.fillStyle = '#4a3a2a';
          ctx.fillRect(drawX, drawY + 8, TILE_SIZE, 1);
          ctx.fillRect(drawX, drawY + 16, TILE_SIZE, 1);
          ctx.fillRect(drawX, drawY + 24, TILE_SIZE, 1);
          ctx.fillRect(drawX + 16, drawY, 1, 8);
          ctx.fillRect(drawX + 8, drawY + 8, 1, 8);
          ctx.fillRect(drawX + 24, drawY + 16, 1, 8);
        }
        if (tile === TILE.HOUSE_DOOR) {
          ctx.fillStyle = '#5a4a3a';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#7a5a2a';
          ctx.fillRect(drawX + 6, drawY + 2, TILE_SIZE - 12, TILE_SIZE - 2);
          ctx.fillStyle = '#aa8844';
          ctx.fillRect(drawX + 20, drawY + 14, 3, 3);
          // doorframe
          ctx.strokeStyle = '#6a4a1a';
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX + 6, drawY + 2, TILE_SIZE - 12, TILE_SIZE - 2);
        }
        if (tile === TILE.PAINTING) {
          ctx.fillStyle = tileColors[TILE.WALL] || '#2a2a2a';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#3a3a3a';
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX + 0.5, drawY + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
          ctx.fillStyle = '#6a5a3a';
          ctx.fillRect(drawX + 6, drawY + 4, TILE_SIZE - 12, TILE_SIZE - 10);
          const paintColors = ['#5a2a2a','#2a3a5a','#3a5a3a'];
          ctx.fillStyle = paintColors[(x + y) % 3];
          ctx.fillRect(drawX + 8, drawY + 6, TILE_SIZE - 16, TILE_SIZE - 14);
        }
        if (tile === TILE.PLANT_POT) {
          ctx.fillStyle = tileColors[TILE.FLOOR] || '#1a1a2e';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#5a3a2a';
          ctx.fillRect(drawX + 10, drawY + 18, 12, 10);
          ctx.fillStyle = '#1a5a1a';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 14, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#0d3a0d';
          ctx.beginPath();
          ctx.arc(drawX + 13, drawY + 12, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        // NPC
        if (tile === TILE.NPC) {
          // Standing on grass
          ctx.fillStyle = '#0a2a0a';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#0d350d';
          for (let i = 0; i < 3; i++) {
            ctx.fillRect(drawX + ((x*7+i*13)%24)+4, drawY + ((y*11+i*7)%24)+4, 2, 4);
          }
          // Body - dark hooded figure
          ctx.fillStyle = '#1a0a2a';
          ctx.fillRect(drawX + 8, drawY + 10, 16, 16);
          // Hood/Head
          ctx.fillStyle = '#2a1a3a';
          ctx.fillRect(drawX + 10, drawY + 2, 12, 12);
          // Eyes - glowing purple
          ctx.fillStyle = '#aa44ff';
          ctx.fillRect(drawX + 13, drawY + 7, 2, 2);
          ctx.fillRect(drawX + 19, drawY + 7, 2, 2);
          // Glow
          ctx.fillStyle = 'rgba(170,68,255,0.08)';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 16, 18, 0, Math.PI * 2);
          ctx.fill();
        }
        // Blood
        if (tile === TILE.BLOOD) {
          ctx.fillStyle = '#1a1a2e';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          // blood splatter
          ctx.fillStyle = '#6a0a0a';
          ctx.beginPath();
          ctx.arc(drawX + 10 + ((x*3)%12), drawY + 10 + ((y*5)%12), 4 + ((x+y)%3), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#4a0505';
          ctx.beginPath();
          ctx.arc(drawX + 20 + ((x*7)%8), drawY + 18 + ((y*3)%8), 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#550808';
          ctx.fillRect(drawX + 5 + ((x*2)%10), drawY + 20 + ((y*4)%6), 6, 2);
        }
        // Pentagram
        if (tile === TILE.PENTAGRAM) {
          ctx.fillStyle = '#1a1a2e';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          // blood floor
          ctx.fillStyle = '#3a0808';
          ctx.fillRect(drawX + 2, drawY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          // pentagram star
          ctx.strokeStyle = '#aa0000';
          ctx.lineWidth = 2;
          const cx = drawX + 16, cy = drawY + 16, r = 12;
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const px = cx + r * Math.cos(angle);
            const py = cy + r * Math.sin(angle);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          // circle
          ctx.beginPath();
          ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
          ctx.stroke();
          // glow
          ctx.fillStyle = 'rgba(170,0,0,0.15)';
          ctx.beginPath();
          ctx.arc(cx, cy, 16, 0, Math.PI * 2);
          ctx.fill();
        }
        // Body
        if (tile === TILE.BODY) {
          ctx.fillStyle = '#1a1a2e';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          // blood pool
          ctx.fillStyle = '#4a0808';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 20, 10, 0, Math.PI * 2);
          ctx.fill();
          // body shape
          ctx.fillStyle = '#555';
          ctx.fillRect(drawX + 10, drawY + 6, 12, 18);
          // head
          ctx.fillStyle = '#8a7a6a';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 6, 5, 0, Math.PI * 2);
          ctx.fill();
          // arms
          ctx.fillStyle = '#555';
          ctx.fillRect(drawX + 6, drawY + 10, 4, 10);
          ctx.fillRect(drawX + 22, drawY + 10, 4, 10);
        }
        // Paper on floor
        if (tile === TILE.PAPER) {
          ctx.fillStyle = '#1a1a2e';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          // paper
          ctx.fillStyle = '#ddd8cc';
          ctx.fillRect(drawX + 10, drawY + 10, 14, 16);
          // fold corner
          ctx.fillStyle = '#bbb8aa';
          ctx.beginPath();
          ctx.moveTo(drawX + 20, drawY + 10);
          ctx.lineTo(drawX + 24, drawY + 14);
          ctx.lineTo(drawX + 20, drawY + 14);
          ctx.fill();
          // text lines
          ctx.fillStyle = '#555';
          ctx.fillRect(drawX + 12, drawY + 14, 8, 1);
          ctx.fillRect(drawX + 12, drawY + 17, 10, 1);
          ctx.fillRect(drawX + 12, drawY + 20, 6, 1);
        }
        // Locked door
        if (tile === TILE.LOCKED_DOOR) {
          ctx.fillStyle = '#2a2a2a';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#4a3a2a';
          ctx.fillRect(drawX + 8, drawY + 2, TILE_SIZE - 16, TILE_SIZE - 2);
          // lock
          ctx.fillStyle = '#aa8844';
          ctx.fillRect(drawX + 14, drawY + 12, 4, 6);
          ctx.fillStyle = '#887733';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 12, 3, 0, Math.PI * 2);
          ctx.fill();
          // keyhole
          ctx.fillStyle = '#2a2a2a';
          ctx.fillRect(drawX + 15, drawY + 14, 2, 3);
        }
        // Clock
        if (tile === TILE.CLOCK) {
          ctx.fillStyle = tileColors[TILE.WALL] || '#2a2a2a';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#3a3a3a';
          ctx.lineWidth = 1;
          ctx.strokeRect(drawX + 0.5, drawY + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
          // clock face
          ctx.fillStyle = '#ddd';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 14, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#333';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 14, 8, 0, Math.PI * 2);
          ctx.stroke();
          // hands
          ctx.strokeStyle = '#222';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(drawX + 16, drawY + 14);
          ctx.lineTo(drawX + 16, drawY + 8);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(drawX + 16, drawY + 14);
          ctx.lineTo(drawX + 12, drawY + 14);
          ctx.stroke();
        }
        // Candle
        if (tile === TILE.CANDLE) {
          ctx.fillStyle = '#1a1a2e';
          ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          // candle body
          ctx.fillStyle = '#ddd8cc';
          ctx.fillRect(drawX + 13, drawY + 14, 6, 14);
          // flame
          ctx.fillStyle = '#ffaa22';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 12, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffdd66';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 11, 2, 0, Math.PI * 2);
          ctx.fill();
          // glow
          ctx.fillStyle = 'rgba(255,170,34,0.08)';
          ctx.beginPath();
          ctx.arc(drawX + 16, drawY + 14, 14, 0, Math.PI * 2);
          ctx.fill();
        }
        if (tile === TILE.CHAIR) {
          ctx.fillStyle = '#6a5530';
          ctx.fillRect(drawX + 8, drawY + 8, 16, 16);
          ctx.fillStyle = '#5a4520';
          ctx.fillRect(drawX + 8, drawY + 4, 16, 6);
        }
        if (tile === TILE.SIDEWALK) {
          ctx.strokeStyle = '#666';
          ctx.lineWidth = 0.5;
          ctx.strokeRect(drawX + 0.5, drawY + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
        }
      }
    }

    // Draw player
    const px = playerPos.x * TILE_SIZE + offsetX;
    const py = playerPos.y * TILE_SIZE + offsetY;

    ctx.fillStyle = '#4466aa';
    ctx.fillRect(px + 8, py + 10, 16, 14);
    ctx.fillStyle = '#dda066';
    ctx.fillRect(px + 10, py + 2, 12, 10);
    ctx.fillStyle = '#2a1a0a';
    ctx.fillRect(px + 9, py + 1, 14, 5);

    ctx.fillStyle = '#000';
    if (playerDir === 'down') {
      ctx.fillRect(px + 13, py + 6, 2, 2);
      ctx.fillRect(px + 18, py + 6, 2, 2);
    } else if (playerDir === 'up') {
      // no eyes
    } else if (playerDir === 'left') {
      ctx.fillRect(px + 11, py + 6, 2, 2);
    } else {
      ctx.fillRect(px + 19, py + 6, 2, 2);
    }

    ctx.fillStyle = '#2a2a4a';
    ctx.fillRect(px + 10, py + 24, 5, 6);
    ctx.fillRect(px + 17, py + 24, 5, 6);

    // Scene name with subtle background
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(6, 6, 130, 20);
    ctx.fillStyle = 'rgba(180,160,160,0.75)';
    ctx.font = 'bold 14px VT323, monospace';
    ctx.fillText('◆ ' + scene.name, 10, 20);

    // Controls hint
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(6, CANVAS_H - 22, 260, 18);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.font = '12px VT323, monospace';
    ctx.fillText('WASD/Setas: mover | E: interagir', 10, CANVAS_H - 8);

  }, [phase, playerPos, playerDir, currentSceneName, scene]);

  if (phase === 'intro') {
    return (
      <DialogBox
        text={introDialogs[introIndex]}
        onComplete={handleIntroNext}
      />
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center relative" style={{ background: 'radial-gradient(ellipse at center, #0a0a14 0%, #000000 100%)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
        {/* Subtle title above canvas */}
        <div style={{ fontSize: '11px', letterSpacing: '0.45em', color: '#2a1a1a', fontFamily: 'monospace', textTransform: 'uppercase' }}>
          ◆ o segredo do professor ◆
        </div>
        {/* Canvas with red glow border */}
        <div style={{ boxShadow: '0 0 0 1px #1a0000, 0 0 18px rgba(120,0,0,0.25), 0 0 50px rgba(40,0,0,0.2)' }}>
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="game-canvas"
            style={{ display: 'block', border: '2px solid #1a0808' }}
            tabIndex={0}
            autoFocus
          />
        </div>
      </div>
      {inGameDialog && (
        <InGameDialog
          text={inGameDialog[dialogIndex].text}
          color={inGameDialog[dialogIndex].color}
          onComplete={() => {
            if (dialogIndex < inGameDialog.length - 1) {
              setDialogIndex(prev => prev + 1);
            } else {
              setInGameDialog(null);
              setDialogIndex(0);
            }
          }}
        />
      )}

      {/* Password prompt */}
      {passwordPrompt && (
        <div className="absolute inset-0 flex items-center justify-center z-50">
          <div className="dialog-box flex flex-col items-center gap-4" style={{ width: '400px' }}>
            <p className="text-lg">Digite a senha:</p>
            <input
              type="password"
              maxLength={4}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handlePasswordSubmit();
                if (e.key === 'Escape') setPasswordPrompt(null);
              }}
              className="bg-black border-2 border-white text-white text-center text-2xl tracking-[0.5em] w-40 py-2 font-mono focus:outline-none"
              autoFocus
            />
            {passwordError && (
              <p className="text-red-500 text-sm">Senha incorreta.</p>
            )}
            <div className="flex gap-4 text-sm">
              <button
                onClick={handlePasswordSubmit}
                className="border border-white px-4 py-1 hover:bg-white hover:text-black transition-colors"
              >
                Confirmar
              </button>
              <button
                onClick={() => setPasswordPrompt(null)}
                className="border border-white px-4 py-1 hover:bg-white hover:text-black transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile controls */}
      <div className="absolute bottom-4 right-4 md:hidden flex flex-col items-center gap-1">
        <button
          className="w-12 h-12 bg-muted/50 border border-foreground/30 rounded flex items-center justify-center text-foreground text-xl"
          onTouchStart={() => keysRef.current.add('arrowup')}
          onTouchEnd={() => keysRef.current.delete('arrowup')}
        >↑</button>
        <div className="flex gap-1">
          <button
            className="w-12 h-12 bg-muted/50 border border-foreground/30 rounded flex items-center justify-center text-foreground text-xl"
            onTouchStart={() => keysRef.current.add('arrowleft')}
            onTouchEnd={() => keysRef.current.delete('arrowleft')}
          >←</button>
          <button
            className="w-12 h-12 bg-muted/50 border border-foreground/30 rounded flex items-center justify-center text-foreground text-xl"
            onTouchStart={() => keysRef.current.add('e')}
            onTouchEnd={() => keysRef.current.delete('e')}
          >E</button>
          <button
            className="w-12 h-12 bg-muted/50 border border-foreground/30 rounded flex items-center justify-center text-foreground text-xl"
            onTouchStart={() => keysRef.current.add('arrowright')}
            onTouchEnd={() => keysRef.current.delete('arrowright')}
          >→</button>
        </div>
        <button
          className="w-12 h-12 bg-muted/50 border border-foreground/30 rounded flex items-center justify-center text-foreground text-xl"
          onTouchStart={() => keysRef.current.add('arrowdown')}
          onTouchEnd={() => keysRef.current.delete('arrowdown')}
        >↓</button>
      </div>
      </div>
    </div>
  );
};

export default GameCanvas;
