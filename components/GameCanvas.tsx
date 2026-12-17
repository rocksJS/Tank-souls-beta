import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLORS,
  ENEMY_SPEED,
  GRID_HEIGHT,
  GRID_WIDTH,
  LEVELS,
  PLAYER_SPEED,
  SHOOT_COOLDOWN,
  TANK_SIZE,
  TILE_SIZE,
  PLAYER_BULLET_SPEED,
  ENEMY_BULLET_SPEED,
  BULLET_SIZE,
  PLAYER_MAX_HP,
  BOSS_HP,
  BOSS_SIZE,
  BOSS_SPEED,
  BOSS_SHOOT_COOLDOWN,
  BOSS_BULLET_SPEED,
  GLASSCANNON_COOLDOWN,
  GLASSCANNON_SIZE,
  GLASSCANNON_SPEED_FACTOR,
  BOSS_RAGE_SPEED_MULT,
  SALLY_SIZE,
  SALLY_HP,
  SALLY_SPEED,
  SALLY_BULLET_SPEED,
  SALLY_SNAKE_BULLET_SPEED,
  SALLY_LASER_COOLDOWN,
  SALLY_PRE_CHARGE,
  SALLY_CHARGE,
  SALLY_LASER_DURATION,
  SALLY_LASER_WIDTH,
  SALLY_LASER_TRACE_DURATION,
  SALLY_SHOTGUN_BURST_DELAY,
  SALLY_SHOTGUN_BULLET_COUNT,
  SALLY_PETRIFY_DURATION,
  SALLY_PHASE_4_BASE_SPEED,
  SALLY_BACKSTAB_DURATION,
  SALLY_BACKSTAB_COOLDOWN,
  SALLY_AWAKEN_DURATION,
  SALLY_MOON_DISC_SPEED,
  SALLY_MOON_DISC_COOLDOWN,
  SALLY_MOON_DISC_SIZE,
  SALLY_MOON_DISC_BOUNCES,
  BLOODSEEKER_HP,
  BLOODSEEKER_SIZE,
  BLOODSEEKER_BASE_SPEED,
  BLOODSEEKER_MAX_SPEED,
  BLOOD_POOL_DURATION,
  BLOOD_POOL_DROP_RATE,
  BLOODSEEKER_BITE_RANGE,
  BLOODSEEKER_PRE_BITE_DURATION,
  BLOODSEEKER_BITE_DURATION,
  BLOODSEEKER_BITE_COOLDOWN,
  BLOODSEEKER_DRIFT_DURATION,
  BLOODSEEKER_RETREAT_DURATION,
  BLOODSEEKER_HUNT_RADIUS,
  BLOODSEEKER_WIRE_TOLERANCE,
  BLOODSEEKER_RAGE_DURATION,
  BLOODSEEKER_MISSILE_SPEED,
  BLOODSEEKER_BIG_POOL_DURATION,
  BLOODSEEKER_BIG_POOL_COOLDOWN,
  BLOODSEEKER_BIG_POOL_RADIUS,
  BLOODSEEKER_TENTACLE_COUNT,
  BLOODSEEKER_TENTACLE_MAX_LENGTH,
  VENOM_SIZE,
  VENOM_BULLET_SPEED,
  VENOM_BULLET_SIZE,
  VENOM_SHOOT_COOLDOWN,
  VENOM_PHASE2_SHOOT_COOLDOWN,
  VENOM_SPREAD_COUNT,
  VENOM_PHASE2_EXTRA_SHOTS,
  VENOM_SPREAD_STEP,
  VENOM_RING_COUNT,
  VENOM_RING_COOLDOWN,
  VENOM_POOL_DURATION,
  VENOM_POOL_DROP_RATE,
  VENOM_POOL_RADIUS,
  VENOM_PHASE2_SPEED_MULT,
  VENOM_CHAOS_MIN_INTERVAL,
  VENOM_CHAOS_MAX_INTERVAL,
  VENOM_CHAOS_SPEED_MIN,
  VENOM_CHAOS_SPEED_MAX,
  VENOM_CHAOS_DASH_SPEED_MIN,
  VENOM_CHAOS_DASH_SPEED_MAX,
  VENOM_CHAOS_DASH_CHANCE,
  VENOM_CHAOS_AIM_CHANCE,
  VENOM_BLACKHOLE_INTERVAL,
  VENOM_BLACKHOLE_CAPTURE_DURATION,
  VENOM_BLACKHOLE_ORBIT_DURATION,
  VENOM_BLACKHOLE_ORBIT_RADIUS,
  VENOM_BLACKHOLE_ORBIT_SPEED,
  VENOM_BLACKHOLE_LAUNCH_TURN_RATE,
  VENOM_BLACKHOLE_LAUNCH_ARC_OFFSET,
  VENOM_BLACKHOLE_LAUNCH_STAGGER,
  PUDGE_SIZE,
  PUDGE_HP,
  PUDGE_SPEED,
  PUDGE_PHASE2_SPEED_MULT,
  PUDGE_HOOK_COOLDOWN,
  PUDGE_PHASE2_HOOK_COOLDOWN,
  PUDGE_HOOK_WINDUP,
  PUDGE_PHASE2_HOOK_WINDUP,
  PUDGE_HOOK_SPEED,
  PUDGE_HOOK_RETRACT_SPEED,
  PUDGE_HOOK_MAX_LENGTH,
  PUDGE_PHASE2_HOOK_MAX_LENGTH,
  PUDGE_HOOK_HIT_RADIUS,
  PUDGE_HOOK_PULL_DURATION,
  PUDGE_HOOK_INVULN,
  PUDGE_ROT_RADIUS,
  PUDGE_PHASE2_ROT_RADIUS,
  PUDGE_ROT_SLOW_MULT,
  PUDGE_DISMEMBER_RANGE,
  PUDGE_DISMEMBER_RADIUS,
  PUDGE_PHASE2_DISMEMBER_RADIUS,
  PUDGE_DISMEMBER_WINDUP,
  PUDGE_PHASE2_DISMEMBER_WINDUP,
  PUDGE_DISMEMBER_BITE_DURATION,
  PUDGE_DISMEMBER_COOLDOWN,
  PUDGE_PHASE2_DISMEMBER_COOLDOWN,
  PUDGE_DISMEMBER_KNOCKBACK,
  PUDGE_NOVA_COOLDOWN,
  PUDGE_NOVA_BULLET_COUNT,
  PUDGE_NOVA_BULLET_SPEED,
  PUDGE_NOVA_BULLET_SIZE,
} from '../constants';
import { Direction, GameState, Tank, TileType, Bullet, Explosion } from '../types';
import { VENOM, PUDGE } from './bosses/bosses';
import * as ROT from 'rot-js';

// Get random position
const getRandomPos = (w: number, h: number) => [Math.floor(Math.random() * w), Math.floor(Math.random() * h)];
// EMPTY ENTITY BOSS
// template for entity
const ENTITY = {
  x: (GRID_WIDTH / 2) * TILE_SIZE - BOSS_SIZE / 2,
  y: TILE_SIZE * 2, // Starts at landing spot
  width: BOSS_SIZE,
  height: BOSS_SIZE,
  direction: Direction.DOWN,
  speed: BOSS_SPEED,
  id: 'entity', // по id ищется скин (skin find)
  type: 'boss',
  cooldown: 0,
  isDead: false,
  hp: BOSS_HP,
  maxHp: BOSS_HP,
  introState: 'DORMANT', // Waiting for fog clear
  introOffsetY: 0,
  introTimer: 0,
  defenseBuffTimer: 0,
  hitsOnPlayer: 0,
  bulletCollisionCount: 0,
  shotgunCooldown: 0,
};

interface GameCanvasProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  setEnemiesLeft: React.Dispatch<React.SetStateAction<number>>;
  level: number;
  gameSessionId: number;
  endlessGameSessionId: number;
  setEndlessGameSessionId: React.Dispatch<React.SetStateAction<number>>;
  onPlayerDeath: () => void;
  estusUnlocked: boolean;
  estusCharges: number;
  setEstusCharges: React.Dispatch<React.SetStateAction<number>>;
  endlessLevelMapGenerationsCount: number;
  setEndlessLevelMapGenerationsCount: React.Dispatch<React.SetStateAction<number>>;
  infiniteEstus: boolean;
  setPlayerHp: React.Dispatch<React.SetStateAction<number>>;
}

// Color Utility
const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 0, g: 0, b: 0 };
};

const rgbToHex = (r: number, g: number, b: number) => {
  return '#' + ((1 << 24) + (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b)).toString(16).slice(1);
};

const blendColors = (c1: string, c2: string, t: number) => {
  const rgb1 = hexToRgb(c1);
  const rgb2 = hexToRgb(c2);
  const r = rgb1.r + (rgb2.r - rgb1.r) * t;
  const g = rgb1.g + (rgb2.g - rgb1.g) * t;
  const b = rgb1.b + (rgb2.b - rgb1.b) * t;
  return rgbToHex(r, g, b);
};

const SALLY_APPEAR_DURATION = 120; // 2 seconds for portal rise

const GameCanvas: React.FC<GameCanvasProps> = ({
  gameState,
  setGameState,
  setScore,
  setEnemiesLeft,
  level,
  setLevelMap,
  gameSessionId,
  endlessGameSessionId,
  setEndlessGameSessionId,
  onPlayerDeath,
  estusUnlocked,
  estusCharges,
  endlessLevelMapGenerationsCount,
  setEndlessLevelMapGenerationsCount,
  setEstusCharges,
  infiniteEstus,
  setPlayerHp,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Game State Refs
  // Карта
  const mapRef = useRef<TileType[][]>([]);
  const tileHpRef = useRef<number[][]>([]); // Track specific HP for tiles
  const godModeRef = useRef<boolean>(false); // CHEAT: Invincibility

  const spawnXTile = Math.floor(GRID_WIDTH / 2) - 2;
  const spawnX = spawnXTile * TILE_SIZE + (TILE_SIZE - TANK_SIZE) / 2;

  const playerRef = useRef<Tank>({
    x: spawnX,
    y: (GRID_HEIGHT - 1) * TILE_SIZE + (TILE_SIZE - TANK_SIZE) / 2,
    width: TANK_SIZE,
    height: TANK_SIZE,
    direction: Direction.UP,
    speed: PLAYER_SPEED,
    id: 'player',
    type: 'player',
    cooldown: 0,
    isDead: false,
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    invulnerabilityTimer: 0,
  });

  const enemiesRef = useRef<Tank[]>([]);
  const bulletsRef = useRef<Bullet[]>([]);
  const explosionsRef = useRef<Explosion[]>([]);
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const moveKeysRef = useRef<string[]>([]);
  const baseActiveRef = useRef<boolean>(true);
  const enemySpawnTimerRef = useRef<number>(0);
  const enemiesToSpawnRef = useRef<number>(20);
  const bossSpawnedRef = useRef<boolean>(false);
  const bossSpecialTimerRef = useRef<number>(0); // Timer for Glasscannon

  // Endless mode

  const finishTriggeredRef = useRef(false);

  // Chaotic movement refs
  const bossDashTimerRef = useRef<number>(0);
  const bossDashVectorRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Use a ref to track current charges inside the game loop to avoid stale closures,
  // but we also need to update the parent state.
  const estusChargesRef = useRef<number>(estusCharges);

  // Sync ref with prop
  useEffect(() => {
    estusChargesRef.current = estusCharges;
  }, [estusCharges]);

  // Ставим на паузу когда свернул
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setGameState(GameState.MENU);
        console.log('Пауза при сворачивании');

        // audio.pause();
      } else {
        console.log('Вкладка снова активна');
        setGameState(GameState.MENU);
        // Возобновить музыку
        // audio.play();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Helper: Reset Game
  const resetGame = useCallback(() => {
    // Select map
    const levelIndex = Math.max(0, Math.min(level - 1, LEVELS.length - 1));
    const layout = LEVELS[levelIndex];

    // Deep copy the map
    const newMap = JSON.parse(JSON.stringify(layout));

    // Initialize Tile HP Grid
    const newTileHp = Array(GRID_HEIGHT)
      .fill(0)
      .map(() => Array(GRID_WIDTH).fill(0));

    // Explicitly set base and walls ONLY for Level 1
    if (level === 1) {
      // логика менять лвл после инициалиации
    } else if (level === 2) {
      // Level 2 Setup
      setEnemiesLeft(1); // Only JUGG left
    } else if (level === 3) {
      // Level 3 Setup - Sally
      setEnemiesLeft(1); // Only Sally left
    } else if (level === 4) {
      setEnemiesLeft(1); // BLOODSEEKER
    } else if (level >= 5) {
      setEnemiesLeft(1); // BOSS
    }

    // Set HP values based on map
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        if (newMap[y][x] === TileType.STEEL) {
          newTileHp[y][x] = 16;
        } else if (newMap[y][x] === TileType.BRICK) {
          newTileHp[y][x] = 1; // Bricks handle states differently in legacy, but let's init default
        }
      }
    }

    mapRef.current = newMap;
    tileHpRef.current = newTileHp;

    // Recalculate spawn
    const sX = (Math.floor(GRID_WIDTH / 2) - 2) * TILE_SIZE + (TILE_SIZE - TANK_SIZE) / 2;

    playerRef.current = {
      x: sX,
      y: (GRID_HEIGHT - 1) * TILE_SIZE + (TILE_SIZE - TANK_SIZE) / 2,
      width: TANK_SIZE,
      height: TANK_SIZE,
      direction: Direction.UP,
      speed: PLAYER_SPEED,
      id: 'player',
      type: 'player',
      cooldown: 0,
      isDead: false,
      hp: PLAYER_MAX_HP,
      maxHp: PLAYER_MAX_HP,
      invulnerabilityTimer: 0,
    };
    // Sync UI HP
    // Синхронизация HP в сайдбаре
    setPlayerHp(playerRef.current.hp);

    enemiesRef.current = [];
    bulletsRef.current = [];
    explosionsRef.current = [];
    baseActiveRef.current = true;
    enemySpawnTimerRef.current = 0;

    if (level === LEVELS.length) {
      enemiesRef.current.push(ENTITY); // create working empty level
      console.log('Spawned Entity');
      // Враги на пятом уровне. Тут момент создания энтити. То есть, пушим в EnemiesRef loop.
      // Такой же энтити можно использовать в игре.
      // setGameState(GameState.VICTORY) Использовать позже для скрипта возрождения или победы. (checkpoint)
    }
    // Spawning Setup
    if (level === 1) {
      enemiesToSpawnRef.current = 4;
    } else {
      enemiesToSpawnRef.current = 0;
    }

    moveKeysRef.current = [];
    setScore(0);
    bossSpecialTimerRef.current = 0;
    bossDashTimerRef.current = 0;
    bossDashVectorRef.current = { x: 0, y: 0 };

    // Spawn Boss Immediately for Level 2 (DORMANT state)
    if (level === 2) {
      enemiesRef.current.push({
        x: (GRID_WIDTH / 2) * TILE_SIZE - BOSS_SIZE / 2,
        y: TILE_SIZE * 2, // Starts at landing spot
        width: BOSS_SIZE,
        height: BOSS_SIZE,
        direction: Direction.DOWN,
        speed: BOSS_SPEED,
        id: 'JUGG',
        type: 'boss',
        cooldown: 0,
        isDead: false,
        hp: BOSS_HP,
        maxHp: BOSS_HP,
        introState: 'DORMANT', // Waiting for fog clear
        introOffsetY: 0,
        introTimer: 0,
        defenseBuffTimer: 0,
        hitsOnPlayer: 0,
        bulletCollisionCount: 0,
        shotgunCooldown: 0,
      });
      bossSpawnedRef.current = true;
    }
    // Spawn SALLY for Level 3
    else if (level === 3) {
      enemiesRef.current.push({
        x: (GRID_WIDTH / 2) * TILE_SIZE - SALLY_SIZE / 2,
        y: (GRID_HEIGHT / 2) * TILE_SIZE - SALLY_SIZE / 2, // Middle of screen
        width: SALLY_SIZE,
        height: SALLY_SIZE,
        direction: Direction.DOWN,
        speed: SALLY_SPEED,
        id: 'SALLY',
        type: 'boss',
        cooldown: 0,
        isDead: false,
        hp: SALLY_HP,
        maxHp: SALLY_HP,
        introState: 'DORMANT', // Start dormant for intro animation
        introOffsetY: 0,
        introTimer: 0,
        defenseBuffTimer: 0,
        specialState: 'IDLE',
        specialTimer: 0,
        aimAngle: 0,
        phase: 1,
        petrifyTimer: 0,
        stunTimer: 0,
        backstabCooldown: 0,
        snakeFireTimer: 0,
        moonDiscTimer: 0,
      });
      bossSpawnedRef.current = true;
    }
    // Spawn BLOODSEEKER for Level 4
    else if (level === 4) {
      enemiesRef.current.push({
        x: (GRID_WIDTH / 2) * TILE_SIZE - BLOODSEEKER_SIZE / 2,
        y: (GRID_HEIGHT / 2) * TILE_SIZE - BLOODSEEKER_SIZE / 2,
        width: BLOODSEEKER_SIZE,
        height: BLOODSEEKER_SIZE,
        direction: Direction.DOWN,
        speed: BLOODSEEKER_BASE_SPEED,
        id: 'BLOODSEEKER',
        type: 'boss',
        cooldown: 0,
        isDead: false,
        hp: BLOODSEEKER_HP,
        maxHp: BLOODSEEKER_HP,
        introState: 'DORMANT', // Immediate fight
        introOffsetY: 0,
        introTimer: 0,
        bloodDropTimer: 0,
        biteState: 'IDLE',
        biteTimer: 0,
        wireHitTimer: 0,
        wireStayTimer: 0,
        driftVx: 0,
        driftVy: 0,
        driftTimer: 0,
        retreatTimer: 0,
        huntAngle: 0,
        rageTimer: 0,
        chaosTimer: 0,
        bigPoolTimer: 0,
        tentacles: [], // Initialize empty
      });
      bossSpawnedRef.current = true;
    } else if (level === 5) {
      // spawn venom for lvl 5 (fresh copy so restart always resets state)
      enemiesRef.current.push({
        ...VENOM,
        x: (GRID_WIDTH / 2) * TILE_SIZE - VENOM_SIZE / 2,
        y: TILE_SIZE * 2,
        introState: 'DORMANT',
        introTimer: 0,
        cooldown: 60,
        venomPhase: 1,
        venomPoolTimer: 0,
        venomBurstTimer: 0,
        venomMoveTimer: 0,
        venomMoveVx: 0,
        venomMoveVy: 0,
        venomEventTimer: 0,
        venomEventActive: false,
        venomEventElapsed: 0,
      });

      bossSpawnedRef.current = true;
    } else if (level === 6) {
      // spawn Pudge Tank for lvl 6 (fresh copy so restart always resets state)
      enemiesRef.current.push({
        ...PUDGE,
        x: (GRID_WIDTH / 2) * TILE_SIZE - PUDGE_SIZE / 2,
        y: TILE_SIZE * 2,
        width: PUDGE_SIZE,
        height: PUDGE_SIZE,
        speed: PUDGE_SPEED,
        hp: PUDGE_HP,
        maxHp: PUDGE_HP,
        introState: 'DORMANT',
        introTimer: 0,
        pudgePhase: 1,
        pudgeHookState: 'IDLE',
        pudgeHookTimer: 0,
        pudgeHookCooldown: PUDGE_HOOK_COOLDOWN,
        pudgeHookAngle: 0,
        pudgeHookLength: 0,
        pudgeHookHit: false,
        pudgeDismemberState: 'IDLE',
        pudgeDismemberTimer: 0,
        pudgeNovaTimer: 0,
      });

      bossSpawnedRef.current = true;
    } else {
      bossSpawnedRef.current = false;
    }
  }, [setScore, level, setEnemiesLeft, setPlayerHp]);

  useEffect(() => {
    resetGame();
  }, [gameSessionId, endlessGameSessionId, resetGame]);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      const moveCodes = ['ArrowUp', 'KeyW', 'ArrowDown', 'KeyS', 'ArrowLeft', 'KeyA', 'ArrowRight', 'KeyD'];
      if (moveCodes.includes(e.code)) {
        if (!moveKeysRef.current.includes(e.code)) {
          moveKeysRef.current.push(e.code);
        }
      }

      // RESTART LEVEL
      if (e.code === 'KeyR' && gameState === GameState.PLAYING) {
        resetGame();
        return;
      }

      // GOD MODE TOGGLE
      if (e.code === 'KeyJ' && gameState === GameState.PLAYING) {
        godModeRef.current = !godModeRef.current;
        // Visual feedback
        explosionsRef.current.push({
          x: playerRef.current.x + playerRef.current.width / 2,
          y: playerRef.current.y + playerRef.current.height / 2,
          id: Math.random().toString(),
          stage: 20,
          active: true,
          type: 'impact', // Simple pop
        });
        return;
      }

      // Estus Healing Logic (Updated for Infinite Use if Unlocked and Bone Active)
      // Эстус логика
      if (e.code === 'KeyE' && gameState === GameState.PLAYING) {
        console.log(endlessGameSessionId, 'endlessGameSessionId');
        console.log('PLAYER PROPERTIRES ON E', playerRef.current);
        // 5000000$
        //
        // estusChargesRef и estusCharges разные каунтеры, синхронизируются где-то в коде для сайдбара

        // console.log(estusCharges, 'estusCharges in press E');
        // const player = playerRef.current;

        // console.log('hp before heal', playerRef.current.hp);
        console.log('estus charges Ref =>', estusChargesRef.current);

        if (estusChargesRef.current > 0 && estusUnlocked && !playerRef.current.isDead && playerRef.current.hp < 3) {
          setEstusCharges((prev) => prev - 1);

          playerRef.current.hp++;
          setPlayerHp(playerRef.current.hp);

          console.log('estus charges (real) =>', estusChargesRef.current);
        }
        // if (!estusCharges) {
        //   return
        // }

        // if (estusUnlocked && estusCharges > 0) {
        //   setEstusCharges((prev) => prev - 1);

        //   if (!player.isDead && player.hp) {
        //     console.log(player.hp, 'playerHP when press E');
        //     if (infiniteEstus || (estusCharges > 0 && player.hp < 3)) {
        //       player.hp += 1;

        //       if (!infiniteEstus) {
        //       }

        //       setPlayerHp(player.hp);

        // Healing particle
        //       explosionsRef.current.push({
        //         x: player.x,
        //         y: player.y,
        //         id: Math.random().toString(),
        //         stage: 20,
        //         active: true,
        //         type: 'heal',
        //       });
        //     }
        //   }
        // }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
      moveKeysRef.current = moveKeysRef.current.filter((k) => k !== e.code);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [estusUnlocked, gameState, setEstusCharges, endlessLevelMapGenerationsCount, infiniteEstus, setPlayerHp, resetGame]);

  // Utility: AABB Collision
  const checkRectCollision = (
    r1: { x: number; y: number; width: number; height: number },
    r2: { x: number; y: number; width: number; height: number }
  ) => {
    return r1.x < r2.x + r2.width && r1.x + r1.width > r2.x && r1.y < r2.y + r2.height && r1.y + r1.height > r2.y;
  };

  // Utility: Laser Collision Check (Line segment to Circle approximate)
  const checkLaserCollision = (boss: Tank, angle: number, player: Tank, laserWidth: number): boolean => {
    // Laser start point (boss center)
    const bx = boss.x + boss.width / 2;
    const by = boss.y + boss.height / 2;

    // Laser end point (far off screen)
    const length = 1000;
    const lx = bx + Math.cos(angle) * length;
    const ly = by + Math.sin(angle) * length;

    // Player center and radius
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    const radius = player.width / 2;

    // Vector AB (Laser)
    const abx = lx - bx;
    const aby = ly - by;

    // Vector AP (Boss to Player)
    const apx = px - bx;
    const apy = py - by;

    // Project AP onto AB (t = (AP . AB) / (AB . AB))
    const t = (apx * abx + apy * aby) / (abx * abx + aby * aby);

    // Find closest point on line segment
    let closestX, closestY;
    if (t < 0) {
      closestX = bx;
      closestY = by;
    } else if (t > 1) {
      closestX = lx;
      closestY = ly;
    } else {
      closestX = bx + t * abx;
      closestY = by + t * aby;
    }

    // Distance from closest point to player center
    const dx = px - closestX;
    const dy = py - closestY;
    const distSq = dx * dx + dy * dy;

    // Hit if distance is less than sum of radii (laser half-width + player radius)
    const minDist = radius + laserWidth / 2;
    return distSq < minDist * minDist;
  };

  // Utility: Damage Tile
  const damageTile = (x: number, y: number) => {
    if (y >= 0 && y < GRID_HEIGHT && x >= 0 && x < GRID_WIDTH) {
      const tile = mapRef.current[y][x];

      if (tile === TileType.BRICK) {
        mapRef.current[y][x] = TileType.BRICK_DAMAGED;
      } else if (tile === TileType.BRICK_DAMAGED) {
        mapRef.current[y][x] = TileType.BRICK_BROKEN;
      } else if (tile === TileType.BRICK_BROKEN) {
        mapRef.current[y][x] = TileType.EMPTY;
      }
      // Steel is now indestructible, removed damage logic
    }
  };

  const generateNextMap = () => {
    console.log('Next map generated');
    const map = [];
    for (let i = 0; i < GRID_HEIGHT; i++) {
      const row = [];
      for (let j = 0; j < GRID_WIDTH; j++) {
        row.push(Math.floor(Math.random() * 4)); // 0-3
      }
      map.push(row);
    }
    return [
      // Top section (filled cavity)
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 1, 0, 1, 0, 2, 0, 1, 0, 0, 1, 0, 2, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      // Original layout below
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0],
      [0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ];

    // Ха, ха, шучу. Щас я найду какой-то крутой генератор в сети.
  };
  // Utility: Check Map Collision
  const checkMapCollision = (rect: { x: number; y: number; width: number; height: number }, entityType?: 'player' | 'boss' | 'enemy') => {
    const startX = Math.floor(rect.x / TILE_SIZE);
    const endX = Math.floor((rect.x + rect.width - 0.1) / TILE_SIZE);
    const startY = Math.floor(rect.y / TILE_SIZE);
    const endY = Math.floor((rect.y + rect.height - 0.1) / TILE_SIZE);

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        if (y >= 0 && y < GRID_HEIGHT && x >= 0 && x < GRID_WIDTH) {
          const tile = mapRef.current[y][x];

          // Special Case: Boss can walk through WIRE (to take damage)
          if (entityType === 'boss' && tile === TileType.WIRE) {
            continue;
          }

          if (
            tile === TileType.BRICK ||
            tile === TileType.BRICK_DAMAGED ||
            tile === TileType.BRICK_BROKEN ||
            tile === TileType.STEEL ||
            tile === TileType.STEEL_DAMAGED_1 ||
            tile === TileType.STEEL_DAMAGED_2 ||
            tile === TileType.STEEL_DAMAGED_3 ||
            tile === TileType.WATER ||
            tile === TileType.BASE ||
            tile === TileType.WIRE
          ) {
            return true;
          }
        } else {
          return true;
        }
      }
    }
    return false;
  };

  // Check collision for Boss specifically against Wire (for damage)
  const checkBossWireCollision = (boss: Tank): boolean => {
    const startX = Math.floor(boss.x / TILE_SIZE);
    const endX = Math.floor((boss.x + boss.width - 0.1) / TILE_SIZE);
    const startY = Math.floor(boss.y / TILE_SIZE);
    const endY = Math.floor((boss.y + boss.height - 0.1) / TILE_SIZE);

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        if (y >= 0 && y < GRID_HEIGHT && x >= 0 && x < GRID_WIDTH) {
          if (mapRef.current[y][x] === TileType.WIRE) {
            return true;
          }
        }
      }
    }
    return false;
  };

  // Helper to check if player touched wire
  const checkWireDeath = (player: Tank) => {
    // console.log('checkWire');
    if (godModeRef.current) return false;

    const startX = Math.floor(player.x / TILE_SIZE);
    const endX = Math.floor((player.x + player.width - 0.1) / TILE_SIZE);
    const startY = Math.floor(player.y / TILE_SIZE);
    const endY = Math.floor((player.y + player.height - 0.1) / TILE_SIZE);

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        if (y >= 0 && y < GRID_HEIGHT && x >= 0 && x < GRID_WIDTH) {
          if (mapRef.current[y][x] === TileType.WIRE) {
            return true;
          }
        }
      }
    }
    return false;
  };

  const checkFinishTrigger = (player: Tank) => {
    if (godModeRef.current) return false;

    const startX = Math.floor(player.x / TILE_SIZE);
    const endX = Math.floor((player.x + player.width - 0.1) / TILE_SIZE);
    const startY = Math.floor(player.y / TILE_SIZE);
    const endY = Math.floor((player.y + player.height - 0.1) / TILE_SIZE);

    let isOnTrigger = false;

    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        if (y >= 0 && y < GRID_HEIGHT && x >= 0 && x < GRID_WIDTH) {
          if (mapRef.current[y][x] === TileType.ENDLESS_NEXT_LEVEL_BLOCK_TRIGGER) {
            isOnTrigger = true;
          }
        }
      }
    }

    // 🔥 логика "сработать только один раз"
    if (isOnTrigger && !finishTriggeredRef.current) {
      // console.log('prishel na block');
      // спавн карты в эндлесс моде

      // запрос на getNextMap()

      // Генерация карты бесконечного уровня
      const generateEndlessLevel = (width = 26, height = 20): number[][] => {
        const digger = new ROT.Map.Digger(width, height, {
          roomWidth: [3, 7],
          roomHeight: [3, 6],
          corridorLength: [6, 10],
          dugPercentage: 0.45,
        });

        const map: number[][] = Array.from({ length: height }, () => Array(width).fill(TileType.EMPTY));

        // 1. Генерация базы + конвертация
        digger.create((x, y, value) => {
          if (value === 1) {
            // стены
            map[y][x] = Math.random() < 0.25 ? TileType.STEEL : TileType.BRICK;
          } else {
            // пол → добавляем контент
            const r = Math.random();

            if (r < 0.05) map[y][x] = TileType.WIRE;
            else if (r < 0.1) map[y][x] = TileType.WATER;
            else if (r < 0.15) map[y][x] = TileType.GRASS;
            else map[y][x] = TileType.EMPTY;
          }
        });

        // 2. Ставим выход (13)
        // Нужно сделать по рандому или алгоритму тоже.
        const exitX = Math.floor(width / 2);
        const exitY = height - 2;

        map[exitY][exitX] = TileType.ENDLESS_NEXT_LEVEL_BLOCK_TRIGGER;

        // очищаем вокруг выхода
        if (map[exitY - 1]) map[exitY - 1][exitX] = TileType.EMPTY;
        if (map[exitY]) {
          map[exitY][exitX - 1] = TileType.EMPTY;
          map[exitY][exitX + 1] = TileType.EMPTY;
        }

        // 3. Гарантируем границы (чтобы не было дыр)
        for (let x = 0; x < width; x++) {
          map[0][x] = TileType.EMPTY;
          map[height - 1][x] = TileType.EMPTY;
        }

        for (let y = 0; y < height; y++) {
          map[y][0] = TileType.EMPTY;
          map[y][width - 1] = TileType.EMPTY;
        }

        return map;
      };

      const generateEndlessLevel2 = (
        width = 26,
        height = 20,
        level = 1 // для сложности
      ): number[][] => {
        // set seed
        ROT.RNG.setSeed(endlessGameSessionId);

        // setEnd(prev)

        console.log(endlessGameSessionId, 'id on map generate');
        // записать в консту количество генераций.
        const digger = new ROT.Map.Digger(width, height, {
          roomWidth: [4, 8],
          roomHeight: [4, 7],
          corridorLength: [3, 8],
          dugPercentage: 0.5,
        });

        const map: number[][] = Array.from({ length: height }, () => Array(width).fill(TileType.STEEL));

        const floorCells: [number, number][] = [];

        // 1. Генерация карты
        digger.create((x, y, value) => {
          if (value === 0) {
            map[y][x] = TileType.EMPTY;
            floorCells.push([x, y]);
          } else {
            map[y][x] = Math.random() < 0.25 ? TileType.STEEL : TileType.BRICK;
          }
        });

        // 2. Получаем комнаты
        const rooms = digger.getRooms();

        // 🟢 spawn игрока (первая комната)
        const startRoom = rooms[0];
        const [startX, startY] = startRoom.getCenter();

        // 🔴 выход (последняя комната)
        const endRoom = rooms[rooms.length - 1];

        // const [exitX, exitY] = endRoom.getCenter();

        // Рандомная генерация выхода на endless mode карте.

        const [exitX, exitY] = getRandomPos(26, 20);

        console.log(exitX, exitY, 'генерация позиции для выхода', 'X and Y');

        // ставим выход

        // 3. SAFE ZONES (чтобы не заспавнился мусор)
        const safeRadius = 2;

        const isSafe = (x: number, y: number) => Math.abs(x - startX) <= safeRadius && Math.abs(y - startY) <= safeRadius;

        const isNearExit = (x: number, y: number) => Math.abs(x - exitX) <= safeRadius && Math.abs(y - exitY) <= safeRadius;

        // 4. Заполняем карту контентом
        for (const [x, y] of floorCells) {
          if (isSafe(x, y) || isNearExit(x, y)) continue;

          const r = Math.random();

          // scaling сложности
          const difficulty = Math.min(level * 0.02, 0.25);

          if (r < 0.03 + difficulty) {
            map[y][x] = TileType.WIRE;
          } else if (r < 0.08) {
            map[y][x] = TileType.WATER;
          } else if (r < 0.15) {
            map[y][x] = TileType.GRASS;
          }
        }

        // 5. Гарантия границ
        for (let x = 0; x < width; x++) {
          map[0][x] = TileType.EMPTY;
          map[height - 1][x] = TileType.EMPTY;
        }

        for (let y = 0; y < height; y++) {
          map[y][0] = TileType.EMPTY;
          map[y][width - 1] = TileType.EMPTY;
        }

        map[exitY][exitX] = TileType.ENDLESS_NEXT_LEVEL_BLOCK_TRIGGER;

        return map;
      };

      // Тут ставится карта

      mapRef.current = generateEndlessLevel2();

      // console.log(digger, 'digger function когда наехал на блок');
      // mapRef.current = [
      //   // Top section (filled cavity)
      //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 0, 0, 0],
      //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 2, 0, 1, 0, 0, 1, 0, 2, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      //   // Original layout below
      //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 0, 0, 0, 0, 0, 0],
      //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      //   [0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0],
      //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      //   [0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0],
      //   [0, 0, 0, 0, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0],
      //   [0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0],
      //   [0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0],
      //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
      //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      // ];

      finishTriggeredRef.current = true;
      return true;
    }

    // сброс, когда игрок ушёл с блока
    if (!isOnTrigger) {
      finishTriggeredRef.current = false;
    }

    return false;
  };

  // Utility: Bullet Map Collision
  const checkBulletMapCollision = (bullet: Bullet): { hit: boolean; tileX: number; tileY: number } => {
    const centerX = bullet.x + bullet.width / 2;
    const centerY = bullet.y + bullet.height / 2;
    const tileX = Math.floor(centerX / TILE_SIZE);
    const tileY = Math.floor(centerY / TILE_SIZE);

    if (tileY >= 0 && tileY < GRID_HEIGHT && tileX >= 0 && tileX < GRID_WIDTH) {
      const tile = mapRef.current[tileY][tileX];
      if (
        tile === TileType.BRICK ||
        tile === TileType.BRICK_DAMAGED ||
        tile === TileType.BRICK_BROKEN ||
        tile === TileType.STEEL ||
        tile === TileType.STEEL_DAMAGED_1 ||
        tile === TileType.STEEL_DAMAGED_2 ||
        tile === TileType.STEEL_DAMAGED_3 ||
        tile === TileType.WIRE // Wire absorbs bullets
      ) {
        return { hit: true, tileX, tileY };
      }
      if (tile === TileType.BASE) {
        baseActiveRef.current = false;
        return { hit: true, tileX, tileY };
      }
    } else {
      if (centerX < 0 || centerX > CANVAS_WIDTH || centerY < 0 || centerY > CANVAS_HEIGHT) {
        return { hit: true, tileX: -1, tileY: -1 };
      }
    }
    return { hit: false, tileX: -1, tileY: -1 };
  };

  // Check and clear fog on player overlap
  const checkFogOverlap = (player: Tank) => {
    const startX = Math.floor(player.x / TILE_SIZE);
    const endX = Math.floor((player.x + player.width - 0.1) / TILE_SIZE);
    const startY = Math.floor(player.y / TILE_SIZE);
    const endY = Math.floor((player.y + player.height - 0.1) / TILE_SIZE);

    let hitFog = false;

    // First Check: Did we hit any fog tile?
    for (let y = startY; y <= endY; y++) {
      for (let x = startX; x <= endX; x++) {
        if (y >= 0 && y < GRID_HEIGHT && x >= 0 && x < GRID_WIDTH) {
          if (mapRef.current[y][x] === TileType.FOG) {
            hitFog = true;
            break;
          }
        }
      }
      if (hitFog) break;
    }

    // If we hit fog, clear ALL fog tiles on the map
    if (hitFog) {
      for (let y = 0; y < GRID_HEIGHT; y++) {
        for (let x = 0; x < GRID_WIDTH; x++) {
          if (mapRef.current[y][x] === TileType.FOG) {
            mapRef.current[y][x] = TileType.EMPTY;
            // Spawn smoke puff for effect on every cleared tile
            if (Math.random() > 0.7) {
              explosionsRef.current.push({
                x: x * TILE_SIZE + TILE_SIZE / 2,
                y: y * TILE_SIZE + TILE_SIZE / 2,
                id: Math.random().toString(),
                stage: 23,
                active: true,
                type: 'smoke',
              });
            }
          }
        }
      }

      // --- TRIGGER BOSS AWAKENING ---
      const boss = enemiesRef.current.find((e) => e.type === 'boss');
      if (boss && boss.introState === 'DORMANT') {
        if (boss.id === 'SALLY') {
          // Level 3: Immediate Fight
          boss.introState = 'FIGHT';
          // Explosion to announce appearance
          explosionsRef.current.push({
            x: boss.x + boss.width / 2,
            y: boss.y + boss.height / 2,
            id: Math.random().toString(),
            stage: 20,
            active: true,
            type: 'smoke',
          });
        } else {
          // Level 2 (Juggernaut): Immediate appear sequence
          boss.introState = 'APPEARING';
          boss.introTimer = SALLY_APPEAR_DURATION;
        }
      }
    }
  };

  // Update Loop
  const update = useCallback(() => {
    if (gameState !== GameState.PLAYING) return;

    // --- Player Movement ---
    const player = playerRef.current;
    if (!player.isDead) {
      // Decrease invulnerability timer
      if (player.invulnerabilityTimer && player.invulnerabilityTimer > 0) {
        player.invulnerabilityTimer--;
      }

      // Calculate Move Speed (Effect of Big Blood Pool)
      let speedModifier = 1.0;
      // Check if player is inside any active Big Blood Pool
      const px = player.x + player.width / 2;
      const py = player.y + player.height / 2;

      for (const exp of explosionsRef.current) {
        if ((exp as any).type === 'big_blood_pool' && exp.active) {
          const dx = px - exp.x;
          const dy = py - exp.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < BLOODSEEKER_BIG_POOL_RADIUS) {
            speedModifier = 0.75; // 25% Slow
            break;
          }
        }
      }

      // Pudge Rot: slow the player inside the toxic cloud
      const pudgeRot = enemiesRef.current.find((e) => e.id === 'PUDGE' && e.introState === 'FIGHT' && !e.isDead);
      if (pudgeRot) {
        const rotCx = pudgeRot.x + pudgeRot.width / 2;
        const rotCy = pudgeRot.y + pudgeRot.height / 2;
        const rotRadius = pudgeRot.pudgePhase === 2 ? PUDGE_PHASE2_ROT_RADIUS : PUDGE_ROT_RADIUS;
        if (Math.hypot(px - rotCx, py - rotCy) <= rotRadius) {
          speedModifier = Math.min(speedModifier, PUDGE_ROT_SLOW_MULT);
        }
      }

      const moveSpeed = player.speed * speedModifier;
      const isBeingPulled = !!(player.pudgePullTimer && player.pudgePullTimer > 0);

      // --- PUDGE MEAT HOOK: drag the player toward the boss ---
      if (isBeingPulled) {
        const pvx = player.pudgePullVx || 0;
        const pvy = player.pudgePullVy || 0;
        player.pudgePullTimer = (player.pudgePullTimer || 1) - 1;

        const nextPullX = player.x + pvx;
        const nextPullY = player.y + pvy;

        if (checkWireDeath({ ...player, x: nextPullX, y: nextPullY })) {
          player.hp = 0;
          setPlayerHp(0);
          player.isDead = true;
          setGameState(GameState.GAME_OVER);
          onPlayerDeath();
          explosionsRef.current.push({ x: player.x, y: player.y, id: Math.random().toString(), stage: 20, active: true, type: 'impact' });
        } else if (!checkMapCollision({ ...player, x: nextPullX, y: nextPullY }, 'player')) {
          player.x = nextPullX;
          player.y = nextPullY;
          checkFogOverlap(player);
        } else {
          // Blocked by a wall — stop being pulled
          player.pudgePullTimer = 0;
        }

        // Stop when close enough to the boss body
        const pudgeBoss = enemiesRef.current.find((e) => e.id === 'PUDGE' && !e.isDead);
        if (pudgeBoss && (player.pudgePullTimer || 0) > 0) {
          const ddx = pudgeBoss.x + pudgeBoss.width / 2 - (player.x + player.width / 2);
          const ddy = pudgeBoss.y + pudgeBoss.height / 2 - (player.y + player.height / 2);
          if (Math.hypot(ddx, ddy) < pudgeBoss.width / 2 + player.width / 2 + 4) {
            player.pudgePullTimer = 0;
          }
        }
      }

      let dx = 0;
      let dy = 0;
      let moved = false;
      let newDir = player.direction;
      const lastKey = isBeingPulled ? undefined : moveKeysRef.current[moveKeysRef.current.length - 1];

      if (lastKey) {
        if (lastKey === 'ArrowUp' || lastKey === 'KeyW') {
          dy = -moveSpeed;
          newDir = Direction.UP;
          moved = true;
        } else if (lastKey === 'ArrowDown' || lastKey === 'KeyS') {
          dy = moveSpeed;
          newDir = Direction.DOWN;
          moved = true;
        } else if (lastKey === 'ArrowLeft' || lastKey === 'KeyA') {
          dx = -moveSpeed;
          newDir = Direction.LEFT;
          moved = true;
        } else if (lastKey === 'ArrowRight' || lastKey === 'KeyD') {
          dx = moveSpeed;
          newDir = Direction.RIGHT;
          moved = true;
        }
      }

      if (moved) {
        if (player.direction !== newDir) {
          const centerX = player.x + player.width / 2;
          const centerY = player.y + player.height / 2;
          if (newDir === Direction.UP || newDir === Direction.DOWN) {
            const tileCol = Math.floor(centerX / TILE_SIZE);
            const tileCenterX = tileCol * TILE_SIZE + TILE_SIZE / 2;
            if (Math.abs(centerX - tileCenterX) < 10) player.x = tileCenterX - player.width / 2;
          } else {
            const tileRow = Math.floor(centerY / TILE_SIZE);
            const tileCenterY = tileRow * TILE_SIZE + TILE_SIZE / 2;
            if (Math.abs(centerY - tileCenterY) < 10) player.y = tileCenterY - player.height / 2;
          }
          player.direction = newDir;
        }

        const nextX = player.x + dx;
        const nextY = player.y + dy;

        // Чекаем не наступил ли игрок на триггер блок прохождения уровней в эндлесс моде
        // check finish trigger every frame
        if (checkFinishTrigger({ ...player, x: nextX, y: nextY })) {
          // regenerate Endless map
          // Переносим плеера
          playerRef.current.x = 418; // 386 или 418(слева в начале либо справа.)
          playerRef.current.y = 612;

          // generateNextLevel()

          // //setLevelMap()
          // setLevelMap([
          //   // Top section (filled cavity)
          //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 0, 0, 0, 13, 0, 0, 0, 13, 0, 0, 0, 0, 0],
          //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
          //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 2, 0, 1, 0, 0, 1, 0, 2, 0, 1, 0, 1, 0, 1, 0, 1, 0],
          //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
          //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          //   // Original layout below
          //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
          //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
          //   [0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0],
          //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
          //   [0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0],
          //   [0, 0, 0, 0, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0],
          //   [0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0],
          //   [0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 0, 1, 0],
          //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
          //   [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
          //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          //   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          // ]);

          // x
          // 404
          // y
          // :
          // 612
          // регенерировать карту и менять позицию игрока в другое место.
          // generateMap()
          // playerPositioning(x, y)
          console.log(player, 'player properties if we on trigger');
          // player.x = 400;
          // player.y = 700;
        }

        // Check Wire Death
        if (checkWireDeath({ ...player, x: nextX, y: nextY })) {
          // Kill player
          player.hp = 0;
          setPlayerHp(0);
          player.isDead = true;
          setGameState(GameState.GAME_OVER);
          onPlayerDeath();
          explosionsRef.current.push({ x: player.x, y: player.y, id: Math.random().toString(), stage: 20, active: true, type: 'impact' });
        } else if (!checkMapCollision({ ...player, x: nextX, y: nextY }, 'player')) {
          player.x = nextX;
          player.y = nextY;

          // Check Fog Interaction
          checkFogOverlap(player);
        }
      }

      // Shooting
      if (player.cooldown > 0) player.cooldown--;
      if (keysRef.current['Space'] && player.cooldown === 0) {
        bulletsRef.current.push({
          x: player.x + player.width / 2 - BULLET_SIZE / 2,
          y: player.y + player.height / 2 - BULLET_SIZE / 2,
          width: BULLET_SIZE,
          height: BULLET_SIZE,
          direction: player.direction,
          speed: PLAYER_BULLET_SPEED,
          owner: 'player',
          active: true,
          id: Math.random().toString(),
          variant: 'standard',
        });
        player.cooldown = SHOOT_COOLDOWN;
      }
    }

    // --- Enemy Spawning (Standard Levels) ---
    // Очень странная функция. Нужен рефакторинг, это взято из гитхаба чата rocksJS.

    if (level === 1) {
      // Removed level 3 from standard spawning
      enemySpawnTimerRef.current++;
      if (enemySpawnTimerRef.current > 180 && enemiesRef.current.length < 4 && enemiesToSpawnRef.current > 0) {
        enemySpawnTimerRef.current = 0;
        const spawnPoints = [
          { x: 0, y: 0 },
          { x: Math.floor(GRID_WIDTH / 2) * TILE_SIZE, y: 0 },
          { x: (GRID_WIDTH - 1) * TILE_SIZE, y: 0 },
        ];
        const point = spawnPoints[Math.floor(Math.random() * spawnPoints.length)];
        const blocked =
          enemiesRef.current.some((e) => checkRectCollision({ ...e }, { x: point.x, y: point.y, width: TANK_SIZE, height: TANK_SIZE })) ||
          checkRectCollision(player, { x: point.x, y: point.y, width: TANK_SIZE, height: TANK_SIZE });

        if (!blocked) {
          enemiesRef.current.push({
            x: point.x + (TILE_SIZE - TANK_SIZE) / 2,
            y: point.y + (TILE_SIZE - TANK_SIZE) / 2,
            width: TANK_SIZE,
            height: TANK_SIZE,
            direction: Direction.DOWN,
            speed: ENEMY_SPEED,
            id: Math.random().toString(),
            type: 'enemy',
            cooldown: 0,
            isDead: false,
            hp: 1,
            maxHp: 1,
          });
          enemiesToSpawnRef.current--;
        }
      }
    }

    // --- Enemy AI ---
    enemiesRef.current.forEach((enemy) => {
      // Boss Logic
      if (enemy.type === 'boss') {
        // --- BOSS INTRO LOGIC (Level 2 & 3) ---
        if (level === 2 || level === 3 || level === 4 || level === 5 || level === 6) {
          if (enemy.introState === 'DORMANT') {
            // Waiting for fog to clear, logic handled in checkFogOverlap
            return;
          }

          // --- SALLY APPEARING ANIMATION (Level 2 Only uses this, Level 3 skips to Waiting) ---
          if (enemy.introState === 'APPEARING') {
            if (enemy.introTimer && enemy.introTimer > 0) {
              enemy.introTimer--;
            } else {
              enemy.introState = 'AWAKENING';
              enemy.introTimer = SALLY_AWAKEN_DURATION;
            }
            return;
          }

          // --- AWAKENING ANIMATION ---
          if (enemy.introState === 'AWAKENING') {
            if (enemy.introTimer && enemy.introTimer > 0) {
              enemy.introTimer--;
              // Level 3 SALLY AWAKENING (Eye Glow -> Tentacle Move)
              if (enemy.id === 'SALLY') {
                // Phase 1 (0-2s): Eyes glow (Visuals in Draw)
                // Phase 2 (2-4s): Tentacles move (Visuals in Draw)
              }
              // Level 2 JUGGERNAUT AWAKENING

              if (enemy.id === 'JUGGERNAUT') {
                const centerX = enemy.x + enemy.width / 2;
                const centerY = enemy.y + enemy.height / 2;
                if (enemy.introTimer % 3 === 0) {
                  const angle = enemy.introTimer / 5;
                  const radius = 40;
                  const px = centerX + Math.cos(angle) * radius;
                  const py = centerY + Math.sin(angle) * radius;
                  explosionsRef.current.push({
                    x: px,
                    y: py,
                    id: Math.random().toString(),
                    stage: 30, // Life
                    active: true,
                    type: 'boss_aura',
                    vx: (centerX - px) * 0.05, // Suck in
                    vy: (centerY - py) * 0.05,
                  });
                }
                // 2. Glitch Particles (Random squares)
                if (Math.random() > 0.5) {
                  const range = 50;
                  const gx = centerX + (Math.random() - 0.5) * range;
                  const gy = centerY + (Math.random() - 0.5) * range;
                  const colors = ['#00FF00', '#FF00FF', '#00FFFF', '#FFFFFF'];
                  const color = colors[Math.floor(Math.random() * colors.length)];
                  explosionsRef.current.push({
                    x: gx,
                    y: gy,
                    id: Math.random().toString(),
                    stage: 5 + Math.floor(Math.random() * 5),
                    active: true,
                    type: 'glitch',
                    color: color,
                  });
                }
              } else {
                const centerX = enemy.x + enemy.width / 2;
                const centerY = enemy.y + enemy.height / 2;
                if (enemy.introTimer % 3 === 0) {
                  const angle = enemy.introTimer / 5;
                  const radius = 40;
                  const px = centerX + Math.cos(angle) * radius;
                  const py = centerY + Math.sin(angle) * radius;
                  explosionsRef.current.push({
                    x: px,
                    y: py,
                    id: Math.random().toString(),
                    stage: 30, // Life
                    active: true,
                    type: 'boss_aura',
                    vx: (centerX - px) * 0.05, // Suck in
                    vy: (centerY - py) * 0.05,
                  });
                }
                // 2. Glitch Particles (Random squares)
                if (Math.random() > 0.5) {
                  const range = 50;
                  const gx = centerX + (Math.random() - 0.5) * range;
                  const gy = centerY + (Math.random() - 0.5) * range;
                  const colors = ['#00FF00', '#FF00FF', '#00FFFF', '#FFFFFF'];
                  const color = colors[Math.floor(Math.random() * colors.length)];
                  explosionsRef.current.push({
                    x: gx,
                    y: gy,
                    id: Math.random().toString(),
                    stage: 5 + Math.floor(Math.random() * 5),
                    active: true,
                    type: 'glitch',
                    color: color,
                  });
                }
              }
            } else {
              // Start Fight
              enemy.introState = 'FIGHT';
              // Impact explosion on start
              explosionsRef.current.push({
                x: enemy.x + enemy.width / 2,
                y: enemy.y + enemy.height / 2,
                id: Math.random().toString(),
                stage: 20,
                active: true,
                type: 'impact',
              });
            }
            return;
          }
        }
        // --- END BOSS INTRO ---

        // --- BLOODSEEKER LOGIC (Level 4) ---
        if (enemy.id === 'BLOODSEEKER') {
          if (!player.isDead) {
            const centerX = enemy.x + enemy.width / 2;
            const centerY = enemy.y + enemy.height / 2;
            const pCenterX = player.x + player.width / 2;
            const pCenterY = player.y + player.height / 2;

            // PASSIVE POOL DROPPING
            enemy.bloodDropTimer = (enemy.bloodDropTimer || 0) + 1;
            if (enemy.bloodDropTimer > BLOOD_POOL_DROP_RATE) {
              enemy.bloodDropTimer = 0;
              if (Math.random() < 0.2) {
                // 20% chance every rate tick to drop pool if moving
                explosionsRef.current.push({
                  x: centerX,
                  y: centerY,
                  id: Math.random().toString(),
                  stage: BLOOD_POOL_DURATION,
                  active: true,
                  type: 'blood_pool',
                });
              }
            }

            // PHASE 2 LOGIC (HP < 50%)
            const hpPercent = enemy.hp / enemy.maxHp;
            const isPhase2 = hpPercent < 0.5;

            if (isPhase2) {
              // 1. BIG BLOOD POOL
              if (enemy.bigPoolTimer === undefined) enemy.bigPoolTimer = 0;

              if (enemy.bigPoolTimer <= 0) {
                // Cast Big Pool
                explosionsRef.current.push({
                  x: pCenterX, // Center on player
                  y: pCenterY,
                  id: Math.random().toString(),
                  stage: BLOODSEEKER_BIG_POOL_DURATION,
                  active: true,
                  type: 'big_blood_pool',
                });
                enemy.bigPoolTimer = BLOODSEEKER_BIG_POOL_COOLDOWN;
                // Visual cue for casting
                explosionsRef.current.push({
                  x: centerX,
                  y: centerY,
                  id: Math.random().toString(),
                  stage: 20,
                  active: true,
                  type: 'boss_aura',
                });
              } else {
                enemy.bigPoolTimer--;
              }

              // 2. TENTACLES
              if (!enemy.tentacles) enemy.tentacles = [];

              // Initialize tentacles if needed
              if (enemy.tentacles.length === 0) {
                for (let i = 0; i < BLOODSEEKER_TENTACLE_COUNT; i++) {
                  enemy.tentacles.push({
                    angle: ((Math.PI * 2) / BLOODSEEKER_TENTACLE_COUNT) * i,
                    targetAngle: 0,
                    length: 0,
                    maxLength: BLOODSEEKER_TENTACLE_MAX_LENGTH,
                    wigglePhase: Math.random() * Math.PI * 2,
                  });
                }
              }

              // Update Tentacles
              enemy.tentacles.forEach((tentacle) => {
                // Calculate angle to player
                const angleToPlayer = Math.atan2(pCenterY - centerY, pCenterX - centerX);
                // Bias tentacle towards player slightly + random wander
                // Lerp angle
                let diff = angleToPlayer - tentacle.angle;
                while (diff < -Math.PI) diff += Math.PI * 2;
                while (diff > Math.PI) diff -= Math.PI * 2;

                tentacle.angle += diff * 0.05; // Slow turn to player
                tentacle.wigglePhase += 0.1;
                const wiggle = Math.sin(tentacle.wigglePhase) * 0.5;

                // Pulse length
                const targetLen = tentacle.maxLength * (0.8 + Math.sin(tentacle.wigglePhase * 0.5) * 0.2);
                tentacle.length += (targetLen - tentacle.length) * 0.1;

                // Collision Check (Tip of tentacle)
                const tipX = centerX + Math.cos(tentacle.angle + wiggle) * tentacle.length;
                const tipY = centerY + Math.sin(tentacle.angle + wiggle) * tentacle.length;

                // Check distance to player center
                const dist = Math.sqrt((tipX - pCenterX) ** 2 + (tipY - pCenterY) ** 2);
                if (dist < player.width) {
                  // Hit
                  if (!godModeRef.current && (!player.invulnerabilityTimer || player.invulnerabilityTimer <= 0)) {
                    player.hp -= 1;
                    setPlayerHp(player.hp);
                    player.invulnerabilityTimer = 30;
                    explosionsRef.current.push({
                      x: player.x,
                      y: player.y,
                      id: Math.random().toString(),
                      stage: 10,
                      active: true,
                      type: 'impact',
                    });
                    if (player.hp <= 0) {
                      player.isDead = true;
                      setGameState(GameState.GAME_OVER);
                      onPlayerDeath();
                    }
                  }
                }
              });
            }

            // WIRE DAMAGE LOGIC & TOLERANCE
            if (enemy.wireHitTimer && enemy.wireHitTimer > 0) {
              enemy.wireHitTimer--;
            }

            if (checkBossWireCollision(enemy)) {
              // Take damage logic
              if (!enemy.wireHitTimer) {
                enemy.hp -= 1;
                enemy.wireHitTimer = 30; // 0.5s invulnerability
                explosionsRef.current.push({
                  x: centerX,
                  y: centerY,
                  id: Math.random().toString(),
                  stage: 5,
                  active: true,
                  type: 'impact',
                });
                if (enemy.hp <= 0) {
                  enemy.isDead = true;
                  setScore((prev) => prev + 2000);
                  setGameState(GameState.VICTORY);
                }
              }

              // Tolerance / Rage Logic
              enemy.wireStayTimer = (enemy.wireStayTimer || 0) + 1;

              // If stays too long, trigger Rage Buff
              if (enemy.wireStayTimer > BLOODSEEKER_WIRE_TOLERANCE) {
                enemy.rageTimer = BLOODSEEKER_RAGE_DURATION;
                enemy.wireStayTimer = 0; // Reset

                // Visual cue for buff activation
                explosionsRef.current.push({
                  x: centerX,
                  y: centerY,
                  id: Math.random().toString(),
                  stage: 30,
                  active: true,
                  type: 'boss_aura',
                });

                // Spawn Projectiles Ring
                const ringCount = 12;
                for (let i = 0; i < ringCount; i++) {
                  const angle = ((Math.PI * 2) / ringCount) * i;
                  bulletsRef.current.push({
                    x: centerX,
                    y: centerY,
                    width: BULLET_SIZE,
                    height: BULLET_SIZE,
                    direction: Direction.DOWN,
                    speed: PLAYER_BULLET_SPEED,
                    owner: 'boss',
                    active: true,
                    id: Math.random().toString(),
                    vx: Math.cos(angle) * PLAYER_BULLET_SPEED,
                    vy: Math.sin(angle) * PLAYER_BULLET_SPEED,
                    variant: 'red_snake',
                  });
                }
              }
            } else {
              // Not in wire, reset tolerance timer
              enemy.wireStayTimer = 0;
            }

            // RAGE BUFF LOGIC
            let currentSpeed = 0;
            // 1. Calculate Base Speed based on HP
            const missingHpPercent = 1.0 - hpPercent;
            const baseSpeed = BLOODSEEKER_BASE_SPEED + (BLOODSEEKER_MAX_SPEED - BLOODSEEKER_BASE_SPEED) * missingHpPercent;

            if (enemy.rageTimer && enemy.rageTimer > 0) {
              enemy.rageTimer--;
              currentSpeed = baseSpeed * 2.0; // 2x Speed
              // Visual effect
              if (enemy.rageTimer % 5 === 0) {
                explosionsRef.current.push({
                  x: centerX,
                  y: centerY,
                  id: Math.random().toString(),
                  stage: 10,
                  active: true,
                  type: 'saliva',
                });
              }
            } else {
              currentSpeed = baseSpeed * 0.8; // Normal hunting speed
            }

            // STATE MACHINE: ATTACK LOGIC
            if (!enemy.biteState) enemy.biteState = 'IDLE';

            // COOLDOWN
            if (enemy.biteState === 'COOLDOWN') {
              enemy.biteTimer = (enemy.biteTimer || 0) - 1;
              if (enemy.biteTimer <= 0) {
                enemy.biteState = 'IDLE';
              }
            }

            // IDLE (HUNTING/CIRCLING + CAUTION)
            if (enemy.biteState === 'IDLE') {
              const dist = Math.sqrt(Math.pow(centerX - pCenterX, 2) + Math.pow(centerY - pCenterY, 2));

              // Attack Trigger
              if (dist < BLOODSEEKER_BITE_RANGE) {
                enemy.biteState = 'PRE_BITE';
                enemy.biteTimer = BLOODSEEKER_PRE_BITE_DURATION;
                // Reset Drift for attack stability
                enemy.driftTimer = 0;
              } else {
                // HUNTING MOVEMENT

                // 1. Calculate Base Movement Vector (Psychopath/Chaotic)
                if (!enemy.chaosTimer) enemy.chaosTimer = 0;
                enemy.chaosTimer--;
                if (enemy.chaosTimer <= 0) {
                  enemy.chaosTimer = 10 + Math.random() * 20;
                  const angleToPlayer = Math.atan2(pCenterY - centerY, pCenterX - centerX);
                  const randomOffset = (Math.random() - 0.5) * (Math.PI / 1.5);
                  enemy.huntAngle = angleToPlayer + randomOffset;
                }

                let moveAngle = enemy.huntAngle || 0;
                let moveDx = Math.cos(moveAngle) * currentSpeed;
                let moveDy = Math.sin(moveAngle) * currentSpeed;

                // 2. CAUTION LOGIC (Phase 2 Only)
                if (isPhase2) {
                  // A. Avoid WIRE tiles
                  // Scan 5x5 grid around boss center
                  const tileX = Math.floor(centerX / TILE_SIZE);
                  const tileY = Math.floor(centerY / TILE_SIZE);
                  let repulseX = 0;
                  let repulseY = 0;

                  for (let ry = -2; ry <= 2; ry++) {
                    for (let rx = -2; rx <= 2; rx++) {
                      const ty = tileY + ry;
                      const tx = tileX + rx;
                      if (ty >= 0 && ty < GRID_HEIGHT && tx >= 0 && tx < GRID_WIDTH) {
                        if (mapRef.current[ty][tx] === TileType.WIRE) {
                          // Vector from wire center to boss
                          const wx = tx * TILE_SIZE + TILE_SIZE / 2;
                          const wy = ty * TILE_SIZE + TILE_SIZE / 2;
                          const dx = centerX - wx;
                          const dy = centerY - wy;
                          const distSq = dx * dx + dy * dy;
                          if (distSq < 10000 && distSq > 0) {
                            // Within range
                            const force = 2000 / distSq; // Inverse square law
                            repulseX += dx * force;
                            repulseY += dy * force;
                          }
                        }
                      }
                    }
                  }

                  // B. Avoid Player if too close (Caution)
                  if (dist < 120) {
                    const pdx = centerX - pCenterX;
                    const pdy = centerY - pCenterY;
                    repulseX += pdx * 0.05;
                    repulseY += pdy * 0.05;
                  }

                  // Blend Repulsion into Movement
                  moveDx += repulseX;
                  moveDy += repulseY;

                  // Cap speed
                  const totalSpeed = Math.sqrt(moveDx * moveDx + moveDy * moveDy);
                  if (totalSpeed > currentSpeed) {
                    const scale = currentSpeed / totalSpeed;
                    moveDx *= scale;
                    moveDy *= scale;
                  }
                }

                // Apply movement with collision check
                // Remove 'boss' flag to respect WIRE as solid during hunting/caution
                let moved = false;

                // Check X
                if (!checkMapCollision({ ...enemy, x: enemy.x + moveDx })) {
                  enemy.x += moveDx;
                  moved = true;
                } else {
                  moveDx = 0;
                }

                // Check Y
                if (!checkMapCollision({ ...enemy, y: enemy.y + moveDy })) {
                  enemy.y += moveDy;
                  moved = true;
                } else {
                  moveDy = 0;
                }

                if (moved) {
                  // Update visual direction based on primary movement axis
                  if (Math.abs(moveDx) > Math.abs(moveDy)) {
                    enemy.direction = moveDx > 0 ? Direction.RIGHT : Direction.LEFT;
                  } else {
                    enemy.direction = moveDy > 0 ? Direction.DOWN : Direction.UP;
                  }
                }
              }
            }

            // PRE_BITE (SHAKING & ALIGNING)
            if (enemy.biteState === 'PRE_BITE') {
              enemy.biteTimer = (enemy.biteTimer || 0) - 1;

              // Face the player
              const angle = Math.atan2(pCenterY - centerY, pCenterX - centerX);
              const cos = Math.cos(angle);
              const sin = Math.sin(angle);

              if (Math.abs(cos) > Math.abs(sin)) {
                enemy.direction = cos > 0 ? Direction.RIGHT : Direction.LEFT;
              } else {
                enemy.direction = sin > 0 ? Direction.DOWN : Direction.UP;
              }

              // Align to Player Axis Logic (To prevent missing stationary player)
              // If facing Horizontal (Left/Right), align Y
              const alignSpeed = 1.0;
              if (enemy.direction === Direction.LEFT || enemy.direction === Direction.RIGHT) {
                if (Math.abs(centerY - pCenterY) > 2) {
                  const alignDy = pCenterY > centerY ? alignSpeed : -alignSpeed;
                  if (!checkMapCollision({ ...enemy, y: enemy.y + alignDy }, 'boss')) {
                    enemy.y += alignDy;
                  }
                }
              }
              // If facing Vertical (Up/Down), align X
              else {
                if (Math.abs(centerX - pCenterX) > 2) {
                  const alignDx = pCenterX > centerX ? alignSpeed : -alignSpeed;
                  if (!checkMapCollision({ ...enemy, x: enemy.x + alignDx }, 'boss')) {
                    enemy.x += alignDx;
                  }
                }
              }

              if (enemy.biteTimer <= 0) {
                enemy.biteState = 'BITING';
                enemy.biteTimer = BLOODSEEKER_BITE_DURATION;
                // INERTIA SETUP: Start fast dash
                const dashSpeed = 9.0;
                if (enemy.direction === Direction.UP) {
                  enemy.driftVx = 0;
                  enemy.driftVy = -dashSpeed;
                } else if (enemy.direction === Direction.DOWN) {
                  enemy.driftVx = 0;
                  enemy.driftVy = dashSpeed;
                } else if (enemy.direction === Direction.LEFT) {
                  enemy.driftVx = -dashSpeed;
                  enemy.driftVy = 0;
                } else if (enemy.direction === Direction.RIGHT) {
                  enemy.driftVx = dashSpeed;
                  enemy.driftVy = 0;
                }
              }
            }

            // BITING (LUNGE)
            else if (enemy.biteState === 'BITING') {
              // Lunge forward fast - USE DRIFT VECTOR for direction
              const dx = enemy.driftVx || 0;
              const dy = enemy.driftVy || 0;

              // INERTIA LOGIC: use 'boss' type to IGNORE wire/hazards and keep moving (potentially taking damage)
              // This allows the boss to be baited into wire.
              if (!checkMapCollision({ ...enemy, x: enemy.x + dx, y: enemy.y + dy }, 'boss')) {
                enemy.x += dx;
                enemy.y += dy;
              } else {
                // Hit wall? Stop bite state early, move to recovery
                enemy.biteTimer = 0;
              }

              // Spawn Particles (Saliva/Rage)
              if (enemy.biteTimer && enemy.biteTimer % 4 === 0) {
                const px = centerX + (Math.random() - 0.5) * 20;
                const py = centerY + (Math.random() - 0.5) * 20;
                explosionsRef.current.push({
                  x: px,
                  y: py,
                  id: Math.random().toString(),
                  stage: 15,
                  active: true,
                  type: 'saliva', // new type
                  vx: Math.random() - 0.5,
                  vy: Math.random() - 0.5,
                });
              }

              enemy.biteTimer = (enemy.biteTimer || 0) - 1;
              if (enemy.biteTimer <= 0) {
                // Transition to RECOVERY (Slide) instead of direct retreat
                enemy.biteState = 'RECOVERY';
                // Reuse retreat timer as recovery timer
                enemy.retreatTimer = 15; // Slide for 15 frames
              }
            }

            // RECOVERY (INERTIA SLIDE)
            else if (enemy.biteState === 'RECOVERY') {
              if (enemy.retreatTimer && enemy.retreatTimer > 0) {
                enemy.retreatTimer--;

                // Apply friction
                const friction = 0.85;
                enemy.driftVx = (enemy.driftVx || 0) * friction;
                enemy.driftVy = (enemy.driftVy || 0) * friction;

                const dx = enemy.driftVx;
                const dy = enemy.driftVy;

                // Keep moving if significant speed
                if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
                  // Still ignore wire, but respect walls
                  if (!checkMapCollision({ ...enemy, x: enemy.x + dx, y: enemy.y + dy }, 'boss')) {
                    enemy.x += dx;
                    enemy.y += dy;
                  }
                }
              } else {
                // Slide done, now retreat
                enemy.biteState = 'RETREAT';
                enemy.retreatTimer = BLOODSEEKER_RETREAT_DURATION;
              }
            }

            // RETREAT (BACK AWAY)
            else if (enemy.biteState === 'RETREAT') {
              enemy.retreatTimer = (enemy.retreatTimer || 0) - 1;

              // Move away from player
              const angleAway = Math.atan2(centerY - pCenterY, centerX - pCenterX);
              const retreatSpeed = 2.5;
              const dx = Math.cos(angleAway) * retreatSpeed;
              const dy = Math.sin(angleAway) * retreatSpeed;

              let moved = false;
              // Use 'boss' type to ignore wire damage during urgent retreat
              if (!checkMapCollision({ ...enemy, x: enemy.x + dx }, 'boss')) {
                enemy.x += dx;
                moved = true;
              }
              if (!checkMapCollision({ ...enemy, y: enemy.y + dy }, 'boss')) {
                enemy.y += dy;
                moved = true;
              }

              // Apply slide inertia logic from earlier (if moved)
              if (moved) {
                if (Math.abs(dx) > Math.abs(dy)) {
                  enemy.driftVx = dx;
                  enemy.driftVy = 0;
                } else {
                  enemy.driftVx = 0;
                  enemy.driftVy = dy;
                }
                enemy.driftTimer = BLOODSEEKER_DRIFT_DURATION;
              }

              if (enemy.retreatTimer <= 0) {
                enemy.biteState = 'COOLDOWN';
                enemy.biteTimer = BLOODSEEKER_BITE_COOLDOWN;
              }
            }

            // INERTIA (SLIDING - GENERAL)
            // Only apply drift if not attacking
            if (enemy.biteState !== 'PRE_BITE' && enemy.biteState !== 'BITING' && enemy.biteState !== 'RECOVERY') {
              if (enemy.driftTimer && enemy.driftTimer > 0) {
                enemy.driftTimer--;
                const ratio = enemy.driftTimer / BLOODSEEKER_DRIFT_DURATION;
                const slideX = (enemy.driftVx || 0) * ratio;
                const slideY = (enemy.driftVy || 0) * ratio;

                // Use 'boss' type to avoid getting stuck on wire during drift
                if (!checkMapCollision({ ...enemy, x: enemy.x + slideX, y: enemy.y + slideY }, 'boss')) {
                  enemy.x += slideX;
                  enemy.y += slideY;
                }
              }
            }
          }

          // Melee Collision with Player handled in generic boss section
          // NO SHOOTING for Bloodseeker
          return;
        }
        // --- END BLOODSEEKER ---

        // SALLY SPECIALS: FIRE AURA & LASER & MOON DISCS
        if (enemy.id === 'SALLY' && !enemy.isDead) {
          // IMPORTANT: Block ALL Action if not in FIGHT mode
          if (enemy.introState !== 'FIGHT') return;

          // BACKSTAB & STUN LOGIC
          if (enemy.backstabCooldown && enemy.backstabCooldown > 0) enemy.backstabCooldown--;

          // Check if player is behind Sally to trigger Petrify Stun
          if (
            !player.isDead &&
            enemy.phase !== 4 &&
            (!enemy.stunTimer || enemy.stunTimer <= 0) &&
            (!enemy.backstabCooldown || enemy.backstabCooldown <= 0)
          ) {
            let isBehind = false;
            const bx = enemy.x + enemy.width / 2;
            const by = enemy.y + enemy.height / 2;
            const px = player.x + player.width / 2;
            const py = player.y + player.height / 2;

            // Simple "Behind" check based on facing direction
            if (enemy.direction === Direction.DOWN) {
              if (py < by - 10 && Math.abs(px - bx) < enemy.width) isBehind = true;
            } else if (enemy.direction === Direction.UP) {
              if (py > by + 10 && Math.abs(px - bx) < enemy.width) isBehind = true;
            } else if (enemy.direction === Direction.LEFT) {
              if (px > bx + 10 && Math.abs(py - by) < enemy.height) isBehind = true;
            } else if (enemy.direction === Direction.RIGHT) {
              if (px < bx - 10 && Math.abs(py - by) < enemy.height) isBehind = true;
            }

            // Trigger Stun if very close behind
            if (isBehind) {
              const dist = Math.sqrt((px - bx) * (px - bx) + (py - by) * (py - by));
              if (dist < enemy.width * 1.5) {
                // Close range
                enemy.stunTimer = SALLY_BACKSTAB_DURATION;
                enemy.backstabCooldown = SALLY_BACKSTAB_COOLDOWN;
                explosionsRef.current.push({
                  x: enemy.x,
                  y: enemy.y,
                  id: Math.random().toString(),
                  stage: 20,
                  active: true,
                  type: 'smoke',
                }); // Stone dust
              }
            }
          }

          if (enemy.stunTimer && enemy.stunTimer > 0) {
            enemy.stunTimer--;
            // STUNNED STATE - DO NOTHING
            return;
          }

          // SNAKE TURRETS LOGIC (Every second, small chance to fire red bullet)
          // 60 checks per second (approx)
          if (enemy.phase !== 2 && enemy.introState === 'FIGHT') {
            // Not while petrified/phase 2
            // Every 60 frames, run chance
            enemy.snakeFireTimer = (enemy.snakeFireTimer || 0) + 1;
            if (enemy.snakeFireTimer >= 60) {
              enemy.snakeFireTimer = 0;
              const numSnakes = 12;
              const chance = 0.01; // 1%

              // Loop through hairs
              for (let i = 0; i < numSnakes; i++) {
                if (Math.random() < chance) {
                  // Fire Red Bullet
                  const radius = enemy.width / 2;
                  const baseAngle = Math.PI / 2 + (Math.PI / (numSnakes - 1)) * i;

                  // Approximate snake head position
                  let rotation = 0;
                  if (enemy.specialState && enemy.specialState !== 'IDLE' && enemy.aimAngle !== undefined) rotation = enemy.aimAngle;
                  else if (enemy.phase === 4 && enemy.vx && enemy.vy) rotation = Math.atan2(enemy.vy, enemy.vx);
                  else {
                    if (enemy.direction === Direction.RIGHT) rotation = 0;
                    else if (enemy.direction === Direction.DOWN) rotation = Math.PI / 2;
                    else if (enemy.direction === Direction.LEFT) rotation = Math.PI;
                    else if (enemy.direction === Direction.UP) rotation = -Math.PI / 2;
                  }

                  const angle = rotation + baseAngle;
                  const sx = enemy.x + enemy.width / 2 + Math.cos(angle) * radius * 1.2;
                  const sy = enemy.y + enemy.height / 2 + Math.sin(angle) * radius * 1.2;

                  // Aim at player
                  const px = player.x + player.width / 2;
                  const py = player.y + player.height / 2;
                  const fireAngle = Math.atan2(py - sy, px - sx);

                  bulletsRef.current.push({
                    x: sx,
                    y: sy,
                    width: BULLET_SIZE * 1.5,
                    height: BULLET_SIZE * 1.5,
                    direction: Direction.DOWN, // N/A
                    speed: SALLY_SNAKE_BULLET_SPEED,
                    owner: 'boss',
                    active: true,
                    id: Math.random().toString(),
                    vx: Math.cos(fireAngle) * SALLY_SNAKE_BULLET_SPEED,
                    vy: Math.sin(fireAngle) * SALLY_SNAKE_BULLET_SPEED,
                    variant: 'red_snake',
                  });
                }
              }
            }
          }

          // --- SALLY PHASE LOGIC ---
          const hpPercent = enemy.hp / enemy.maxHp;
          if (!enemy.phase) enemy.phase = 1;

          // Check Phase Transitions
          if (hpPercent <= 0.25 && enemy.phase < 4) {
            enemy.phase = 4;
            // Init Phase 4 Physics (Arc/Bounce)
            const angle = Math.random() * Math.PI * 2;
            enemy.vx = Math.cos(angle) * SALLY_PHASE_4_BASE_SPEED;
            enemy.vy = Math.sin(angle) * SALLY_PHASE_4_BASE_SPEED;
            enemy.specialState = 'IDLE';
            explosionsRef.current.push({ x: enemy.x, y: enemy.y, id: Math.random().toString(), stage: 30, active: true, type: 'impact' });
          } else if (hpPercent <= 0.5 && enemy.phase < 3) {
            enemy.phase = 3;
            explosionsRef.current.push({
              x: enemy.x,
              y: enemy.y,
              id: Math.random().toString(),
              stage: 20,
              active: true,
              type: 'glitch',
              color: '#FF0000',
            });
          } else if (hpPercent <= 0.75 && enemy.phase < 2) {
            enemy.phase = 2;
            // Phase 2 Start: Stone smoke
            explosionsRef.current.push({ x: enemy.x, y: enemy.y, id: Math.random().toString(), stage: 30, active: true, type: 'smoke' });
          }

          // Emit Fire Particles (except in Phase 2)
          if (enemy.phase !== 2 && Math.random() > 0.3 && enemy.introState === 'FIGHT') {
            const cx = enemy.x + enemy.width / 2;
            const cy = enemy.y + enemy.height / 2;
            const angle = Math.random() * Math.PI * 2;
            const dist = enemy.width / 1.5; // Orbit
            const type = enemy.phase === 4 ? 'glitch' : 'fire'; // Glitch in Phase 4

            explosionsRef.current.push({
              x: cx + Math.cos(angle) * dist,
              y: cy + Math.sin(angle) * dist,
              id: Math.random().toString(),
              stage: 20 + Math.floor(Math.random() * 10),
              active: true,
              type: type as any,
              vx: (Math.random() - 0.5) * 0.5,
              vy: -1 - Math.random(), // Float up
            });
          }

          // --- SALLY PHASE 4: MADNESS & EATING ---
          if (enemy.phase === 4 && enemy.introState === 'FIGHT') {
            // (Logic same as previous Phase 4 implementation)
            const vx = enemy.vx || 0;
            const vy = enemy.vy || 0;
            let nextX = enemy.x + vx;
            let nextY = enemy.y + vy;
            const accelerate = 1.05;
            const maxSpeed = SALLY_PHASE_4_BASE_SPEED * 2.5;

            let bounced = false;
            if (nextX < 0 || nextX + enemy.width > CANVAS_WIDTH || checkMapCollision({ ...enemy, x: nextX, y: enemy.y })) {
              enemy.vx = -vx * accelerate;
              if (Math.abs(enemy.vx) > maxSpeed) enemy.vx = Math.sign(enemy.vx) * maxSpeed;
              nextX = enemy.x + enemy.vx;
              bounced = true;
            } else {
              enemy.x = nextX;
            }

            if (nextY < 0 || nextY + enemy.height > CANVAS_HEIGHT || checkMapCollision({ ...enemy, x: enemy.x, y: nextY })) {
              enemy.vy = -vy * accelerate;
              if (Math.abs(enemy.vy) > maxSpeed) enemy.vy = Math.sign(enemy.vy) * maxSpeed;
              nextY = enemy.y + enemy.vy;
              bounced = true;
            } else {
              enemy.y = nextY;
            }

            if (bounced) {
              explosionsRef.current.push({
                x: enemy.x + enemy.width / 2,
                y: enemy.y + enemy.height / 2,
                id: Math.random().toString(),
                stage: 10,
                active: true,
                type: 'impact',
              });
            }

            if (!player.isDead) {
              const ex = enemy.x + enemy.width / 2;
              const ey = enemy.y + enemy.height / 2;
              const px = player.x + player.width / 2;
              const py = player.y + player.height / 2;

              const angleToPlayer = Math.atan2(py - ey, px - ex);
              const steerStrength = 0.15;

              if (enemy.vx !== undefined && enemy.vy !== undefined) {
                enemy.vx += Math.cos(angleToPlayer) * steerStrength;
                enemy.vy += Math.sin(angleToPlayer) * steerStrength;
              }

              // BOSS VS PLAYER COLLISION
              if (checkRectCollision(enemy, player)) {
                if (godModeRef.current) {
                  // God Mode: No damage
                } else if (player.invulnerabilityTimer && player.invulnerabilityTimer > 0) {
                  // Hit during invulnerability: do nothing
                } else {
                  player.hp = 0;
                  setPlayerHp(0); // Sync UI
                  player.isDead = true;
                  setGameState(GameState.GAME_OVER);
                  onPlayerDeath();
                  explosionsRef.current.push({
                    x: player.x,
                    y: player.y,
                    id: Math.random().toString(),
                    stage: 20,
                    active: true,
                    type: 'impact',
                  });
                }
              }
            }
            return;
          }

          // --- SALLY PHASE 1, 2, 3: MOVEMENT & ATTACKS ---
          if (enemy.introState === 'FIGHT') {
            // Special State Reset if entering Phase 2 (to stop laser)
            if (enemy.phase === 2 && enemy.specialState !== 'IDLE') {
              enemy.specialState = 'IDLE';
              enemy.specialTimer = 0;
            }

            // --- MOVEMENT LOGIC ---
            if (!player.isDead) {
              // PHASE 3: MIRRORED
              if (enemy.phase === 3) {
                const lastKey = moveKeysRef.current[moveKeysRef.current.length - 1];
                let dx = 0;
                let dy = 0;
                // Increased Speed in Phase 3
                const speed = enemy.speed * 1.6;

                if (lastKey === 'ArrowUp' || lastKey === 'KeyW') {
                  dy = speed;
                  enemy.direction = Direction.DOWN;
                } else if (lastKey === 'ArrowDown' || lastKey === 'KeyS') {
                  dy = -speed;
                  enemy.direction = Direction.UP;
                } else if (lastKey === 'ArrowLeft' || lastKey === 'KeyA') {
                  dx = speed;
                  enemy.direction = Direction.RIGHT;
                } else if (lastKey === 'ArrowRight' || lastKey === 'KeyD') {
                  dx = -speed;
                  enemy.direction = Direction.LEFT;
                }

                if (dx !== 0 && !checkMapCollision({ ...enemy, x: enemy.x + dx })) enemy.x += dx;
                if (dy !== 0 && !checkMapCollision({ ...enemy, y: enemy.y + dy })) enemy.y += dy;
              }
              // PHASE 1 & 2: TRACKING
              else {
                const centerX = enemy.x + enemy.width / 2;
                const centerY = enemy.y + enemy.height / 2;
                const pCenterX = player.x + player.width / 2;
                const pCenterY = player.y + player.height / 2;

                // Phase 2 is Slowed
                const moveSpeed = enemy.phase === 2 ? enemy.speed * 0.75 : enemy.speed;

                // Jitter (Phase 1 Only)
                let jitterX = 0;
                let jitterY = 0;
                if (enemy.phase === 1 && Math.random() < 0.2) {
                  const jerkAmt = 4;
                  if (enemy.direction === Direction.UP || enemy.direction === Direction.DOWN) {
                    jitterX = (Math.random() - 0.5) * jerkAmt;
                  } else {
                    jitterY = (Math.random() - 0.5) * jerkAmt;
                  }
                }

                if (Math.abs(centerX - pCenterX) > 10) {
                  const dx = pCenterX > centerX ? moveSpeed : -moveSpeed;
                  if (!checkMapCollision({ ...enemy, x: enemy.x + dx + jitterX, y: enemy.y + jitterY })) {
                    enemy.x += dx + jitterX;
                    enemy.y += jitterY;
                    enemy.direction = dx > 0 ? Direction.RIGHT : Direction.LEFT;
                  }
                }
                if (Math.abs(centerY - pCenterY) > 10) {
                  const dy = pCenterY > centerY ? moveSpeed : -moveSpeed;
                  if (!checkMapCollision({ ...enemy, y: enemy.y + dy + jitterY, x: enemy.x + jitterX })) {
                    enemy.y += dy + jitterY;
                    enemy.x += jitterX;
                    enemy.direction = dy > 0 ? Direction.DOWN : Direction.UP;
                  }
                }
              }
            }

            // --- ATTACK LOGIC ---

            // PHASE 2: MOON DISCS (Independent cooldown)
            if (enemy.phase === 2) {
              enemy.moonDiscTimer = (enemy.moonDiscTimer || 0) - 1;
              if (enemy.moonDiscTimer <= 0) {
                enemy.moonDiscTimer = SALLY_MOON_DISC_COOLDOWN;
                // Fire Disc
                const eCx = enemy.x + enemy.width / 2;
                const eCy = enemy.y + enemy.height / 2;
                const pCx = player.x + player.width / 2;
                const pCy = player.y + player.height / 2;
                const angle = Math.atan2(pCy - eCy, pCx - eCx);

                bulletsRef.current.push({
                  x: eCx - SALLY_MOON_DISC_SIZE / 2,
                  y: eCy - SALLY_MOON_DISC_SIZE / 2,
                  width: SALLY_MOON_DISC_SIZE,
                  height: SALLY_MOON_DISC_SIZE,
                  direction: Direction.DOWN, // Irrelevant
                  speed: SALLY_MOON_DISC_SPEED,
                  owner: 'boss',
                  active: true,
                  id: Math.random().toString(),
                  vx: Math.cos(angle) * SALLY_MOON_DISC_SPEED,
                  vy: Math.sin(angle) * SALLY_MOON_DISC_SPEED,
                  variant: 'moon_disc',
                  bounceCount: SALLY_MOON_DISC_BOUNCES,
                });
              }
            }
            // PHASE 1 & 3: LASER (Phase 3) OR SHOTGUN (Phase 1)
            else {
              if (enemy.specialState === 'IDLE' || !enemy.specialState) {
                if (enemy.specialTimer === undefined) enemy.specialTimer = SALLY_LASER_COOLDOWN;

                if (enemy.specialTimer > 0) {
                  enemy.specialTimer--;
                } else {
                  // Start Attack - Laser Phase 3+, Shotgun Phase 1
                  if (enemy.phase && enemy.phase >= 3) {
                    enemy.specialState = 'PRE_CHARGE';
                    enemy.specialTimer = SALLY_PRE_CHARGE;
                  } else {
                    enemy.specialState = 'SHOTGUN';
                    enemy.specialTimer = 0;
                    enemy.burstCount = 0;
                  }
                }
              } else if (enemy.specialState === 'PRE_CHARGE') {
                if (enemy.specialTimer && enemy.specialTimer > 0) {
                  enemy.specialTimer--;
                } else {
                  enemy.specialState = 'CHARGING';
                  enemy.specialTimer = SALLY_CHARGE;
                  if (!player.isDead) {
                    const ecx = enemy.x + enemy.width / 2;
                    const ecy = enemy.y + enemy.height / 2;
                    const pcx = player.x + player.width / 2;
                    const pcy = player.y + player.height / 2;
                    enemy.aimAngle = Math.atan2(pcy - ecy, pcx - ecx);
                  }
                }
              } else if (enemy.specialState === 'CHARGING') {
                if (enemy.specialTimer && enemy.specialTimer > 0) {
                  enemy.specialTimer--;
                } else {
                  enemy.specialState = 'FIRING';
                  enemy.specialTimer = SALLY_LASER_DURATION;
                }
              } else if (enemy.specialState === 'FIRING') {
                if (!player.isDead && checkLaserCollision(enemy, enemy.aimAngle || 0, player, SALLY_LASER_WIDTH)) {
                  if (enemy.specialTimer && enemy.specialTimer % 10 === 0) {
                    if (godModeRef.current) {
                      // God Mode
                    } else if (player.invulnerabilityTimer && player.invulnerabilityTimer > 0) {
                      // Invulnerable
                    } else {
                      player.hp -= 1;
                      setPlayerHp(player.hp); // Sync UI
                      player.invulnerabilityTimer = 30; // 0.5s invulnerability
                      if (player.hp <= 0) {
                        player.isDead = true;
                        explosionsRef.current.push({
                          x: player.x,
                          y: player.y,
                          id: Math.random().toString(),
                          stage: 10,
                          active: true,
                          type: 'standard',
                        });
                        setGameState(GameState.GAME_OVER);
                        onPlayerDeath();
                      } else {
                        explosionsRef.current.push({
                          x: player.x,
                          y: player.y,
                          id: Math.random().toString(),
                          stage: 5,
                          active: true,
                          type: 'standard',
                        });
                      }
                    }
                  }
                }

                if (enemy.specialTimer && enemy.specialTimer > 0) {
                  enemy.specialTimer--;
                } else {
                  explosionsRef.current.push({
                    x: enemy.x + enemy.width / 2,
                    y: enemy.y + enemy.height / 2,
                    id: Math.random().toString(),
                    stage: SALLY_LASER_TRACE_DURATION,
                    active: true,
                    type: 'laser_trace',
                    angle: enemy.aimAngle,
                  });
                  // PHASE 3: Loop back to IDLE after Laser
                  // PHASE 1 (If it ever got here): Logic would be different, but Phase 1 uses SHOTGUN path
                  enemy.specialState = 'IDLE';
                  enemy.specialTimer = SALLY_LASER_COOLDOWN;
                }
              } else if (enemy.specialState === 'SHOTGUN') {
                if (enemy.specialTimer && enemy.specialTimer > 0) {
                  enemy.specialTimer--;
                } else {
                  if (enemy.burstCount !== undefined && enemy.burstCount >= 3) {
                    enemy.specialState = 'IDLE';
                    enemy.specialTimer = SALLY_LASER_COOLDOWN;
                  } else {
                    const bCx = enemy.x + enemy.width / 2;
                    const bCy = enemy.y + enemy.height / 2;
                    const pCx = player.x + player.width / 2;
                    const pCy = player.y + player.height / 2;
                    const baseAngle = Math.atan2(pCy - bCy, pCx - bCx);

                    for (let k = 0; k < SALLY_SHOTGUN_BULLET_COUNT; k++) {
                      const spread = (Math.random() - 0.5) * ((Math.PI / 2.5) * 0.85);
                      const angle = baseAngle + spread;
                      bulletsRef.current.push({
                        x: bCx - BULLET_SIZE / 2,
                        y: bCy - BULLET_SIZE / 2,
                        width: BULLET_SIZE,
                        height: BULLET_SIZE,
                        direction: Direction.DOWN,
                        speed: SALLY_BULLET_SPEED,
                        owner: 'boss',
                        active: true,
                        id: Math.random().toString(),
                        vx: Math.cos(angle) * SALLY_BULLET_SPEED,
                        vy: Math.sin(angle) * SALLY_BULLET_SPEED,
                        variant: 'standard',
                      });
                    }
                    explosionsRef.current.push({ x: bCx, y: bCy, id: Math.random().toString(), stage: 10, active: true, type: 'impact' });

                    enemy.burstCount = (enemy.burstCount || 0) + 1;
                    enemy.specialTimer = SALLY_SHOTGUN_BURST_DELAY;
                  }
                }
              }
            }
          }

          // Skip generic boss logic for Sally
          return;
        } // END SALLY LOGIC

        // --- VENOM LOGIC (Level 5) ---
        if (enemy.id === 'VENOM' && enemy.introState === 'FIGHT' && !player.isDead) {
          const eCx = enemy.x + enemy.width / 2;
          const eCy = enemy.y + enemy.height / 2;
          const pCx = player.x + player.width / 2;
          const pCy = player.y + player.height / 2;

          const isPhase2 = enemy.hp <= enemy.maxHp / 2;
          if (!enemy.venomPhase) enemy.venomPhase = 1;

          // Phase 2 transition
          if (isPhase2 && enemy.venomPhase === 1) {
            enemy.venomPhase = 2;
            enemy.venomBurstTimer = Math.floor(VENOM_RING_COOLDOWN / 2);
            enemy.venomPoolTimer = 0;
            enemy.venomMoveTimer = 0;
            enemy.venomMoveVx = 0;
            enemy.venomMoveVy = 0;
            enemy.venomEventTimer = 0;
            enemy.venomEventActive = false;
            enemy.venomEventElapsed = 0;
            explosionsRef.current.push({
              x: eCx,
              y: eCy,
              id: Math.random().toString(),
              stage: 30,
              active: true,
              type: 'impact',
            });
            for (let i = 0; i < 12; i++) {
              const angle = (i / 12) * Math.PI * 2;
              explosionsRef.current.push({
                x: eCx + Math.cos(angle) * 30,
                y: eCy + Math.sin(angle) * 30,
                id: Math.random().toString(),
                stage: 10,
                active: true,
                type: 'glitch',
                color: '#7CFC00',
              });
            }
          }

          // Phase 2: Black Hole event every 15 seconds
          if (isPhase2) {
            enemy.venomEventTimer = (enemy.venomEventTimer || 0) + 1;

            if (enemy.venomEventActive) {
              enemy.venomEventElapsed = (enemy.venomEventElapsed || 0) + 1;

              // Pull-in finished -> all captured projectiles start orbiting
              if (enemy.venomEventElapsed === VENOM_BLACKHOLE_CAPTURE_DURATION) {
                bulletsRef.current.forEach((b) => {
                  if (b.venomOrbitState === 'CAPTURE') {
                    b.venomOrbitState = 'ORBIT';
                  }
                });
              }

              // Orbit finished -> release projectiles along curved paths toward the player
              if (enemy.venomEventElapsed >= VENOM_BLACKHOLE_CAPTURE_DURATION + VENOM_BLACKHOLE_ORBIT_DURATION) {
                enemy.venomEventActive = false;
                enemy.venomEventElapsed = 0;

                let launchIndex = 0;
                bulletsRef.current.forEach((b) => {
                  if (b.venomOrbitState === 'ORBIT') {
                    b.venomOrbitState = 'LAUNCH';
                    b.venomOrbitDelay = launchIndex * VENOM_BLACKHOLE_LAUNCH_STAGGER;
                    b.venomArcDir = launchIndex % 2 === 0 ? 1 : -1;
                    b.venomArcAngle = undefined;
                    b.venomArcTargetX = undefined;
                    b.venomArcTargetY = undefined;
                    launchIndex++;
                  }
                });

                explosionsRef.current.push({
                  x: eCx,
                  y: eCy,
                  id: Math.random().toString(),
                  stage: 30,
                  active: true,
                  type: 'impact',
                });
              }
            } else if (enemy.venomEventTimer >= VENOM_BLACKHOLE_INTERVAL) {
              enemy.venomEventTimer = 0;
              enemy.venomEventActive = true;
              enemy.venomEventElapsed = 0;

              // Capture every existing boss projectile
              let captureIndex = 0;
              bulletsRef.current.forEach((b) => {
                if (b.active && b.owner === 'boss' && !b.venomOrbitState) {
                  const bCx = b.x + b.width / 2;
                  const bCy = b.y + b.height / 2;
                  const dx = bCx - eCx;
                  const dy = bCy - eCy;

                  b.venomOrbitState = 'CAPTURE';
                  b.venomOrbitAngle = Math.atan2(dy, dx);
                  b.venomOrbitRadius = Math.sqrt(dx * dx + dy * dy);
                  b.venomOrbitTargetRadius = VENOM_BLACKHOLE_ORBIT_RADIUS + (captureIndex % 3) * 12;
                  b.venomOrbitSpeed = VENOM_BLACKHOLE_ORBIT_SPEED + (captureIndex % 4) * 0.008;
                  captureIndex++;
                }
              });

              explosionsRef.current.push({
                x: eCx,
                y: eCy,
                id: Math.random().toString(),
                stage: 30,
                active: true,
                type: 'impact',
              });
            }
          }

          if (!isPhase2) {
            // Phase 1: slow pursuit
            const speed = enemy.speed;
            let dx = 0;
            let dy = 0;
            if (Math.abs(eCx - pCx) > 8) dx = pCx > eCx ? speed : -speed;
            if (Math.abs(eCy - pCy) > 8) dy = pCy > eCy ? speed : -speed;

            if (dx !== 0 && !checkMapCollision({ ...enemy, x: enemy.x + dx }, 'boss')) {
              enemy.x += dx;
            }
            if (dy !== 0 && !checkMapCollision({ ...enemy, y: enemy.y + dy }, 'boss')) {
              enemy.y += dy;
            }

            // Facing (kept for consistency with other bosses)
            if (Math.abs(pCx - eCx) > Math.abs(pCy - eCy)) {
              enemy.direction = pCx > eCx ? Direction.RIGHT : Direction.LEFT;
            } else {
              enemy.direction = pCy > eCy ? Direction.DOWN : Direction.UP;
            }
          } else {
            // Phase 2: chaotic, unpredictable movement
            enemy.venomMoveTimer = (enemy.venomMoveTimer || 0) - 1;

            if (enemy.venomMoveTimer <= 0 || (enemy.venomMoveVx === undefined && enemy.venomMoveVy === undefined)) {
              // Usually a completely random direction; sometimes a feint toward the player with wide noise
              let angle = Math.random() * Math.PI * 2;
              if (Math.random() < VENOM_CHAOS_AIM_CHANCE) {
                angle = Math.atan2(pCy - eCy, pCx - eCx) + (Math.random() - 0.5) * Math.PI * 1.5;
              }

              const isDash = Math.random() < VENOM_CHAOS_DASH_CHANCE;
              const speedMult = isDash
                ? VENOM_CHAOS_DASH_SPEED_MIN + Math.random() * (VENOM_CHAOS_DASH_SPEED_MAX - VENOM_CHAOS_DASH_SPEED_MIN)
                : VENOM_CHAOS_SPEED_MIN + Math.random() * (VENOM_CHAOS_SPEED_MAX - VENOM_CHAOS_SPEED_MIN);
              const moveSpeed = enemy.speed * VENOM_PHASE2_SPEED_MULT * speedMult;

              enemy.venomMoveVx = Math.cos(angle) * moveSpeed;
              enemy.venomMoveVy = Math.sin(angle) * moveSpeed;
              enemy.venomMoveTimer =
                VENOM_CHAOS_MIN_INTERVAL +
                Math.floor(Math.random() * (VENOM_CHAOS_MAX_INTERVAL - VENOM_CHAOS_MIN_INTERVAL + 1));

              // Face actual movement direction
              if (Math.abs(enemy.venomMoveVx) > Math.abs(enemy.venomMoveVy)) {
                enemy.direction = enemy.venomMoveVx > 0 ? Direction.RIGHT : Direction.LEFT;
              } else {
                enemy.direction = enemy.venomMoveVy > 0 ? Direction.DOWN : Direction.UP;
              }
            }

            const vx = enemy.venomMoveVx || 0;
            const vy = enemy.venomMoveVy || 0;
            let blocked = false;

            if (vx !== 0) {
              if (!checkMapCollision({ ...enemy, x: enemy.x + vx }, 'boss')) {
                enemy.x += vx;
              } else {
                blocked = true;
              }
            }
            if (vy !== 0) {
              if (!checkMapCollision({ ...enemy, y: enemy.y + vy }, 'boss')) {
                enemy.y += vy;
              } else {
                blocked = true;
              }
            }

            // Hit a wall/obstacle: immediately pick a new chaotic direction next frame
            if (blocked) {
              enemy.venomMoveTimer = 0;
              enemy.venomMoveVx = 0;
              enemy.venomMoveVy = 0;
            }
          }

          // Toxic trail: drops lingering venom pools under the boss
          enemy.venomPoolTimer = (enemy.venomPoolTimer || 0) + 1;
          const poolRate = isPhase2 ? Math.floor(VENOM_POOL_DROP_RATE * 0.6) : VENOM_POOL_DROP_RATE;
          if (enemy.venomPoolTimer >= poolRate) {
            enemy.venomPoolTimer = 0;
            explosionsRef.current.push({
              x: eCx,
              y: eCy,
              id: Math.random().toString(),
              stage: VENOM_POOL_DURATION,
              active: true,
              type: 'venom_pool',
            });
          }

          // Aimed venom fan (paused while channeling the Black Hole)
          if (enemy.cooldown > 0) {
            enemy.cooldown--;
          } else if (!enemy.venomEventActive) {
            const baseAngle = Math.atan2(pCy - eCy, pCx - eCx);
            const shotCount = VENOM_SPREAD_COUNT + (isPhase2 ? VENOM_PHASE2_EXTRA_SHOTS : 0);
            const half = (shotCount - 1) / 2;
            const spawnDist = enemy.width / 2.5;

            for (let i = 0; i < shotCount; i++) {
              const angle = baseAngle + (i - half) * VENOM_SPREAD_STEP;
              bulletsRef.current.push({
                x: eCx + Math.cos(angle) * spawnDist - VENOM_BULLET_SIZE / 2,
                y: eCy + Math.sin(angle) * spawnDist - VENOM_BULLET_SIZE / 2,
                width: VENOM_BULLET_SIZE,
                height: VENOM_BULLET_SIZE,
                direction: Direction.DOWN,
                speed: VENOM_BULLET_SPEED,
                owner: 'boss',
                active: true,
                id: Math.random().toString(),
                vx: Math.cos(angle) * VENOM_BULLET_SPEED,
                vy: Math.sin(angle) * VENOM_BULLET_SPEED,
                variant: 'venom',
              });
            }

            enemy.cooldown = isPhase2 ? VENOM_PHASE2_SHOOT_COOLDOWN : VENOM_SHOOT_COOLDOWN;
          }

          // Phase 2: periodic radial burst (paused while channeling the Black Hole)
          if (isPhase2 && !enemy.venomEventActive) {
            enemy.venomBurstTimer = (enemy.venomBurstTimer || 0) + 1;
            if (enemy.venomBurstTimer >= VENOM_RING_COOLDOWN) {
              enemy.venomBurstTimer = 0;
              const offset = (Date.now() / 1000) % (Math.PI * 2);
              const spawnDist = enemy.width / 2.5;

              for (let i = 0; i < VENOM_RING_COUNT; i++) {
                const angle = offset + (i / VENOM_RING_COUNT) * Math.PI * 2;
                bulletsRef.current.push({
                  x: eCx + Math.cos(angle) * spawnDist - VENOM_BULLET_SIZE / 2,
                  y: eCy + Math.sin(angle) * spawnDist - VENOM_BULLET_SIZE / 2,
                  width: VENOM_BULLET_SIZE,
                  height: VENOM_BULLET_SIZE,
                  direction: Direction.DOWN,
                  speed: VENOM_BULLET_SPEED,
                  owner: 'boss',
                  active: true,
                  id: Math.random().toString(),
                  vx: Math.cos(angle) * VENOM_BULLET_SPEED,
                  vy: Math.sin(angle) * VENOM_BULLET_SPEED,
                  variant: 'venom',
                });
              }

              explosionsRef.current.push({
                x: eCx,
                y: eCy,
                id: Math.random().toString(),
                stage: 20,
                active: true,
                type: 'impact',
              });
            }
          }
        }

        // --- PUDGE TANK LOGIC (Level 6) ---
        if (enemy.id === 'PUDGE' && enemy.introState === 'FIGHT') {
          const eCx = enemy.x + enemy.width / 2;
          const eCy = enemy.y + enemy.height / 2;
          const pCx = player.x + player.width / 2;
          const pCy = player.y + player.height / 2;

          if (!enemy.pudgePhase) enemy.pudgePhase = 1;
          const isPhase2Hp = enemy.hp <= enemy.maxHp / 2;
          if (isPhase2Hp && enemy.pudgePhase === 1) {
            enemy.pudgePhase = 2;
            enemy.pudgeNovaTimer = 0;
            enemy.pudgeHookCooldown = Math.min(enemy.pudgeHookCooldown ?? 0, 40);
            explosionsRef.current.push({
              x: eCx,
              y: eCy,
              id: Math.random().toString(),
              stage: 15,
              active: true,
              type: 'impact',
            });
            for (let i = 0; i < 12; i++) {
              const angle = (i / 12) * Math.PI * 2;
              explosionsRef.current.push({
                x: eCx + Math.cos(angle) * 34,
                y: eCy + Math.sin(angle) * 34,
                id: Math.random().toString(),
                stage: 5,
                active: true,
                type: 'glitch',
                color: '#B6FF3B',
              });
            }
          }
          const phase2 = enemy.pudgePhase === 2;
          const rotRadius = phase2 ? PUDGE_PHASE2_ROT_RADIUS : PUDGE_ROT_RADIUS;
          const hookMaxLength = phase2 ? PUDGE_PHASE2_HOOK_MAX_LENGTH : PUDGE_HOOK_MAX_LENGTH;
          const dismemberRadius = phase2 ? PUDGE_PHASE2_DISMEMBER_RADIUS : PUDGE_DISMEMBER_RADIUS;

          // Timers
          if (enemy.pudgeHookCooldown === undefined) enemy.pudgeHookCooldown = 0;
          if (enemy.pudgeHookCooldown > 0) enemy.pudgeHookCooldown--;
          if (!enemy.pudgeHookState) enemy.pudgeHookState = 'IDLE';
          if (!enemy.pudgeDismemberState) enemy.pudgeDismemberState = 'IDLE';
          if (enemy.pudgeDismemberTimer === undefined) enemy.pudgeDismemberTimer = 0;
          if (enemy.pudgeDismemberState === 'IDLE' && enemy.pudgeDismemberTimer > 0) {
            enemy.pudgeDismemberTimer--;
          }

          const distToPlayer = Math.hypot(pCx - eCx, pCy - eCy);

          if (!player.isDead) {
            // --- ROT: toxic aura damages and slows the player nearby ---
            if (distToPlayer <= rotRadius) {
              if (!godModeRef.current && (!player.invulnerabilityTimer || player.invulnerabilityTimer <= 0)) {
                player.hp -= 1;
                setPlayerHp(player.hp);
                player.invulnerabilityTimer = 30;
                explosionsRef.current.push({
                  x: player.x,
                  y: player.y,
                  id: Math.random().toString(),
                  stage: 10,
                  active: true,
                  type: 'impact',
                });
                if (player.hp <= 0) {
                  player.isDead = true;
                  setGameState(GameState.GAME_OVER);
                  onPlayerDeath();
                }
              }
            }

            // --- DISMEMBER: telegraphed close-range grinder bite ---
            if (enemy.pudgeDismemberState === 'IDLE') {
              if (
                enemy.pudgeDismemberTimer <= 0 &&
                enemy.pudgeHookState === 'IDLE' &&
                distToPlayer <= PUDGE_DISMEMBER_RANGE
              ) {
                enemy.pudgeDismemberState = 'WINDUP';
                enemy.pudgeDismemberTimer = phase2 ? PUDGE_PHASE2_DISMEMBER_WINDUP : PUDGE_DISMEMBER_WINDUP;
              }
            } else if (enemy.pudgeDismemberState === 'WINDUP') {
              if (enemy.pudgeDismemberTimer > 0) enemy.pudgeDismemberTimer--;
              if (enemy.pudgeDismemberTimer <= 0) {
                enemy.pudgeDismemberState = 'BITE';
                enemy.pudgeDismemberTimer = PUDGE_DISMEMBER_BITE_DURATION;

                const currentDist = Math.hypot(
                  player.x + player.width / 2 - eCx,
                  player.y + player.height / 2 - eCy
                );
                if (!player.isDead && currentDist <= dismemberRadius) {
                  if (!godModeRef.current && (!player.invulnerabilityTimer || player.invulnerabilityTimer <= 0)) {
                    player.hp -= 1;
                    setPlayerHp(player.hp);
                    player.invulnerabilityTimer = 30;
                    if (player.hp <= 0) {
                      player.isDead = true;
                      setGameState(GameState.GAME_OVER);
                      onPlayerDeath();
                    }
                  }

                  // Knock the player away from the grinder jaws
                  if (!player.isDead) {
                    const angleAway = Math.atan2(
                      player.y + player.height / 2 - eCy,
                      player.x + player.width / 2 - eCx
                    );
                    const steps = 8;
                    const step = PUDGE_DISMEMBER_KNOCKBACK / steps;
                    for (let s = 0; s < steps; s++) {
                      const nx = player.x + Math.cos(angleAway) * step;
                      const ny = player.y + Math.sin(angleAway) * step;
                      if (!checkMapCollision({ ...player, x: nx, y: ny }, 'player')) {
                        player.x = nx;
                        player.y = ny;
                      } else {
                        break;
                      }
                    }
                  }
                }

                explosionsRef.current.push({
                  x: eCx + Math.cos(Math.atan2(pCy - eCy, pCx - eCx)) * (enemy.width / 2),
                  y: eCy + Math.sin(Math.atan2(pCy - eCy, pCx - eCx)) * (enemy.width / 2),
                  id: Math.random().toString(),
                  stage: 10,
                  active: true,
                  type: 'impact',
                });
              }
            } else if (enemy.pudgeDismemberState === 'BITE') {
              if (enemy.pudgeDismemberTimer > 0) enemy.pudgeDismemberTimer--;
              if (enemy.pudgeDismemberTimer <= 0) {
                enemy.pudgeDismemberState = 'IDLE';
                enemy.pudgeDismemberTimer = phase2
                  ? PUDGE_PHASE2_DISMEMBER_COOLDOWN
                  : PUDGE_DISMEMBER_COOLDOWN;
              }
            }
          }

          // --- MEAT HOOK STATE MACHINE ---
          if (enemy.pudgeHookState === 'IDLE') {
            if (
              !player.isDead &&
              enemy.pudgeHookCooldown <= 0 &&
              enemy.pudgeDismemberState === 'IDLE' &&
              distToPlayer > 80
            ) {
              enemy.pudgeHookState = 'AIMING';
              enemy.pudgeHookTimer = phase2 ? PUDGE_PHASE2_HOOK_WINDUP : PUDGE_HOOK_WINDUP;
              enemy.pudgeHookAngle = Math.atan2(pCy - eCy, pCx - eCx);
              enemy.pudgeHookLength = 0;
              enemy.pudgeHookHit = false;
            }
          } else if (enemy.pudgeHookState === 'AIMING') {
            if (enemy.pudgeHookTimer > 0) enemy.pudgeHookTimer--;
            const aim = enemy.pudgeHookAngle || 0;
            const aimCos = Math.cos(aim);
            const aimSin = Math.sin(aim);
            if (Math.abs(aimCos) > Math.abs(aimSin)) {
              enemy.direction = aimCos > 0 ? Direction.RIGHT : Direction.LEFT;
            } else {
              enemy.direction = aimSin > 0 ? Direction.DOWN : Direction.UP;
            }

            if (enemy.pudgeHookTimer <= 0) {
              enemy.pudgeHookState = 'EXTENDING';
              enemy.pudgeHookLength = enemy.width / 2;
              enemy.pudgeHookHit = false;
            }
          } else if (enemy.pudgeHookState === 'EXTENDING') {
            const angle = enemy.pudgeHookAngle || 0;
            const prevLen = enemy.pudgeHookLength || enemy.width / 2;
            const newLen = prevLen + PUDGE_HOOK_SPEED;
            const tipX = eCx + Math.cos(angle) * newLen;
            const tipY = eCy + Math.sin(angle) * newLen;

            // Stop at solid walls
            const hitWall = checkMapCollision({ x: tipX - 3, y: tipY - 3, width: 6, height: 6 });

            // Segment check against player (prevents tunneling at high hook speed)
            let grabbed = false;
            if (!hitWall && !player.isDead && !enemy.pudgeHookHit) {
              const px = player.x + player.width / 2;
              const py = player.y + player.height / 2;
              const ax = eCx + Math.cos(angle) * prevLen;
              const ay = eCy + Math.sin(angle) * prevLen;
              const bx = tipX;
              const by = tipY;
              const segX = bx - ax;
              const segY = by - ay;
              const segLenSq = segX * segX + segY * segY;
              let t = 0;
              if (segLenSq > 0) {
                t = Math.max(0, Math.min(1, ((px - ax) * segX + (py - ay) * segY) / segLenSq));
              }
              const closestX = ax + segX * t;
              const closestY = ay + segY * t;
              const dist = Math.hypot(px - closestX, py - closestY);

              if (dist <= player.width / 2 + PUDGE_HOOK_HIT_RADIUS) {
                grabbed = true;
                enemy.pudgeHookHit = true;

                if (!godModeRef.current && (!player.invulnerabilityTimer || player.invulnerabilityTimer <= 0)) {
                  player.hp -= 1;
                  setPlayerHp(player.hp);
                  player.invulnerabilityTimer = PUDGE_HOOK_INVULN;
                  explosionsRef.current.push({
                    x: px,
                    y: py,
                    id: Math.random().toString(),
                    stage: 10,
                    active: true,
                    type: 'impact',
                  });

                  if (player.hp <= 0) {
                    player.isDead = true;
                    setGameState(GameState.GAME_OVER);
                    onPlayerDeath();
                    explosionsRef.current.push({
                      x: player.x,
                      y: player.y,
                      id: Math.random().toString(),
                      stage: 20,
                      active: true,
                      type: 'standard',
                    });
                  } else {
                    // Drag the player toward the tank
                    const pullDx = eCx - px;
                    const pullDy = eCy - py;
                    const totalDist = Math.hypot(pullDx, pullDy) || 1;
                    const stopDist = enemy.width / 2 + player.width / 2 + 4;
                    const pullDist = Math.max(0, totalDist - stopDist);
                    if (pullDist > 2) {
                      const frames = PUDGE_HOOK_PULL_DURATION;
                      player.pudgePullTimer = frames;
                      player.pudgePullVx = (pullDx / totalDist) * (pullDist / frames);
                      player.pudgePullVy = (pullDy / totalDist) * (pullDist / frames);
                    }
                  }
                }
              }
            }

            if (grabbed) {
              enemy.pudgeHookLength = newLen;
              enemy.pudgeHookState = 'RETRACTING';
            } else if (hitWall || newLen >= hookMaxLength) {
              enemy.pudgeHookLength = newLen;
              enemy.pudgeHookState = 'RETRACTING';
            } else {
              enemy.pudgeHookLength = newLen;
            }
          } else if (enemy.pudgeHookState === 'RETRACTING') {
            const newLen = (enemy.pudgeHookLength || 0) - PUDGE_HOOK_RETRACT_SPEED;
            if (newLen <= enemy.width / 2) {
              enemy.pudgeHookLength = 0;
              enemy.pudgeHookState = 'IDLE';
              enemy.pudgeHookCooldown = phase2 ? PUDGE_PHASE2_HOOK_COOLDOWN : PUDGE_HOOK_COOLDOWN;
            } else {
              enemy.pudgeHookLength = newLen;
            }
          }

          // --- PHASE 2: TOXIC NOVA ---
          if (phase2 && !player.isDead) {
            enemy.pudgeNovaTimer = (enemy.pudgeNovaTimer || 0) + 1;
            if (enemy.pudgeNovaTimer >= PUDGE_NOVA_COOLDOWN) {
              enemy.pudgeNovaTimer = 0;
              const offset = Math.random() * Math.PI * 2;
              const spawnDist = enemy.width / 2 + 8;
              for (let i = 0; i < PUDGE_NOVA_BULLET_COUNT; i++) {
                const angle = offset + (i / PUDGE_NOVA_BULLET_COUNT) * Math.PI * 2;
                bulletsRef.current.push({
                  x: eCx + Math.cos(angle) * spawnDist - PUDGE_NOVA_BULLET_SIZE / 2,
                  y: eCy + Math.sin(angle) * spawnDist - PUDGE_NOVA_BULLET_SIZE / 2,
                  width: PUDGE_NOVA_BULLET_SIZE,
                  height: PUDGE_NOVA_BULLET_SIZE,
                  direction: Direction.DOWN,
                  speed: PUDGE_NOVA_BULLET_SPEED,
                  owner: 'boss',
                  active: true,
                  id: Math.random().toString(),
                  vx: Math.cos(angle) * PUDGE_NOVA_BULLET_SPEED,
                  vy: Math.sin(angle) * PUDGE_NOVA_BULLET_SPEED,
                  variant: 'pudge_bile',
                });
              }
              explosionsRef.current.push({
                x: eCx,
                y: eCy,
                id: Math.random().toString(),
                stage: 15,
                active: true,
                type: 'impact',
              });
            }
          }

          // --- HEAVY CHASE MOVEMENT (only while not attacking) ---
          const hookBusy = enemy.pudgeHookState !== 'IDLE';
          const dismemberBusy = enemy.pudgeDismemberState === 'WINDUP' || enemy.pudgeDismemberState === 'BITE';
          if (!player.isDead && !hookBusy && !dismemberBusy) {
            const moveSpeed = enemy.speed * (phase2 ? PUDGE_PHASE2_SPEED_MULT : 1);
            let mdx = 0;
            let mdy = 0;
            if (Math.abs(pCx - eCx) > 8) mdx = pCx > eCx ? moveSpeed : -moveSpeed;
            if (Math.abs(pCy - eCy) > 8) mdy = pCy > eCy ? moveSpeed : -moveSpeed;
            let moved = false;

            if (mdx !== 0 && !checkMapCollision({ ...enemy, x: enemy.x + mdx }, 'boss')) {
              enemy.x += mdx;
              moved = true;
            } else {
              mdx = 0;
            }
            if (mdy !== 0 && !checkMapCollision({ ...enemy, y: enemy.y + mdy }, 'boss')) {
              enemy.y += mdy;
              moved = true;
            } else {
              mdy = 0;
            }

            if (moved) {
              if (Math.abs(mdx) > Math.abs(mdy)) {
                enemy.direction = mdx > 0 ? Direction.RIGHT : Direction.LEFT;
              } else {
                enemy.direction = mdy > 0 ? Direction.DOWN : Direction.UP;
              }
            }
          }
        }

        // Manage Defense Buff Timer
        if (enemy.defenseBuffTimer && enemy.defenseBuffTimer > 0) {
          enemy.defenseBuffTimer--;
        }

        // Manage Shotgun Cooldown (Juggernaut Passive)
        if (enemy.shotgunCooldown && enemy.shotgunCooldown > 0) {
          enemy.shotgunCooldown--;
        }

        // --- BOSS COLLISION WITH PLAYER MECHANIC ---
        if (!player.isDead && enemy.introState === 'FIGHT') {
          if (checkRectCollision(enemy, player)) {
            if (godModeRef.current) {
              // God Mode
            } else if (player.invulnerabilityTimer && player.invulnerabilityTimer > 0) {
              // Invulnerable
            } else {
              // Collision Damage
              player.hp -= 1;
              setPlayerHp(player.hp);
              player.invulnerabilityTimer = 30; // 0.5s Invulnerability
              explosionsRef.current.push({
                x: player.x,
                y: player.y,
                id: Math.random().toString(),
                stage: 5,
                active: true,
                type: 'impact',
              });
              if (player.hp <= 0) {
                player.isDead = true;
                setGameState(GameState.GAME_OVER);
                onPlayerDeath();
              }
            }

            // Juggernaut Buff logic (only for JUGGERNAUT)
            if (enemy.id === 'JUGG') enemy.defenseBuffTimer = 600;
          }
        }

        // Skip AI if not fighting
        if (enemy.introState && enemy.introState !== 'FIGHT') return;

        const isEnraged = enemy.hp <= enemy.maxHp / 2;

        // Phase 2 Logic (Glasscannon + Chaotic Movement) - ONLY FOR JUGGERNAUT (Level 2)
        if (isEnraged && level === 2) {
          // 1. Ability Logic
          bossSpecialTimerRef.current++;
          if (bossSpecialTimerRef.current >= GLASSCANNON_COOLDOWN) {
            // Fire Glasscannon
            const eCx = enemy.x + enemy.width / 2;
            const eCy = enemy.y + enemy.height / 2;
            const pCx = player.x + player.width / 2;
            const pCy = player.y + player.height / 2;

            // Initial vector towards player
            const angle = Math.atan2(pCy - eCy, pCx - eCx);

            bulletsRef.current.push({
              x: eCx - GLASSCANNON_SIZE / 2, // Larger hitbox
              y: eCy - GLASSCANNON_SIZE / 2,
              width: GLASSCANNON_SIZE, // Use width as length for collision approx, but draw as spear
              height: GLASSCANNON_SIZE / 3, // Thinner width
              direction: Direction.DOWN, // Irrelevant for free movement
              speed: BOSS_BULLET_SPEED * GLASSCANNON_SPEED_FACTOR,
              owner: 'boss',
              active: true,
              id: Math.random().toString(),
              vx: Math.cos(angle) * (BOSS_BULLET_SPEED * GLASSCANNON_SPEED_FACTOR),
              vy: Math.sin(angle) * (BOSS_BULLET_SPEED * GLASSCANNON_SPEED_FACTOR),
              variant: 'glasscannon',
            });

            bossSpecialTimerRef.current = 0;
          }

          // 2. Chaotic Movement Logic (Dashes)
          bossDashTimerRef.current--;
          if (bossDashTimerRef.current <= 0) {
            // Reset Dash Timer (Short unpredictable bursts)
            bossDashTimerRef.current = 20 + Math.random() * 30; // 20-50 frames

            if (!player.isDead) {
              const centerX = enemy.x + enemy.width / 2;
              const centerY = enemy.y + enemy.height / 2;
              const pCenterX = player.x + player.width / 2;
              const pCenterY = player.y + player.height / 2;

              // Calculate angle to player
              let angle = Math.atan2(pCenterY - centerY, pCenterX - centerX);

              // Add Chaos (Random Noise between -60 and +60 degrees)
              const noise = (Math.random() - 0.5) * (Math.PI / 1.5);
              angle += noise;

              // Burst Speed
              const dashSpeed = enemy.speed * BOSS_RAGE_SPEED_MULT;
              bossDashVectorRef.current = {
                x: Math.cos(angle) * dashSpeed,
                y: Math.sin(angle) * dashSpeed,
              };

              // Visual Direction Update based on dominant axis
              if (Math.abs(bossDashVectorRef.current.x) > Math.abs(bossDashVectorRef.current.y)) {
                enemy.direction = bossDashVectorRef.current.x > 0 ? Direction.RIGHT : Direction.LEFT;
              } else {
                enemy.direction = bossDashVectorRef.current.y > 0 ? Direction.DOWN : Direction.UP;
              }
            }
          }

          // Apply Chaotic Vector Movement with sliding
          const vx = bossDashVectorRef.current.x;
          const vy = bossDashVectorRef.current.y;

          // Try X
          if (!checkMapCollision({ ...enemy, x: enemy.x + vx })) {
            enemy.x += vx;
          }
          // Try Y
          if (!checkMapCollision({ ...enemy, y: enemy.y + vy })) {
            enemy.y += vy;
          }
        } else if (level !== 4 && enemy.id !== 'VENOM' && enemy.id !== 'PUDGE') {
          // Not Bloodseeker / Venom / Pudge
          // PHASE 1: Normal Slow Tracking (JUGGERNAUT)
          if (!player.isDead) {
            const centerX = enemy.x + enemy.width / 2;
            const centerY = enemy.y + enemy.height / 2;
            const pCenterX = player.x + player.width / 2;
            const pCenterY = player.y + player.height / 2;

            // Horizontal Approach
            if (Math.abs(centerX - pCenterX) > 10) {
              const dx = pCenterX > centerX ? enemy.speed : -enemy.speed;
              if (!checkMapCollision({ ...enemy, x: enemy.x + dx })) {
                enemy.x += dx;
                enemy.direction = dx > 0 ? Direction.RIGHT : Direction.LEFT;
              }
            }
            // Vertical Approach
            if (Math.abs(centerY - pCenterY) > 10) {
              const dy = pCenterY > centerY ? enemy.speed : -enemy.speed;
              if (!checkMapCollision({ ...enemy, y: enemy.y + dy })) {
                enemy.y += dy;
                // Bias visual direction to vertical if moving vertically
                enemy.direction = dy > 0 ? Direction.DOWN : Direction.UP;
              }
            }
          }
        }

        // Boss Shooting (Cardinal + Diagonals) - ONLY FOR JUGGERNAUT
        if (enemy.id !== 'BLOODSEEKER' && enemy.id !== 'VENOM' && enemy.id !== 'PUDGE') {
          if (enemy.cooldown > 0) enemy.cooldown--;
          else {
            // Determine cardinal direction
            const pCx = player.x + player.width / 2;
            const pCy = player.y + player.height / 2;
            const eCx = enemy.x + enemy.width / 2;
            const eCy = enemy.y + enemy.height / 2;

            let fireDir = Direction.DOWN;
            let baseAngle = Math.PI / 2; // Default Down

            if (Math.abs(pCx - eCx) > Math.abs(pCy - eCy)) {
              if (pCx > eCx) {
                fireDir = Direction.RIGHT;
                baseAngle = 0;
              } else {
                fireDir = Direction.LEFT;
                baseAngle = Math.PI;
              }
            } else {
              if (pCy > eCy) {
                fireDir = Direction.DOWN;
                baseAngle = Math.PI / 2;
              } else {
                fireDir = Direction.UP;
                baseAngle = -Math.PI / 2;
              }
            }

            // Fire 3 bullets: Center, -45deg, +45deg (Fan shot)
            const angles = [baseAngle, baseAngle - Math.PI / 4, baseAngle + Math.PI / 4];

            angles.forEach((angle) => {
              bulletsRef.current.push({
                x: eCx - BULLET_SIZE / 2,
                y: eCy - BULLET_SIZE / 2,
                width: BULLET_SIZE,
                height: BULLET_SIZE,
                direction: fireDir,
                speed: BOSS_BULLET_SPEED,
                owner: 'boss',
                active: true,
                id: Math.random().toString(),
                vx: Math.cos(angle) * BOSS_BULLET_SPEED,
                vy: Math.sin(angle) * BOSS_BULLET_SPEED,
                variant: 'standard',
              });
            });

            enemy.cooldown = BOSS_SHOOT_COOLDOWN;
          }
        }
      } else {
        // Standard Enemy Logic
        let dx = 0;
        let dy = 0;
        if (enemy.direction === Direction.UP) dy = -enemy.speed;
        if (enemy.direction === Direction.DOWN) dy = enemy.speed;
        if (enemy.direction === Direction.LEFT) dx = -enemy.speed;
        if (enemy.direction === Direction.RIGHT) dx = enemy.speed;

        const nextX = enemy.x + dx;
        const nextY = enemy.y + dy;
        const potentialRect = { ...enemy, x: nextX, y: nextY };

        let collided = checkMapCollision(potentialRect);
        if (!collided) {
          collided =
            enemiesRef.current.some((e) => e.id !== enemy.id && checkRectCollision(potentialRect, e)) ||
            (!player.isDead && checkRectCollision(potentialRect, player));
        }

        if (collided || Math.random() < 0.02) {
          const dirs = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT];
          enemy.direction = dirs[Math.floor(Math.random() * dirs.length)];
        } else {
          enemy.x = nextX;
          enemy.y = nextY;
        }

        if (enemy.cooldown > 0) enemy.cooldown--;
        else if (Math.random() < 0.03) {
          bulletsRef.current.push({
            x: enemy.x + enemy.width / 2 - BULLET_SIZE / 2,
            y: enemy.y + enemy.height / 2 - BULLET_SIZE / 2,
            width: BULLET_SIZE,
            height: BULLET_SIZE,
            direction: enemy.direction,
            speed: ENEMY_BULLET_SPEED,
            owner: 'enemy',
            active: true,
            id: Math.random().toString(),
            variant: 'standard',
          });
          enemy.cooldown = SHOOT_COOLDOWN * 2;
        }
      }
    });

    // --- Bullet Updates ---
    bulletsRef.current.forEach((bullet) => {
      if (!bullet.active) return;

      // --- VENOM BLACK HOLE EVENT: CAPTURE / ORBIT / CURVED LAUNCH ---
      if (bullet.venomOrbitState) {
        const venomBoss = enemiesRef.current.find((e) => e.id === 'VENOM' && !e.isDead);

        if (!venomBoss) {
          // Boss died during the event — captured projectiles simply vanish
          bullet.active = false;
          return;
        }

        const bCx = venomBoss.x + venomBoss.width / 2;
        const bCy = venomBoss.y + venomBoss.height / 2;

        if (bullet.venomOrbitState === 'CAPTURE' || bullet.venomOrbitState === 'ORBIT') {
          const targetRadius = bullet.venomOrbitTargetRadius || VENOM_BLACKHOLE_ORBIT_RADIUS;
          const currentRadius = bullet.venomOrbitRadius ?? targetRadius;
          const pull = bullet.venomOrbitState === 'CAPTURE' ? 0.09 : 0.15;
          const nextRadius = currentRadius + (targetRadius - currentRadius) * pull;

          bullet.venomOrbitRadius = nextRadius;
          bullet.venomOrbitAngle = (bullet.venomOrbitAngle || 0) + (bullet.venomOrbitSpeed || VENOM_BLACKHOLE_ORBIT_SPEED);
          bullet.x = bCx + Math.cos(bullet.venomOrbitAngle) * nextRadius - bullet.width / 2;
          bullet.y = bCy + Math.sin(bullet.venomOrbitAngle) * nextRadius - bullet.height / 2;
          return; // Captured bullets do not collide or damage while orbiting
        }

        if (bullet.venomOrbitState === 'LAUNCH') {
          // Staggered release: keep orbiting until this projectile's delay expires
          if ((bullet.venomOrbitDelay || 0) > 0) {
            bullet.venomOrbitDelay = (bullet.venomOrbitDelay || 0) - 1;
            const targetRadius = bullet.venomOrbitTargetRadius || VENOM_BLACKHOLE_ORBIT_RADIUS;
            bullet.venomOrbitRadius = targetRadius;
            bullet.venomOrbitAngle = (bullet.venomOrbitAngle || 0) + (bullet.venomOrbitSpeed || VENOM_BLACKHOLE_ORBIT_SPEED);
            bullet.x = bCx + Math.cos(bullet.venomOrbitAngle) * targetRadius - bullet.width / 2;
            bullet.y = bCy + Math.sin(bullet.venomOrbitAngle) * targetRadius - bullet.height / 2;
            return;
          }

          // Curved flight toward the position where the player was at launch time
          const bCenterX = bullet.x + bullet.width / 2;
          const bCenterY = bullet.y + bullet.height / 2;

          if (bullet.venomArcAngle === undefined) {
            // Lock the target point once, on launch
            bullet.venomArcTargetX = playerRef.current.x + playerRef.current.width / 2;
            bullet.venomArcTargetY = playerRef.current.y + playerRef.current.height / 2;

            const toTarget = Math.atan2(bullet.venomArcTargetY - bCenterY, bullet.venomArcTargetX - bCenterX);
            bullet.venomArcAngle = toTarget + (bullet.venomArcDir || 1) * VENOM_BLACKHOLE_LAUNCH_ARC_OFFSET;
          }

          const targetX = bullet.venomArcTargetX ?? bCenterX;
          const targetY = bullet.venomArcTargetY ?? bCenterY;
          const toTargetX = targetX - bCenterX;
          const toTargetY = targetY - bCenterY;
          const distToTarget = Math.sqrt(toTargetX * toTargetX + toTargetY * toTargetY);
          const dirX = Math.cos(bullet.venomArcAngle);
          const dirY = Math.sin(bullet.venomArcAngle);
          const isApproachingTarget = dirX * toTargetX + dirY * toTargetY > 0;

          // Only steer while the fixed target point is still ahead; after passing it, fly straight
          if (distToTarget > 4 && isApproachingTarget) {
            const targetAngle = Math.atan2(toTargetY, toTargetX);
            let diff = targetAngle - bullet.venomArcAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;

            const turn = Math.max(-VENOM_BLACKHOLE_LAUNCH_TURN_RATE, Math.min(VENOM_BLACKHOLE_LAUNCH_TURN_RATE, diff));
            bullet.venomArcAngle += turn;
          }

          const launchSpeed = bullet.speed || VENOM_BULLET_SPEED;
          bullet.vx = Math.cos(bullet.venomArcAngle) * launchSpeed;
          bullet.vy = Math.sin(bullet.venomArcAngle) * launchSpeed;
          bullet.x += bullet.vx;
          bullet.y += bullet.vy;
        }
      }

      // --- HOMING MISSILE LOGIC ---
      if (bullet.homing && !bullet.venomOrbitState && !playerRef.current.isDead) {
        const bx = bullet.x + bullet.width / 2;
        const by = bullet.y + bullet.height / 2;
        const px = playerRef.current.x + playerRef.current.width / 2;
        const py = playerRef.current.y + playerRef.current.height / 2;

        // Calculate angle to target
        const targetAngle = Math.atan2(py - by, px - bx);

        // Simple Steering (Set Velocity directly to target for aggressive homing as per req)
        const speed = bullet.speed; // Uses its own speed property now

        // Just update velocity to point to player
        bullet.vx = Math.cos(targetAngle) * speed;
        bullet.vy = Math.sin(targetAngle) * speed;
      }

      // Handle Moon Disc Bouncing (Special Physics)
      if (bullet.variant === 'moon_disc' && bullet.vx !== undefined && bullet.vy !== undefined) {
        // Predict X movement
        const nextX = bullet.x + bullet.vx;
        // Check collisions at nextX, current Y
        let hitX = false;
        if (nextX < 0 || nextX > CANVAS_WIDTH || checkMapCollision({ ...bullet, x: nextX, y: bullet.y })) {
          hitX = true;
        }

        if (hitX) {
          bullet.vx = -bullet.vx; // Reflect
          bullet.bounceCount = (bullet.bounceCount || 0) - 1;
        } else {
          bullet.x = nextX;
        }

        // Predict Y movement
        const nextY = bullet.y + bullet.vy;
        let hitY = false;
        if (nextY < 0 || nextY > CANVAS_HEIGHT || checkMapCollision({ ...bullet, x: bullet.x, y: nextY })) {
          hitY = true;
        }

        if (hitY) {
          bullet.vy = -bullet.vy; // Reflect
          bullet.bounceCount = (bullet.bounceCount || 0) - 1;
        } else {
          bullet.y = nextY;
        }

        // ADDED: Player Collision Check
        if (bullet.owner === 'boss' && !playerRef.current.isDead) {
          if (checkRectCollision(bullet, playerRef.current)) {
            if (godModeRef.current) {
              // God Mode: No damage
              bullet.active = false;
              explosionsRef.current.push({
                x: bullet.x,
                y: bullet.y,
                id: Math.random().toString(),
                stage: 5,
                active: true,
                type: 'impact',
              });
              return;
            }

            // Check invulnerability
            if (playerRef.current.invulnerabilityTimer && playerRef.current.invulnerabilityTimer > 0) {
              // Invulnerable: Ignore or Absorb
              bullet.active = false;
              explosionsRef.current.push({
                x: bullet.x,
                y: bullet.y,
                id: Math.random().toString(),
                stage: 5,
                active: true,
                type: 'impact',
              });
              return;
            }

            bullet.active = false;
            explosionsRef.current.push({ x: bullet.x, y: bullet.y, id: Math.random().toString(), stage: 5, active: true, type: 'impact' });
            playerRef.current.hp -= 1;
            setPlayerHp(playerRef.current.hp); // Sync UI
            playerRef.current.invulnerabilityTimer = 30; // 0.5s Invulnerability
            if (playerRef.current.hp <= 0) {
              playerRef.current.isDead = true;
              setGameState(GameState.GAME_OVER);
              onPlayerDeath();
              explosionsRef.current.push({
                x: playerRef.current.x,
                y: playerRef.current.y,
                id: Math.random().toString(),
                stage: 20,
                active: true,
                type: 'standard',
              });
            }
            return;
          }
        }

        if ((bullet.bounceCount || 0) < 0) {
          bullet.active = false;
          explosionsRef.current.push({ x: bullet.x, y: bullet.y, id: Math.random().toString(), stage: 5, active: true, type: 'impact' });
        }
        return; // Skip standard bullet logic
      }

      // Standard Movement (venom event projectiles move in their own block above)
      if (!bullet.venomOrbitState) {
        if (bullet.vx !== undefined && bullet.vy !== undefined) {
          bullet.x += bullet.vx;
          bullet.y += bullet.vy;
        } else {
          if (bullet.direction === Direction.UP) bullet.y -= bullet.speed;
          else if (bullet.direction === Direction.DOWN) bullet.y += bullet.speed;
          else if (bullet.direction === Direction.LEFT) bullet.x -= bullet.speed;
          else if (bullet.direction === Direction.RIGHT) bullet.x += bullet.speed;
        }
      }

      // Screen Bounds (Standard bullets die)
      if (bullet.x < 0 || bullet.x > CANVAS_WIDTH || bullet.y < 0 || bullet.y > CANVAS_HEIGHT) {
        bullet.active = false;
        return;
      }

      // Map Collision
      const { hit, tileX, tileY } = checkBulletMapCollision(bullet);
      if (hit) {
        bullet.active = false;
        // Explosion at impact
        explosionsRef.current.push({
          x: bullet.x + bullet.width / 2,
          y: bullet.y + bullet.height / 2,
          id: Math.random().toString(),
          stage: 5,
          active: true,
          type: 'impact',
        });

        if (tileX >= 0 && tileY >= 0) {
          damageTile(tileX, tileY);
          // If base hit
          if (!baseActiveRef.current) {
            setGameState(GameState.GAME_OVER);
          }
        }
        return;
      }

      // Entity Collision
      if (bullet.owner === 'player') {
        // Vs Enemies
        for (const enemy of enemiesRef.current) {
          if (checkRectCollision(bullet, enemy)) {
            bullet.active = false;
            // Explosion
            const midX = enemy.x + enemy.width / 2;
            const midY = enemy.y + enemy.height / 2;

            // 1. Основной огненный взрыв
            explosionsRef.current.push({
              x: midX,
              y: midY,
              id: `hit_${Math.random().toString(36).substr(2, 9)}`,
              stage: 15,
              active: true,
              type: 'fire', // 🔥 большой градиентный огонь
            });

            // 2. 6 искр вокруг
            for (let k = 0; k < 6; k++) {
              const angle = (k / 6) * Math.PI * 2 + Math.random() * 0.4;
              const dist = 6 + Math.random() * 14;
              const sparkX = midX + Math.cos(angle) * dist;
              const sparkY = midY + Math.sin(angle) * dist;

              explosionsRef.current.push({
                x: sparkX,
                y: sparkY,
                id: `spark_${Math.random().toString(36).substr(2, 9)}`,
                stage: 5 + Math.floor(Math.random() * 4),
                active: true,
                type: 'impact', // ⚡ оранжевые вспышки
              });
            }

            if (enemy.introState && enemy.introState !== 'FIGHT') {
              // Invulnerable during specific non-fight states
            } else {
              let damage = 1;
              // Boss defense
              if (enemy.defenseBuffTimer && enemy.defenseBuffTimer > 0) damage = 0.5;

              // SALLY PHASE 2 DEFENSE (Petrified)
              if (enemy.id === 'SALLY' && enemy.phase === 2) damage = 0.25;

              // Backstab bonus for Sally
              if (enemy.stunTimer && enemy.stunTimer > 0) damage *= 2;

              enemy.hp -= damage;
              if (enemy.hp <= 0) {
                enemy.isDead = true;
                setScore((prev) => prev + (enemy.type === 'boss' ? 1000 : 100));
                explosionsRef.current.push({
                  x: enemy.x + enemy.width / 2,
                  y: enemy.y + enemy.height / 2,
                  id: Math.random().toString(),
                  stage: 20,
                  active: true,
                  type: 'standard',
                });
              }
            }
            return;
          }
        }
      } else {
        // Vs Player
        if (!player.isDead && checkRectCollision(bullet, player)) {
          bullet.active = false;
          explosionsRef.current.push({ x: bullet.x, y: bullet.y, id: Math.random().toString(), stage: 5, active: true, type: 'impact' });

          if (godModeRef.current) {
            return;
          }

          // Check Invulnerability
          if (player.invulnerabilityTimer && player.invulnerabilityTimer > 0) {
            return;
          }

          player.hp -= 1;
          setPlayerHp(player.hp); // Sync UI
          player.invulnerabilityTimer = 30; // 0.5s Invulnerability

          if (player.hp <= 0) {
            player.isDead = true;
            setGameState(GameState.GAME_OVER);
            onPlayerDeath();
            explosionsRef.current.push({
              x: player.x,
              y: player.y,
              id: Math.random().toString(),
              stage: 20,
              active: true,
              type: 'standard',
            });
          }
          return;
        }
      }
    });

    // SUDA

    // --- NEW: Bullet vs Bullet Collisions (взаимное уничтожение пуль) ---
    // --- Взаимное уничтожение пуль + визуальный взрыв (только разные owner) ---

    const bulletCollisionIndices: number[] = [];

    for (let i = 0; i < bulletsRef.current.length; i++) {
      for (let j = i + 1; j < bulletsRef.current.length; j++) {
        const bullet1 = bulletsRef.current[i];
        const bullet2 = bulletsRef.current[j];

        const isOrbiting = (b: Bullet) => b.venomOrbitState === 'CAPTURE' || b.venomOrbitState === 'ORBIT';

        // ← ИСПРАВЛЕНИЕ: + проверка разных владельцев (player/enemy/boss)
        if (
          bullet1.active &&
          bullet2.active &&
          checkRectCollision(bullet1, bullet2) &&
          bullet1.owner !== bullet2.owner &&
          !isOrbiting(bullet1) &&
          !isOrbiting(bullet2)
        ) {
          bulletCollisionIndices.push(i, j);

          // Центр столкновения
          const midX = (bullet1.x + bullet1.width / 2 + bullet2.x + bullet2.width / 2) / 2;
          const midY = (bullet1.y + bullet1.height / 2 + bullet2.y + bullet2.height / 2) / 2;

          // 1. Основной огненный взрыв
          explosionsRef.current.push({
            x: midX,
            y: midY,
            id: `boom_${Math.random().toString(36).substr(2, 9)}`,
            stage: 15,
            active: true,
            type: 'fire',
          });

          // 2. 6 искр
          for (let k = 0; k < 6; k++) {
            const angle = (k / 6) * Math.PI * 2 + Math.random() * 0.4;
            const dist = 6 + Math.random() * 14;
            const sparkX = midX + Math.cos(angle) * dist;
            const sparkY = midY + Math.sin(angle) * dist;

            explosionsRef.current.push({
              x: sparkX,
              y: sparkY,
              id: `spark_${Math.random().toString(36).substr(2, 9)}`,
              stage: 5 + Math.floor(Math.random() * 4),
              active: true,
              type: 'impact',
            });
          }
        }
      }
    }

    // Деактивируем
    bulletCollisionIndices
      .sort((a, b) => b - a)
      .forEach((idx) => {
        if (bulletsRef.current[idx]) {
          bulletsRef.current[idx].active = false;
        }
      });

    // Filter dead bullets and enemies
    bulletsRef.current = bulletsRef.current.filter((b) => b.active);
    enemiesRef.current = enemiesRef.current.filter((e) => !e.isDead);

    // --- Explosion Updates ---
    explosionsRef.current.forEach((exp) => {
      exp.stage--;
      if (exp.vx) exp.x += exp.vx;
      if (exp.vy) exp.y += exp.vy;

      // BLOOD POOL EXPLOSION LOGIC (End of life)
      if ((exp as any).type === 'blood_pool') {
        if (exp.stage === 1) {
          // About to die
          // Spawn Homing Missiles (6 small ones)
          const missileCount = 6;
          const angleStep = (Math.PI * 2) / missileCount;

          for (let i = 0; i < missileCount; i++) {
            const angle = i * angleStep;
            bulletsRef.current.push({
              x: exp.x,
              y: exp.y,
              width: BULLET_SIZE / 2, // Half size
              height: BULLET_SIZE / 2,
              direction: Direction.DOWN,
              speed: BLOODSEEKER_MISSILE_SPEED, // Slower speed
              owner: 'boss',
              active: true,
              id: Math.random().toString(),
              vx: Math.cos(angle) * BLOODSEEKER_MISSILE_SPEED,
              vy: Math.sin(angle) * BLOODSEEKER_MISSILE_SPEED,
              variant: 'red_snake',
              homing: true,
            });
          }
          // Visual POP
          explosionsRef.current.push({ x: exp.x, y: exp.y, id: Math.random().toString(), stage: 20, active: true, type: 'impact' });
        }
      }

      // BIG BLOOD POOL END LOGIC (Damage on expiry)
      if ((exp as any).type === 'big_blood_pool') {
        if (exp.stage === 1) {
          // EXPLODE
          explosionsRef.current.push({ x: exp.x, y: exp.y, id: Math.random().toString(), stage: 30, active: true, type: 'impact' }); // Big impact visual

          if (!playerRef.current.isDead) {
            const px = playerRef.current.x + playerRef.current.width / 2;
            const py = playerRef.current.y + playerRef.current.height / 2;
            const dx = px - exp.x;
            const dy = py - exp.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < BLOODSEEKER_BIG_POOL_RADIUS) {
              if (!godModeRef.current && (!playerRef.current.invulnerabilityTimer || playerRef.current.invulnerabilityTimer <= 0)) {
                playerRef.current.hp -= 1;
                setPlayerHp(playerRef.current.hp);
                playerRef.current.invulnerabilityTimer = 30;
                if (playerRef.current.hp <= 0) {
                  playerRef.current.isDead = true;
                  setGameState(GameState.GAME_OVER);
                  onPlayerDeath();
                }
              }
            }
          }
        }
      }

      // BLOOD POOL COLLISION CHECK (Still hurts while active)
      if ((exp as any).type === 'blood_pool' && exp.active && !playerRef.current.isDead) {
        // Circle collision with player rect
        const poolRadius = 24; // Increased from 16
        // Player rect center
        const pCx = playerRef.current.x + playerRef.current.width / 2;
        const pCy = playerRef.current.y + playerRef.current.height / 2;

        const dx = pCx - exp.x;
        const dy = pCy - exp.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < poolRadius + playerRef.current.width / 2) {
          // Hit
          if (!godModeRef.current && (!playerRef.current.invulnerabilityTimer || playerRef.current.invulnerabilityTimer <= 0)) {
            playerRef.current.hp -= 1;
            setPlayerHp(playerRef.current.hp);
            playerRef.current.invulnerabilityTimer = 30; // 0.5s invulnerability
            if (playerRef.current.hp <= 0) {
              playerRef.current.isDead = true;
              setGameState(GameState.GAME_OVER);
              onPlayerDeath();
            }
          }
        }
      }

      // VENOM POOL COLLISION CHECK (Lingering toxic puddle damages while active)
      if ((exp as any).type === 'venom_pool' && exp.active && !playerRef.current.isDead) {
        const pCx = playerRef.current.x + playerRef.current.width / 2;
        const pCy = playerRef.current.y + playerRef.current.height / 2;
        const dx = pCx - exp.x;
        const dy = pCy - exp.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < VENOM_POOL_RADIUS + playerRef.current.width / 2) {
          if (!godModeRef.current && (!playerRef.current.invulnerabilityTimer || playerRef.current.invulnerabilityTimer <= 0)) {
            playerRef.current.hp -= 1;
            setPlayerHp(playerRef.current.hp);
            playerRef.current.invulnerabilityTimer = 30;
            if (playerRef.current.hp <= 0) {
              playerRef.current.isDead = true;
              setGameState(GameState.GAME_OVER);
              onPlayerDeath();
            }
          }
        }

        // Small pop when the pool expires
        if (exp.stage === 1) {
          explosionsRef.current.push({
            x: exp.x,
            y: exp.y,
            id: Math.random().toString(),
            stage: 10,
            active: true,
            type: 'impact',
          });
        }
      }

      if (exp.stage <= 0) exp.active = false;
    });
    explosionsRef.current = explosionsRef.current.filter((e) => e.active);

    // --- Check Level Clear ---
    if (enemiesToSpawnRef.current === 0 && enemiesRef.current.length === 0) {
      // End of level
      // fixed bug
      setGameState(GameState.VICTORY);
    }

    setEnemiesLeft(enemiesToSpawnRef.current + enemiesRef.current.length);
  }, [gameState, level, onPlayerDeath, setEnemiesLeft, setGameState, setScore, setPlayerHp]);

  // --- Draw Function ---
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = COLORS.BACKGROUND;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Map
    if (!mapRef.current || mapRef.current.length === 0) return;

    // Time variable for fog animation
    const time = Date.now() / 1000;

    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        const tile = mapRef.current[y][x];
        if (tile === TileType.EMPTY) continue;
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;

        if (tile === TileType.BRICK || tile === TileType.BRICK_DAMAGED || tile === TileType.BRICK_BROKEN) {
          ctx.fillStyle = '#000';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = COLORS.BRICK;
          const rH = TILE_SIZE / 4;
          const bW = TILE_SIZE / 2;
          let visibleBricks = [0, 1, 2, 3, 4, 5, 6, 7];
          if (tile === TileType.BRICK_DAMAGED) visibleBricks = [0, 1, 3, 4, 6, 7];
          else if (tile === TileType.BRICK_BROKEN) visibleBricks = [0, 7, 3, 4];
          let brickIdx = 0;
          for (let row = 0; row < 4; row++) {
            const yPos = py + row * rH;
            if (visibleBricks.includes(brickIdx)) ctx.fillRect(px + 1, yPos + 1, bW - 2, rH - 2);
            brickIdx++;
            if (visibleBricks.includes(brickIdx)) ctx.fillRect(px + bW + 1, yPos + 1, bW - 2, rH - 2);
            brickIdx++;
          }
        } else if (
          tile === TileType.STEEL ||
          tile === TileType.STEEL_DAMAGED_1 ||
          tile === TileType.STEEL_DAMAGED_2 ||
          tile === TileType.STEEL_DAMAGED_3
        ) {
          // Base Steel Block
          ctx.fillStyle = COLORS.STEEL;
          ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
          ctx.strokeStyle = '#FFF';
          ctx.strokeRect(px + 6, py + 6, TILE_SIZE - 12, TILE_SIZE - 12);

          // Cracks Overlay
          ctx.fillStyle = '#000';

          if (tile === TileType.STEEL_DAMAGED_1) {
            // Slight Cracks
            ctx.fillRect(px + 10, py + 10, 4, 12);
            ctx.fillRect(px + 20, py + 15, 6, 2);
          } else if (tile === TileType.STEEL_DAMAGED_2) {
            // Medium Cracks
            ctx.fillRect(px + 8, py + 8, 4, 16);
            ctx.fillRect(px + 18, py + 12, 8, 4);
            ctx.fillRect(px + 12, py + 22, 10, 2);
          } else if (tile === TileType.STEEL_DAMAGED_3) {
            // Heavy Damage
            ctx.fillRect(px + 6, py + 6, 6, 20);
            ctx.fillRect(px + 16, py + 10, 10, 6);
            ctx.fillRect(px + 10, py + 20, 14, 4);
            ctx.fillRect(px + 24, py + 6, 4, 8);
          }
        } else if (tile === TileType.WATER) {
          ctx.fillStyle = COLORS.WATER;
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        } else if (tile === TileType.GRASS) {
          ctx.fillStyle = COLORS.GRASS;
          ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
        } else if (tile === TileType.BASE) {
          const isActive = baseActiveRef.current;
          const c = isActive ? COLORS.BASE : '#555';
          ctx.fillStyle = c;
          ctx.fillRect(px + 8, py + 8, 16, 16);
          ctx.fillRect(px + 2, py + 12, 6, 12);
          ctx.fillRect(px + 24, py + 12, 6, 12);
          ctx.fillRect(px + 12, py + 2, 8, 6);
          if (!isActive) {
            ctx.fillStyle = '#000';
            ctx.fillRect(px + 6, py + 6, 4, 4);
            ctx.fillRect(px + 22, py + 6, 4, 4);
            ctx.fillRect(px + 6, py + 22, 4, 4);
            ctx.fillRect(px + 22, py + 22, 4, 4);
          }
        } else if (tile === TileType.WIRE) {
          // Barbed Wire rendering

          ctx.fillStyle = '#333';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          // Draw X patterns
          ctx.strokeStyle = COLORS.WIRE;
          ctx.lineWidth = 2;
          ctx.beginPath();
          // Cross 1
          ctx.moveTo(px + 4, py + 4);
          ctx.lineTo(px + TILE_SIZE - 4, py + TILE_SIZE - 4);
          ctx.moveTo(px + TILE_SIZE - 4, py + 4);
          ctx.lineTo(px + 4, py + TILE_SIZE - 4);

          // Mini barbs
          ctx.moveTo(px, py + TILE_SIZE / 2);
          ctx.lineTo(px + TILE_SIZE, py + TILE_SIZE / 2);

          ctx.stroke();
        } else if (tile === TileType.FOG) {
          // Fog Block Rendering with Loop Animation
          ctx.save();
          // Clip to tile
          ctx.beginPath();
          ctx.rect(px, py, TILE_SIZE, TILE_SIZE);
          ctx.clip();

          // Base mist
          ctx.fillStyle = 'rgba(220, 220, 220, 0.3)';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          // Moving Mist Puffs
          const driftSpeed = 10;
          const drift = (time * driftSpeed) % TILE_SIZE;
          const driftY = (time * (driftSpeed * 0.5)) % TILE_SIZE;

          ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';

          // Puff 1
          const p1x = px + drift;
          const p1y = py + driftY;
          ctx.beginPath();
          ctx.arc(p1x, p1y, TILE_SIZE / 1.5, 0, Math.PI * 2);
          ctx.fill();

          // Wrap Puff 1
          ctx.beginPath();
          ctx.arc(p1x - TILE_SIZE, p1y - TILE_SIZE, TILE_SIZE / 1.5, 0, Math.PI * 2);
          ctx.fill();

          // Puff 2 (Offset)
          const p2x = px + TILE_SIZE - drift;
          const p2y = py + ((driftY + TILE_SIZE / 2) % TILE_SIZE);
          ctx.beginPath();
          ctx.arc(p2x, p2y, TILE_SIZE / 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();

          // Endless Next Level Block Trigger
        } else if (tile === TileType.ENDLESS_NEXT_LEVEL_BLOCK_TRIGGER) {
          ctx.fillStyle = '#ff4fd8';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = 0.3;
          ctx.strokeRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.globalAlpha = 1;
        }
      }
    }

    // Helper to draw Medusa (Sally Boss)
    const drawMedusa = (tank: Tank) => {
      const cx = tank.x + tank.width / 2;
      const cy = tank.y + tank.height / 2;
      const radius = tank.width / 2;

      // Phase 2: Stone / Petrification look
      const isPetrified = tank.phase === 2;
      const isStunned = tank.stunTimer && tank.stunTimer > 0;
      // Phase 4: Terrifying / Scary look
      const isScary = tank.phase === 4;

      // Appearing State (Rift)
      const isAppearing = tank.introState === 'APPEARING';

      ctx.save();
      ctx.translate(cx, cy);

      // Rotation: If aiming, look at target. Else look in move direction.
      // Phase 4: Spin or look at movement vector
      let rotation = 0;

      if (isAppearing) {
        rotation = 0; // Face right/default during summon
      } else if (isScary) {
        // In Phase 4, look in movement direction (velocity)
        if (tank.vx !== undefined && tank.vy !== undefined) {
          rotation = Math.atan2(tank.vy, tank.vx);
        }
      } else if (tank.specialState && tank.specialState !== 'IDLE' && tank.aimAngle !== undefined) {
        rotation = tank.aimAngle;
      } else {
        // Map Direction enum to radians
        switch (tank.direction) {
          case Direction.RIGHT:
            rotation = 0;
            break;
          case Direction.DOWN:
            rotation = Math.PI / 2;
            break;
          case Direction.LEFT:
            rotation = Math.PI;
            break;
          case Direction.UP:
            rotation = -Math.PI / 2;
            break;
        }
      }

      // Rotate so 0 (Right) aligns with the drawing orientation
      ctx.rotate(rotation);

      // Shake effect when charging/firing
      if (tank.specialState === 'CHARGING' || tank.specialState === 'FIRING' || isScary) {
        const shakeAmt = isScary ? 3 : 2;
        ctx.translate((Math.random() - 0.5) * shakeAmt, (Math.random() - 0.5) * shakeAmt);
      }

      // --- Snakes (Hair) ---
      const time = Date.now() / 200;
      const numSnakes = 12;

      for (let i = 0; i < numSnakes; i++) {
        const baseAngle = Math.PI / 2 + (Math.PI / (numSnakes - 1)) * i;

        // Wiggle logic
        let wiggleOffset = Math.sin(time * 3 + i) * 0.2;
        if (isScary) wiggleOffset = Math.sin(time * 10 + i) * 0.4; // Violent wiggle
        if (isPetrified || isStunned) wiggleOffset = 0; // Frozen

        const currentAngle = baseAngle + wiggleOffset;

        // INCREASED HAIR LENGTH (radius * 1.2 instead of 0.8)
        const len = radius * 1.2;
        const sx = Math.cos(currentAngle) * (radius * 0.6);
        const sy = Math.sin(currentAngle) * (radius * 0.6);
        const ex = Math.cos(currentAngle) * (radius + len);
        const ey = Math.sin(currentAngle) * (radius + len);

        // COLOR LOGIC
        let snakeColor = '#2E8B57'; // Normal Green
        if (isPetrified || isStunned) snakeColor = '#555';
        else if (isScary) snakeColor = '#1a0500';

        ctx.strokeStyle = snakeColor;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        // Quadratic curve for snake shape
        const cpX = Math.cos(currentAngle + wiggleOffset) * (radius + len / 2);
        const cpY = Math.sin(currentAngle + wiggleOffset) * (radius + len / 2);
        ctx.quadraticCurveTo(cpX, cpY, ex, ey);
        ctx.stroke();

        // Head
        let headColor = '#006400';
        if (isPetrified || isStunned) headColor = '#444';
        else if (isScary) headColor = '#330000';

        ctx.fillStyle = headColor;
        ctx.beginPath();
        ctx.arc(ex, ey, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- Face Base ---
      let faceColor = '#8FBC8F'; // Default green
      if (isPetrified || isStunned) faceColor = '#777'; // Stone
      else if (isScary) faceColor = '#2F4F4F'; // Dark Slate (Scary)
      else if (tank.specialState === 'CHARGING') faceColor = '#6B8E23';

      ctx.fillStyle = faceColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.7, radius * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();

      // --- Facial Features (Oriented to face Right) ---

      // Eyes
      let eyeColor = '#FF0000'; // Default Red
      let eyeGlow = 0;

      if (isPetrified || isStunned) {
        eyeColor = '#555';
        eyeGlow = 0;
      } else if (isScary) {
        eyeColor = '#FF0000';
        eyeGlow = 30;
      } else if (tank.specialState === 'CHARGING' || tank.specialState === 'FIRING') {
        eyeColor = '#FF0000';
        eyeGlow = 20;
      }

      ctx.fillStyle = eyeColor;
      ctx.shadowColor = eyeColor;
      ctx.shadowBlur = eyeGlow;

      // Eyes position relative to center (facing right)
      ctx.beginPath();
      // Scary eyes might be larger or slanted
      if (isScary) {
        ctx.ellipse(radius * 0.3, -radius * 0.25, 7, 10, -0.2, 0, Math.PI * 2); // Angry slant
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(radius * 0.3, radius * 0.25, 7, 10, 0.2, 0, Math.PI * 2); // Angry slant
        ctx.fill();
      } else {
        ctx.ellipse(radius * 0.3, -radius * 0.25, 5, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(radius * 0.3, radius * 0.25, 5, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;

      // Mouth
      let mouthColor = '#004d00';
      if (isPetrified || isStunned) mouthColor = '#333';

      ctx.strokeStyle = mouthColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (isScary) {
        // Scream mouth
        ctx.fillStyle = '#000';
        ctx.ellipse(radius * 0.4, 0, 10, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        // Teeth
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.moveTo(radius * 0.4, -15);
        ctx.lineTo(radius * 0.45, -5);
        ctx.lineTo(radius * 0.35, -5);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(radius * 0.4, 15);
        ctx.lineTo(radius * 0.45, 5);
        ctx.lineTo(radius * 0.35, 5);
        ctx.fill();
      } else if (tank.specialState === 'FIRING') {
        // Open mouth (O shape)
        ctx.fillStyle = '#330000';
        ctx.ellipse(radius * 0.4, 0, 8, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Angry Mouth (Line)
        ctx.moveTo(radius * 0.4, -radius * 0.15);
        ctx.quadraticCurveTo(radius * 0.5, 0, radius * 0.4, radius * 0.15);
        ctx.stroke();
      }

      ctx.restore();
    };

    // Helper to draw Tank
    const drawTank = (tank: Tank, color: string, detailColor: string = '#333') => {
      let drawY = tank.y;
      let drawX = tank.x;

      // Handle Intro (DORMANT state: Boss is invisible/in shadows until fog lifts)
      if (tank.introState === 'DORMANT') {
        return; // Invisible when dormant (covered by fog)
      }

      // --- APPEARING ANIMATION (Portal Rise) ---
      if (tank.introState === 'APPEARING') {
        const timeLeft = tank.introTimer || 0;
        const progress = 1 - timeLeft / SALLY_APPEAR_DURATION; // 0 to 1

        // Draw Portal/Void on ground
        ctx.save();
        ctx.translate(drawX + tank.width / 2, drawY + tank.height / 2);
        ctx.scale(progress, progress); // Portal grows
        ctx.beginPath();
        ctx.ellipse(0, 0, tank.width * 0.8, tank.height * 0.3, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#1a001a'; // Dark void
        ctx.fill();
        ctx.strokeStyle = '#4b0082'; // Indigo glow
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        // Adjust Tank drawing parameters for rising effect
        ctx.globalAlpha = progress; // Fade in
        const riseOffset = (1 - progress) * 20; // Rise from below (20px)
        drawY += riseOffset;
      }

      // --- SALLY SPECIAL RENDER ---
      if (tank.id === 'SALLY') {
        // Draw Tank Chassis under Medusa
        // Reuse standard tank drawing logic but specialized color
        const isPetrified = tank.phase === 2;
        const isStunned = tank.stunTimer && tank.stunTimer > 0;

        let chassisColor = tank.phase === 4 ? '#220000' : '#4b5320'; // Dark red or olive
        if (isPetrified || isStunned) chassisColor = '#555';

        ctx.save();
        // Translate for tank chassis
        const cx = drawX + tank.width / 2;
        const cy = drawY + tank.height / 2;
        ctx.translate(cx, cy);

        // Rotate chassis if moving
        // In Phase 4, rotate to movement
        let chassisRot = 0;
        if (tank.phase === 4 && tank.vx !== undefined && tank.vy !== undefined) {
          chassisRot = Math.atan2(tank.vy, tank.vx) + Math.PI / 2;
          ctx.rotate(chassisRot - Math.PI / 2);
        } else {
          // Standard Axis Aligned rotation based on direction
          if (tank.direction === Direction.RIGHT) chassisRot = 0;
          else if (tank.direction === Direction.DOWN) chassisRot = Math.PI / 2;
          else if (tank.direction === Direction.LEFT) chassisRot = Math.PI;
          else if (tank.direction === Direction.UP) chassisRot = -Math.PI / 2;

          ctx.rotate(chassisRot);
        }

        // Simple chassis rect (drawn as if facing RIGHT because we rotate)
        // Original code drew vertically, let's adapt standard shape to rotate
        // Base shape (horizontal)
        ctx.fillStyle = chassisColor;
        ctx.fillRect(-tank.width / 2 + 2, -tank.height / 2 + 2, tank.width - 4, tank.height - 4);

        // Treads (Top and Bottom when facing right)
        ctx.fillStyle = '#111';
        ctx.fillRect(-tank.width / 2, -tank.height / 2, tank.width, 6);
        ctx.fillRect(-tank.width / 2, tank.height / 2 - 6, tank.width, 6);

        ctx.restore();

        // Draw Head
        drawMedusa(tank);

        // DRAW LASER BEAM (Needs global coords, so we draw it here after Medusa returns context)
        if (tank.specialState === 'FIRING' && tank.aimAngle !== undefined) {
          const cx = tank.x + tank.width / 2;
          const cy = tank.y + tank.height / 2;
          const length = 1000;
          const lx = cx + Math.cos(tank.aimAngle) * length;
          const ly = cy + Math.sin(tank.aimAngle) * length;

          ctx.save();
          ctx.shadowColor = '#FF0000';
          ctx.shadowBlur = 30;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(lx, ly);
          ctx.lineWidth = SALLY_LASER_WIDTH + Math.random() * 4;
          ctx.strokeStyle = '#FF0000';
          ctx.globalAlpha = 0.8 + Math.random() * 0.2;
          ctx.stroke();

          // Core
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(lx, ly);
          ctx.lineWidth = SALLY_LASER_WIDTH / 3;
          ctx.strokeStyle = '#FFFFFF';
          ctx.stroke();
          ctx.restore();
        }

        // Reset Alpha from APPEARING
        if (tank.introState === 'APPEARING') {
          ctx.globalAlpha = 1;
        }
        return;
      }

      // VENOM RENDER (toxic singularity)
      if (tank.id === 'VENOM') {
        const cx = drawX + tank.width / 2;
        const cy = drawY + tank.height / 2;
        const isPhase2 = tank.venomPhase === 2 || tank.hp <= tank.maxHp / 2;
        const time = Date.now() / 1000;
        const pulse = Math.sin(time * (isPhase2 ? 6 : 3)) * 0.1 + 1;

        ctx.save();
        ctx.translate(cx, cy);

        // Outer toxic glow
        ctx.fillStyle = isPhase2 ? 'rgba(166, 255, 0, 0.16)' : 'rgba(57, 255, 20, 0.12)';
        ctx.beginPath();
        ctx.arc(0, 0, (tank.width / 1.15) * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Rotating accretion disk
        ctx.save();
        ctx.rotate(time * (isPhase2 ? 1.5 : 0.7));
        ctx.fillStyle = isPhase2 ? 'rgba(180, 255, 40, 0.55)' : 'rgba(0, 220, 120, 0.45)';
        ctx.beginPath();
        ctx.ellipse(0, 0, (tank.width / 1.1) * pulse, tank.height / 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(60, 0, 90, 0.65)';
        ctx.beginPath();
        ctx.ellipse(0, 0, (tank.width / 1.5) * pulse, tank.height / 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Singularity core
        ctx.fillStyle = '#050008';
        ctx.beginPath();
        ctx.arc(0, 0, tank.width / 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Glowing event-horizon rim
        ctx.strokeStyle = isPhase2 ? '#A6FF00' : '#39FF14';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, tank.width / 3.2, 0, Math.PI * 2);
        ctx.stroke();

        // Orbiting venom globs
        const orbCount = isPhase2 ? 8 : 6;
        for (let i = 0; i < orbCount; i++) {
          const angle = time * (isPhase2 ? 2.0 : 1.2) + (i / orbCount) * Math.PI * 2;
          const dist = (tank.width / 2.2) * pulse + Math.sin(time * 3 + i) * 4;
          const ox = Math.cos(angle) * dist;
          const oy = Math.sin(angle) * dist;
          ctx.fillStyle = isPhase2 ? 'rgba(200, 255, 80, 0.9)' : 'rgba(120, 255, 80, 0.8)';
          ctx.beginPath();
          ctx.arc(ox, oy, 3 + Math.sin(time * 4 + i) * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Black Hole event visuals
        const eventActive = !!tank.venomEventActive;
        const eventSoon =
          tank.venomPhase === 2 &&
          !eventActive &&
          (tank.venomEventTimer || 0) > VENOM_BLACKHOLE_INTERVAL - 60 &&
          tank.introState === 'FIGHT';

        if (eventActive) {
          ctx.save();
          ctx.rotate(-time * 4);
          for (let ring = 0; ring < 3; ring++) {
            const r = tank.width / 2 + 12 + ring * 16 + Math.sin(time * 8 + ring) * 4;
            ctx.strokeStyle = `rgba(166, 255, 0, ${0.55 - ring * 0.12})`;
            ctx.lineWidth = 3 - ring * 0.5;
            ctx.beginPath();
            ctx.arc(0, 0, r, ring * 1.8, ring * 1.8 + Math.PI * 1.25);
            ctx.stroke();
          }
          ctx.restore();

          // Bright event-horizon pulse
          ctx.strokeStyle = `rgba(230, 255, 170, ${0.45 + Math.sin(time * 15) * 0.25})`;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, tank.width / 2.6, 0, Math.PI * 2);
          ctx.stroke();
        } else if (eventSoon) {
          // Telegraph the upcoming Black Hole event
          ctx.strokeStyle = `rgba(166, 255, 0, ${0.35 + Math.sin(time * 20) * 0.25})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, tank.width / 2 + 10, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Warning ring before firing
        if (tank.cooldown > 0 && tank.cooldown < 15 && tank.introState === 'FIGHT') {
          ctx.strokeStyle = `rgba(166, 255, 0, ${0.4 + Math.sin(time * 20) * 0.2})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, tank.width / 2 + 4, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
        return;
      }

      // --- BLOODSEEKER RENDER ---
      // Если закоментить блудсикер будет с дефолтным скином.
      if (tank.id === 'BLOODSEEKER') {
        const cx = drawX + tank.width / 2;
        const cy = drawY + tank.height / 2;

        ctx.save();
        ctx.translate(cx, cy);

        // Rotation based on movement direction
        let rot = 0;
        switch (tank.direction) {
          case Direction.RIGHT:
            rot = 0;
            break;
          case Direction.DOWN:
            rot = Math.PI / 2;
            break;
          case Direction.LEFT:
            rot = Math.PI;
            break;
          case Direction.UP:
            rot = -Math.PI / 2;
            break;
        }
        ctx.rotate(rot);

        // Intense shake if preparing bite OR if in rage mode
        if (tank.biteState === 'PRE_BITE' || (tank.rageTimer && tank.rageTimer > 0)) {
          // Heavier shake
          ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);
        }

        // Отрисовка тела танка BLOODSEEKERа
        // BLOODSEEKER RENDER
        // Body (Aggressive Red Shape)
        ctx.fillStyle = '#FFFFFF'; // Dark Red
        // Flash white if hit OR if in Rage
        const hitFlash = tank.wireHitTimer && tank.wireHitTimer > 0;
        const rageFlash = tank.rageTimer && tank.rageTimer > 0;

        if (hitFlash && Math.floor(Date.now() / 50) % 2 === 0) {
          ctx.fillStyle = '#FFFFFF';
        } else if (rageFlash) {
          // Pulse bright red in rage
          const pulse = Math.floor(Date.now() / 100) % 2 === 0;
          ctx.fillStyle = pulse ? '#FF0000' : '#8B0000';
        }

        // Main body
        ctx.fillRect(-tank.width / 2, -tank.height / 2 + 4, tank.width, tank.height - 8);

        // Treads
        ctx.fillStyle = '#220000'; // Almost black red
        ctx.fillRect(-tank.width / 2, -tank.height / 2, tank.width, 6); // Top tread
        ctx.fillRect(-tank.width / 2, tank.height / 2 - 6, tank.width, 6); // Bottom tread

        // Spikes (Melee Weapon) on the front (Right side in local space)
        // THESE ARE THE "GREY FANGS/TEETH"
        ctx.fillStyle = '#C0C0C0'; // Silver
        ctx.beginPath();
        // Spike 1
        ctx.moveTo(tank.width / 2, -10);
        ctx.lineTo(tank.width / 2 + 15, -5);
        ctx.lineTo(tank.width / 2, 0);
        // Spike 2
        ctx.lineTo(tank.width / 2 + 20, 0); // Big center spike
        ctx.lineTo(tank.width / 2, 5);
        // Spike 3
        ctx.lineTo(tank.width / 2 + 15, 10);
        ctx.lineTo(tank.width / 2, 10);
        ctx.fill();

        // Turret (Non-functional but visual)
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(-5, 0, 12, 0, Math.PI * 2);
        ctx.fill();

        // Blood Splatter Decor on Tank
        ctx.fillStyle = '#500000';
        ctx.beginPath();
        ctx.arc(5, 5, 4, 0, Math.PI * 2);
        ctx.arc(-8, -4, 3, 0, Math.PI * 2);
        ctx.fill();

        // MOUTH ANIMATION (JAW)
        // Positioned at front (x > tank.width/2), larger than boss
        if (tank.biteState === 'PRE_BITE' || tank.biteState === 'BITING') {
          const jawSize = tank.width * 1.2;
          const jawOffset = tank.width / 2;
          const jawOpenAmount = tank.biteState === 'PRE_BITE' ? 20 + Math.sin(Date.now() / 50) * 5 : 25; // Wiggle or Wide open

          ctx.save();
          ctx.translate(jawOffset, 0); // Move to front

          // Draw Upper Jaw
          ctx.fillStyle = '#111'; // Inner Mouth
          ctx.strokeStyle = '#8B0000'; // Flesh Rim
          ctx.lineWidth = 2;

          ctx.save();
          ctx.rotate(-Math.PI / 8); // Tilt up slightly
          ctx.translate(0, -jawOpenAmount / 2);

          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(jawSize, -10); // Long snout
          ctx.lineTo(jawSize - 5, 5);
          ctx.lineTo(0, 5);
          ctx.fill();
          ctx.stroke();

          // Upper Teeth
          ctx.fillStyle = '#EEE';
          for (let t = 0; t < 5; t++) {
            const tx = 10 + t * 8;
            ctx.beginPath();
            ctx.moveTo(tx, 5);
            ctx.lineTo(tx + 3, 15);
            ctx.lineTo(tx + 6, 5);
            ctx.fill();
          }
          ctx.restore();

          // Draw Lower Jaw
          ctx.save();
          ctx.rotate(Math.PI / 8); // Tilt down slightly
          ctx.translate(0, jawOpenAmount / 2);

          ctx.fillStyle = '#111';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(jawSize, 10);
          ctx.lineTo(jawSize - 5, -5);
          ctx.lineTo(0, -5);
          ctx.fill();
          ctx.stroke();

          // Lower Teeth
          ctx.fillStyle = '#EEE';
          for (let t = 0; t < 5; t++) {
            const tx = 12 + t * 8;
            ctx.beginPath();
            ctx.moveTo(tx, -5);
            ctx.lineTo(tx + 3, -15);
            ctx.lineTo(tx + 6, -5);
            ctx.fill();
          }
          ctx.restore();

          ctx.restore();
        }

        ctx.restore();
        return;
      }

      // --- PUDGE RENDER (Level 6: Butcher Tank) ---
      if (tank.id === 'PUDGE') {
        const cx = drawX + tank.width / 2;
        const cy = drawY + tank.height / 2;
        const time = Date.now() / 1000;
        const isPhase2 = tank.pudgePhase === 2 || tank.hp <= tank.maxHp / 2;
        const rotRadius = isPhase2 ? PUDGE_PHASE2_ROT_RADIUS : PUDGE_ROT_RADIUS;
        const inFight = tank.introState === 'FIGHT';

        // 1. Rot aura (world space)
        if (inFight) {
          const pulse = 1 + Math.sin(time * (isPhase2 ? 6 : 3)) * 0.05;
          const auraR = rotRadius * pulse;
          ctx.save();
          const grad = ctx.createRadialGradient(cx, cy, tank.width * 0.25, cx, cy, auraR);
          grad.addColorStop(0, isPhase2 ? 'rgba(150, 255, 50, 0.30)' : 'rgba(100, 220, 60, 0.24)');
          grad.addColorStop(0.7, isPhase2 ? 'rgba(90, 180, 20, 0.14)' : 'rgba(70, 150, 40, 0.10)');
          grad.addColorStop(1, 'rgba(40, 100, 20, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = isPhase2 ? 'rgba(182, 255, 59, 0.6)' : 'rgba(124, 252, 0, 0.45)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 8]);
          ctx.lineDashOffset = -time * 20;
          ctx.beginPath();
          ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          const bubbleCount = isPhase2 ? 10 : 7;
          for (let i = 0; i < bubbleCount; i++) {
            const a = time * (0.5 + i * 0.07) + i * 1.7;
            const rr = auraR * (0.35 + ((i * 37) % 50) / 100);
            const bx = cx + Math.cos(a) * rr;
            const by = cy + Math.sin(a * 1.3) * rr * 0.8;
            ctx.fillStyle = isPhase2 ? 'rgba(190, 255, 80, 0.35)' : 'rgba(150, 230, 90, 0.25)';
            ctx.beginPath();
            ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 2. Tank chassis (rotated to face movement/aim direction)
        let rot = 0;
        switch (tank.direction) {
          case Direction.RIGHT:
            rot = 0;
            break;
          case Direction.DOWN:
            rot = Math.PI / 2;
            break;
          case Direction.LEFT:
            rot = Math.PI;
            break;
          case Direction.UP:
            rot = -Math.PI / 2;
            break;
        }

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);

        if (
          tank.pudgeDismemberState === 'WINDUP' ||
          tank.pudgeHookState === 'AIMING' ||
          tank.pudgeDismemberState === 'BITE'
        ) {
          const shake = tank.pudgeDismemberState === 'BITE' ? 4 : 2.5;
          ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        }

        const w = tank.width;
        const h = tank.height;

        // Heavy treads
        ctx.fillStyle = '#141414';
        ctx.fillRect(-w / 2, -h / 2 + 2, w, 10);
        ctx.fillRect(-w / 2, h / 2 - 12, w, 10);
        ctx.fillStyle = '#3d3d3d';
        for (let i = -w / 2 + 4; i < w / 2 - 4; i += 8) {
          ctx.fillRect(i, -h / 2 + 3, 4, 8);
          ctx.fillRect(i, h / 2 - 11, 4, 8);
        }

        // Rusty butcher hull
        const hullGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
        hullGrad.addColorStop(0, isPhase2 ? '#7a2e1f' : '#6b4a32');
        hullGrad.addColorStop(0.5, isPhase2 ? '#542016' : '#4d3424');
        hullGrad.addColorStop(1, isPhase2 ? '#3b130d' : '#332218');
        ctx.fillStyle = hullGrad;
        ctx.fillRect(-w / 2 + 4, -h / 2 + 10, w - 8, h - 20);
        ctx.strokeStyle = '#1b0f0a';
        ctx.lineWidth = 3;
        ctx.strokeRect(-w / 2 + 4, -h / 2 + 10, w - 8, h - 20);

        // Rivets
        ctx.fillStyle = '#c9a36b';
        for (const rx of [-w / 2 + 10, w / 2 - 10]) {
          for (const ry of [-h / 2 + 16, h / 2 - 16]) {
            ctx.beginPath();
            ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Butcher belly apron with stitches and blood stains
        ctx.fillStyle = isPhase2 ? '#9c3b2e' : '#8f5a44';
        ctx.beginPath();
        ctx.ellipse(-4, 0, w * 0.22, h * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2a1610';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.strokeStyle = '#e8d8b0';
        ctx.lineWidth = 1.5;
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(-4 + i * 7, -h * 0.11);
          ctx.lineTo(-4 + i * 7, h * 0.11);
          ctx.stroke();
        }

        ctx.fillStyle = 'rgba(120, 0, 0, 0.75)';
        for (const [sx, sy, sr] of [
          [-10, -6, 4],
          [2, 8, 3],
          [4, -9, 2.5],
        ]) {
          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }

        // Turret ring and hook cannon
        ctx.fillStyle = '#2b2b2b';
        ctx.beginPath();
        ctx.arc(w * 0.18, 0, w * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isPhase2 ? '#ff5a2a' : '#7a6a55';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#3a2f26';
        ctx.fillRect(w * 0.18, -6, w * 0.32, 12);
        ctx.fillStyle = '#666';
        ctx.fillRect(w * 0.18, -4, w * 0.32, 3);

        // Glowing butcher eyes
        const eyeColor = isPhase2 ? '#ff3b1f' : '#9dff3a';
        const eyeGlow =
          tank.pudgeDismemberState === 'WINDUP' || tank.pudgeDismemberState === 'BITE'
            ? 18
            : tank.pudgeHookState === 'AIMING'
            ? 14
            : 8;
        ctx.fillStyle = eyeColor;
        ctx.shadowColor = eyeColor;
        ctx.shadowBlur = eyeGlow;
        ctx.beginPath();
        ctx.arc(w * 0.18, -h * 0.16, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w * 0.18, h * 0.16, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Exhaust chimneys at the back with toxic smoke
        ctx.fillStyle = '#262626';
        ctx.fillRect(-w * 0.42, -h * 0.34, 8, 16);
        ctx.fillRect(-w * 0.42, h * 0.16, 8, 16);
        ctx.fillStyle = isPhase2 ? 'rgba(182, 255, 59, 0.5)' : 'rgba(140, 220, 110, 0.4)';
        for (let i = 0; i < 3; i++) {
          const p = (time * 0.8 + i * 0.33) % 1;
          ctx.beginPath();
          ctx.arc(-w * 0.42 - p * 10, -h * 0.34 - p * 14, 3 + p * 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(-w * 0.42 - p * 10, h * 0.3 - p * 14, 3 + p * 5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Dismember grinder jaws
        if (tank.pudgeDismemberState === 'WINDUP' || tank.pudgeDismemberState === 'BITE') {
          const open = tank.pudgeDismemberState === 'WINDUP' ? 6 + Math.sin(time * 30) * 4 : 16;
          ctx.save();
          ctx.translate(w / 2, 0);
          ctx.fillStyle = '#2a0a05';
          ctx.strokeStyle = '#c0c0c0';
          ctx.lineWidth = 2;
          // Upper jaw
          ctx.beginPath();
          ctx.moveTo(-4, -10);
          ctx.lineTo(18, -10 - open);
          ctx.lineTo(18, -2 - open * 0.5);
          ctx.lineTo(-4, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Lower jaw
          ctx.beginPath();
          ctx.moveTo(-4, 10);
          ctx.lineTo(18, 10 + open);
          ctx.lineTo(18, 2 + open * 0.5);
          ctx.lineTo(-4, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Teeth
          ctx.fillStyle = '#eee';
          for (let i = 0; i < 4; i++) {
            const tx = 0 + i * 4.5;
            ctx.beginPath();
            ctx.moveTo(tx, -4 - open * 0.2);
            ctx.lineTo(tx + 2, 2 - open * 0.2);
            ctx.lineTo(tx + 4, -4 - open * 0.2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(tx, 4 + open * 0.2);
            ctx.lineTo(tx + 2, -2 + open * 0.2);
            ctx.lineTo(tx + 4, 4 + open * 0.2);
            ctx.fill();
          }
          ctx.restore();
        }

        ctx.restore(); // end rotated chassis

        // 3. Meat Hook chain and telegraph (world space)
        const hState = tank.pudgeHookState;
        const angle = tank.pudgeHookAngle || 0;
        if (inFight && hState === 'AIMING') {
          const maxLen = isPhase2 ? PUDGE_PHASE2_HOOK_MAX_LENGTH : PUDGE_HOOK_MAX_LENGTH;
          ctx.save();
          ctx.strokeStyle = `rgba(255, 70, 40, ${0.35 + Math.sin(time * 25) * 0.2})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([10, 8]);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(angle) * maxLen, cy + Math.sin(angle) * maxLen);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        } else if (inFight && (hState === 'EXTENDING' || hState === 'RETRACTING')) {
          const len = Math.max(tank.width / 2, tank.pudgeHookLength || 0);
          const tipX = cx + Math.cos(angle) * len;
          const tipY = cy + Math.sin(angle) * len;

          ctx.save();
          // Chain links
          ctx.strokeStyle = '#9a9a9a';
          ctx.lineWidth = 3;
          const linkStep = 12;
          const linkCount = Math.floor(len / linkStep);
          for (let i = 0; i < linkCount; i++) {
            const lx = cx + Math.cos(angle) * (i * linkStep + 6);
            const ly = cy + Math.sin(angle) * (i * linkStep + 6);
            ctx.beginPath();
            ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Hook head
          ctx.translate(tipX, tipY);
          ctx.rotate(angle);
          ctx.fillStyle = isPhase2 ? '#ff7040' : '#c0c0c0';
          ctx.strokeStyle = '#222';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-10, -3);
          ctx.lineTo(10, -3);
          ctx.quadraticCurveTo(22, -3, 22, -14);
          ctx.lineTo(15, -14);
          ctx.quadraticCurveTo(15, -9, 10, -9);
          ctx.lineTo(-10, -9);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Lower barb
          ctx.beginPath();
          ctx.moveTo(4, -2);
          ctx.lineTo(11, 11);
          ctx.lineTo(7, 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        if (tank.introState === 'APPEARING') {
          ctx.globalAlpha = 1;
        }
        return;
      }

      // Handle Pulsation (Intro Idle)
      let scale = 1;

      ctx.save();
      const cx = drawX + tank.width / 2;
      const cy = drawY + tank.height / 2;
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);

      ctx.fillStyle = color;
      ctx.fillRect(drawX + 4, drawY + 4, tank.width - 8, tank.height - 8);
      ctx.fillStyle = '#000';
      if (tank.direction === Direction.UP || tank.direction === Direction.DOWN) {
        ctx.fillRect(drawX, drawY, 6, tank.height);
        ctx.fillRect(drawX + tank.width - 6, drawY, 6, tank.height);
        ctx.fillStyle = detailColor;
        for (let i = 0; i < tank.height; i += 4) {
          ctx.fillRect(drawX, drawY + i, 6, 2);
          ctx.fillRect(drawX + tank.width - 6, drawY + i, 6, 2);
        }
      } else {
        ctx.fillRect(drawX, drawY, tank.width, 6);
        ctx.fillRect(drawX, drawY + tank.height - 6, tank.width, 6);
        ctx.fillStyle = detailColor;
        for (let i = 0; i < tank.width; i += 4) {
          ctx.fillRect(drawX + i, drawY, 2, 6);
          ctx.fillRect(drawX + i, drawY + tank.height - 6, 2, 6);
        }
      }
      ctx.fillStyle = color;
      ctx.fillRect(drawX + 8, drawY + 8, tank.width - 16, tank.height - 16);
      ctx.fillStyle = '#000';
      ctx.fillRect(drawX + 12, drawY + 12, tank.width - 24, tank.height - 24);
      ctx.fillStyle = '#EEE';
      const centerX = drawX + tank.width / 2;
      const centerY = drawY + tank.height / 2;
      const barrelWidth = tank.width > 32 ? 8 : 4; // Thicker barrel for boss
      const barrelLen = tank.width > 32 ? 22 : 14;

      if (tank.direction === Direction.UP) ctx.fillRect(centerX - barrelWidth / 2, centerY - barrelLen, barrelWidth, barrelLen);
      else if (tank.direction === Direction.DOWN) ctx.fillRect(centerX - barrelWidth / 2, centerY, barrelWidth, barrelLen);
      else if (tank.direction === Direction.LEFT) ctx.fillRect(centerX - barrelLen, centerY - barrelWidth / 2, barrelLen, barrelWidth);
      else if (tank.direction === Direction.RIGHT) ctx.fillRect(centerX, centerY - barrelWidth / 2, barrelLen, barrelWidth);

      ctx.restore();

      // Reset Shadow
      ctx.shadowBlur = 0;
    };

    if (!playerRef.current.isDead) {
      // Flash player if low health (1 HP) or Invulnerable (blink fast)
      // If invulnerable, flicker every 4 frames (2 on, 2 off)
      const isInvulnerable = playerRef.current.invulnerabilityTimer && playerRef.current.invulnerabilityTimer > 0;
      const shouldDraw = isInvulnerable
        ? Math.floor(playerRef.current.invulnerabilityTimer / 2) % 2 === 0
        : playerRef.current.hp > 1 || Math.floor(Date.now() / 100) % 2 === 0;

      if (shouldDraw) {
        drawTank(playerRef.current, COLORS.PLAYER);

        // Draw God Mode Text if active
        if (godModeRef.current) {
          ctx.fillStyle = '#FFD700'; // Gold
          ctx.font = "10px 'Press Start 2P'";
          ctx.textAlign = 'center';
          ctx.fillText('GOD', playerRef.current.x + TANK_SIZE / 2, playerRef.current.y - 8);
        }
      }
    }

    // Draw Enemies (including Boss, but without health bar above)
    enemiesRef.current.forEach((e) => {
      if (e.type === 'boss') {
        const isEnraged = e.hp <= e.maxHp / 2;
        const mainColor = isEnraged ? '#FF4500' : COLORS.BOSS; // Brighter red/orange when enraged
        const detailColor = isEnraged ? '#FFFF00' : COLORS.BOSS_DETAIL;
        drawTank(e, mainColor, detailColor);

        // --- BLOODSEEKER TENTACLES RENDER ---
        if (e.id === 'BLOODSEEKER' && e.tentacles) {
          const cx = e.x + e.width / 2;
          const cy = e.y + e.height / 2;

          // Draw behind boss (but function order is tricky, so we draw on top here for visibility or modify layering)
          // Let's draw them here.
          ctx.save();
          ctx.strokeStyle = '#500000'; // Dark blood red
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';

          e.tentacles.forEach((t) => {
            const tx = cx + Math.cos(t.angle + Math.sin(t.wigglePhase) * 0.2) * t.length;
            const ty = cy + Math.sin(t.angle + Math.sin(t.wigglePhase) * 0.2) * t.length;

            // Bezier curve for organic look
            const midX = (cx + tx) / 2 + Math.cos(t.wigglePhase * 1.5) * 10;
            const midY = (cy + ty) / 2 + Math.sin(t.wigglePhase * 1.5) * 10;

            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.quadraticCurveTo(midX, midY, tx, ty);
            ctx.stroke();

            // Tip
            ctx.fillStyle = '#8B0000';
            ctx.beginPath();
            ctx.arc(tx, ty, 4, 0, Math.PI * 2);
            ctx.fill();
          });

          ctx.restore();
        }
      } else {
        drawTank(e, COLORS.ENEMY);
      }
    });

    bulletsRef.current.forEach((b) => {
      if (b.variant === 'glasscannon') {
        // Draw Spear
        ctx.fillStyle = '#FF0000'; // Red

        // Calculate rotation for drawing
        const angle = Math.atan2(b.vy || 0, b.vx || 0);
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);

        // Draw Spear Shape (Triangular/Long) relative to center
        const length = b.width; // 12
        const width = b.height; // 4

        ctx.beginPath();
        // Arrowhead/Spear tip
        ctx.moveTo(length / 2, 0);
        ctx.lineTo(-length / 2, -width / 2);
        ctx.lineTo(-length / 2 + 2, 0); // Indent
        ctx.lineTo(-length / 2, width / 2);
        ctx.closePath();
        ctx.fill();

        // Glow effect
        ctx.shadowColor = '#FF0000';
        ctx.shadowBlur = 10;
        ctx.stroke();

        ctx.restore();
      } else if (b.variant === 'red_snake') {
        // Draw Small Red Orb
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(b.x + b.width / 2, b.y + b.height / 2, b.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = '#FF0000';
        ctx.shadowBlur = 5;
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (b.variant === 'moon_disc') {
        // Draw Moon Disc
        ctx.fillStyle = '#E0F7FA'; // Pale Cyan/White
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;

        ctx.save();
        ctx.shadowColor = '#00FFFF';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, b.width / 2, 0, Math.PI * 2);
        ctx.fill();

        // Crescent effect
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(cx - 2, cy - 2, b.width / 2 - 1, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      } else if (b.variant === 'venom') {
        // Toxic venom glob
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;

        ctx.save();

        // Curved flight trail during Black Hole launch
        if (b.venomOrbitState === 'LAUNCH' && b.venomArcAngle !== undefined) {
          ctx.strokeStyle = 'rgba(124, 252, 0, 0.4)';
          ctx.lineWidth = Math.max(2, b.width * 0.6);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx - Math.cos(b.venomArcAngle) * b.width * 1.8, cy - Math.sin(b.venomArcAngle) * b.width * 1.8);
          ctx.stroke();
        }

        ctx.shadowColor = '#39FF14';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#39FF14';
        ctx.beginPath();
        ctx.arc(cx, cy, b.width / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#E8FFD0';
        ctx.beginPath();
        ctx.arc(cx - b.width / 6, cy - b.height / 6, b.width / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (b.variant === 'pudge_bile') {
        // Pudge toxic bile glob
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;
        ctx.save();
        ctx.shadowColor = '#B6FF3B';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#6B8E23';
        ctx.beginPath();
        ctx.arc(cx, cy, b.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#D9FFA0';
        ctx.beginPath();
        ctx.arc(cx - b.width / 6, cy - b.height / 6, b.width / 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = COLORS.BULLET;
        ctx.beginPath();
        ctx.fillRect(b.x, b.y, b.width, b.height);
      }
    });

    explosionsRef.current.forEach((exp) => {
      if ((exp as any).type === 'heal') {
        // Draw healing text
        ctx.fillStyle = '#00FF00'; // Green
        ctx.font = "12px 'Press Start 2P'";
        ctx.fillText('HEAL', exp.x, exp.y - (20 - exp.stage));
      } else if ((exp as any).type === 'smoke') {
        // Draw gray smoke
        ctx.fillStyle = `rgba(150, 150, 150, ${exp.stage / 23})`; // Slower fade (divide by maxStage)
        const size = (23 - exp.stage) * 2; // Adjusted size growth for longer duration
        ctx.beginPath();
        ctx.arc(exp.x, exp.y, Math.max(0, size), 0, Math.PI * 2);
        ctx.fill();
      } else if ((exp as any).type === 'saliva') {
        // New Saliva Particle
        ctx.fillStyle = `rgba(200, 200, 200, ${exp.stage / 15})`;
        ctx.beginPath();
        ctx.arc(exp.x, exp.y, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if ((exp as any).type === 'boss_aura') {
        // Boss Aura Particles
        const alpha = exp.stage / 30;
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`; // Black core
        ctx.beginPath();
        const size = (30 - exp.stage) / 2;
        ctx.arc(exp.x, exp.y, Math.max(0, size), 0, Math.PI * 2);
        ctx.fill();
        // Red Outline
        ctx.strokeStyle = `rgba(200, 0, 0, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if ((exp as any).type === 'blood_pool') {
        // Blood Pool - Pulsating red circle
        const lifeRatio = exp.stage / BLOOD_POOL_DURATION; // 1.0 -> 0.0
        const alpha = lifeRatio < 0.2 ? lifeRatio * 5 : 0.8; // Fade out at end
        const pulse = 1 + Math.sin(Date.now() / 200) * 0.1;

        // Bigger pools as requested
        const sizeMult = 1.5;

        ctx.fillStyle = `rgba(139, 0, 0, ${alpha})`; // Dark Red
        ctx.beginPath();
        ctx.ellipse(exp.x, exp.y, 16 * pulse * sizeMult, 12 * pulse * sizeMult, 0, 0, Math.PI * 2);
        ctx.fill();

        // Inner brighter pool
        ctx.fillStyle = `rgba(200, 0, 0, ${alpha})`;
        ctx.beginPath();
        ctx.ellipse(exp.x, exp.y, 10 * pulse * sizeMult, 7 * pulse * sizeMult, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if ((exp as any).type === 'big_blood_pool') {
        // BIG Blood Pool (Phase 2 Ultimate)
        const lifeRatio = exp.stage / BLOODSEEKER_BIG_POOL_DURATION;
        const alpha = lifeRatio < 0.1 ? lifeRatio * 8 : 0.6; // Fade out at end, base opacity 0.6
        const pulse = 1 + Math.sin(Date.now() / 300) * 0.05;

        const radius = BLOODSEEKER_BIG_POOL_RADIUS * pulse;

        // Dark Maroon Outer
        ctx.fillStyle = `rgba(60, 0, 0, ${alpha})`;
        ctx.beginPath();
        ctx.arc(exp.x, exp.y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Inner swirling
        ctx.fillStyle = `rgba(100, 0, 0, ${alpha * 0.8})`;
        ctx.beginPath();
        ctx.arc(exp.x, exp.y, radius * 0.8, 0, Math.PI * 2);
        ctx.fill();

        // Bubbles
        if (Math.random() > 0.5) {
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * radius * 0.8;
          const bx = exp.x + Math.cos(angle) * dist;
          const by = exp.y + Math.sin(angle) * dist;
          ctx.fillStyle = `rgba(200, 50, 50, ${alpha})`;
          ctx.beginPath();
          ctx.arc(bx, by, Math.random() * 8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if ((exp as any).type === 'venom_pool') {
        // Lingering toxic puddle
        const lifeRatio = exp.stage / VENOM_POOL_DURATION;
        const alpha = lifeRatio < 0.25 ? lifeRatio * 4 : 0.75;
        const pulse = 1 + Math.sin(Date.now() / 180 + exp.x * 0.05) * 0.08;
        const radius = VENOM_POOL_RADIUS * pulse;

        ctx.save();
        ctx.fillStyle = `rgba(40, 160, 30, ${alpha * 0.65})`;
        ctx.beginPath();
        ctx.arc(exp.x, exp.y, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(166, 255, 60, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(exp.x, exp.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Bubbles
        ctx.fillStyle = `rgba(120, 255, 40, ${alpha * 0.6})`;
        const bubbleTime = Date.now() / 300;
        for (let i = 0; i < 4; i++) {
          const angle = i * 1.7 + bubbleTime + exp.x * 0.01;
          const dist = radius * 0.5;
          const bx = exp.x + Math.cos(angle) * dist;
          const by = exp.y + Math.sin(angle) * dist;
          ctx.beginPath();
          ctx.arc(bx, by, 2 + Math.sin(bubbleTime * 2 + i) * 1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if ((exp as any).type === 'fire') {
        // Fire Particles (Sally)
        const alpha = exp.stage / 30;
        // Gradient from Yellow -> Orange -> Red
        const lifeRatio = exp.stage / 30; // 1.0 -> 0.0
        if (lifeRatio > 0.7) ctx.fillStyle = `rgba(255, 255, 0, ${alpha})`; // Yellow
        else if (lifeRatio > 0.3) ctx.fillStyle = `rgba(255, 140, 0, ${alpha})`; // Orange
        else ctx.fillStyle = `rgba(255, 0, 0, ${alpha})`; // Red

        const size = (30 - exp.stage) / 3 + 2;
        ctx.beginPath();
        ctx.arc(exp.x, exp.y, Math.max(0, size), 0, Math.PI * 2);
        ctx.fill();
      } else if ((exp as any).type === 'glitch') {
        // Glitch Rectangles
        ctx.fillStyle = (exp as any).color || '#00FF00';
        const size = (exp.stage / 5) * 20; // Scale with life
        ctx.fillRect(exp.x, exp.y, size, size / 4);
      } else if ((exp as any).type === 'impact') {
        // Big impact explosion
        ctx.fillStyle = `rgba(50, 20, 0, ${exp.stage / 15})`;
        const size = (20 - exp.stage) * 8;
        ctx.beginPath();
        ctx.arc(exp.x, exp.y, Math.max(0, size), 0, Math.PI * 2);
        ctx.fill();
      } else if ((exp as any).type === 'laser_trace') {
        // Laser Trace (Fading Red Line)
        const alpha = exp.stage / SALLY_LASER_TRACE_DURATION;
        const cx = exp.x;
        const cy = exp.y;
        const length = 1000;
        const angle = (exp as any).angle || 0;
        const lx = cx + Math.cos(angle) * length;
        const ly = cy + Math.sin(angle) * length;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(lx, ly);
        ctx.lineWidth = SALLY_LASER_WIDTH;
        ctx.strokeStyle = `rgba(255, 0, 0, ${alpha * 0.5})`; // Fading Red
        ctx.stroke();

        // Core
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(lx, ly);
        ctx.lineWidth = 2;
        ctx.strokeStyle = `rgba(255, 100, 100, ${alpha * 0.8})`;
        ctx.stroke();
        ctx.restore();
      } else {
        // Generic Explosion Square fallback
        ctx.fillStyle = `rgba(255, 69, 0, ${exp.stage / 10})`;
        const center = { x: exp.x + 14, y: exp.y + 14 };
        const size = (10 - exp.stage) * 4;
        ctx.fillRect(center.x - size / 2, center.y - size / 2, size, size);
        ctx.fillStyle = `rgba(255, 255, 0, ${exp.stage / 10})`;
        const innerSize = size / 2;
        ctx.fillRect(center.x - innerSize / 2, center.y - innerSize / 2, innerSize, innerSize);
      }
    });

    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        if (mapRef.current[y][x] === TileType.GRASS) {
          const px = x * TILE_SIZE;
          const py = y * TILE_SIZE;
          ctx.fillStyle = `rgba(0, 100, 0, 0.7)`;
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        }
      }
    }

    const boss = enemiesRef.current.find((e) => e.type === 'boss');

    // Draw Boss HUD if Boss Exists and is Active (Fighting)
    if (boss && boss.introState === 'FIGHT') {
      // Bar dimensions
      const barWidth = CANVAS_WIDTH * 0.6;
      const barHeight = 16;
      const barX = (CANVAS_WIDTH - barWidth) / 2;
      const barY = 30; // Top of screen

      // Determine Color based on Phase
      let fillColor = '#8B0000';
      const time = Date.now();

      if (boss.id === 'SALLY') {
        switch (boss.phase) {
          case 1:
            fillColor = '#8B0000';
            break;
          case 2: // Petrified
            fillColor = '#78909C'; // Stone Blue-Grey
            // Slow pulse to white
            const p2 = (Math.sin(time * 0.005) + 1) / 2; // 0 to 1
            fillColor = blendColors('#78909C', '#B0BEC5', p2 * 0.5);
            break;
          case 3: // Laser (Purple)
            fillColor = '#800080';
            // Fast Pulse
            const p3 = (Math.sin(time * 0.015) + 1) / 2;
            fillColor = blendColors('#800080', '#FF00FF', p3 * 0.7);
            break;
          case 4: // Frenzy (Red/Black)
            // Strobe
            fillColor = Math.floor(time / 50) % 2 === 0 ? '#FF0000' : '#220000';
            break;
          default:
            fillColor = '#8B0000';
        }
      } else if (boss.id === 'BLOODSEEKER') {
        const hpRatio = boss.hp / boss.maxHp;
        // Pulse faster when low HP
        const pulseSpeed = 200 + hpRatio * 800;
        const isRed = Math.floor(time / pulseSpeed) % 2 === 0;
        fillColor = isRed ? '#8B0000' : '#FF0000';
      } else if (boss.id === 'VENOM') {
        const isPhase2 = boss.venomPhase === 2 || boss.hp <= boss.maxHp / 2;
        const pulseSpeed = isPhase2 ? 160 : 360;
        const bright = Math.floor(time / pulseSpeed) % 2 === 0;
        fillColor = isPhase2 ? (bright ? '#A6FF00' : '#39FF14') : bright ? '#2E8B57' : '#39FF14';
      } else if (boss.id === 'PUDGE') {
        const isPhase2 = boss.pudgePhase === 2 || boss.hp <= boss.maxHp / 2;
        const pulseSpeed = isPhase2 ? 140 : 380;
        const bright = Math.floor(time / pulseSpeed) % 2 === 0;
        fillColor = isPhase2 ? (bright ? '#B6FF3B' : '#FF4500') : bright ? '#7CFC00' : '#556B2F';
      } else {
        // Juggernaut
        const isEnraged = boss.hp <= boss.maxHp / 2;
        fillColor = isEnraged ? '#FF4500' : '#8B0000';
      }

      // Override for generic defense buff (if not phase 2 sally which covers it)
      if (boss.defenseBuffTimer && boss.defenseBuffTimer > 0 && boss.phase !== 2) {
        fillColor = '#555555';
      }

      // Draw Health Bar Background
      ctx.fillStyle = '#000000';
      ctx.fillRect(barX, barY, barWidth, barHeight);

      // Draw Health Bar Fill
      const hpPercent = Math.max(0, boss.hp / boss.maxHp);
      ctx.fillStyle = fillColor;
      ctx.fillRect(barX + 2, barY + 2, (barWidth - 4) * hpPercent, barHeight - 4);

      // Draw Border
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(barX, barY, barWidth, barHeight);

      // Draw Boss Name
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      let bossName = 'JUGGERNAUT';
      if (boss.id === 'SALLY') bossName = 'MEDUSA';
      else if (boss.id === 'BLOODSEEKER') bossName = 'BLOODSEEKER';
      else if (boss.id === 'VENOM') bossName = 'VENOM';
      else if (boss.id === 'PUDGE') bossName = 'PUDGE';

      ctx.fillText(bossName, CANVAS_WIDTH / 2, barY - 10);
    }
  }, [gameState]);

  useEffect(() => {
    let animationId: number;
    const loop = () => {
      update();
      draw();
      animationId = window.requestAnimationFrame(loop);
    };

    if (gameState === GameState.PLAYING || gameState === GameState.GAME_OVER || gameState === GameState.VICTORY) {
      loop();
    } else {
      draw(); // Draw once for menu background
    }

    return () => window.cancelAnimationFrame(animationId);
  }, [update, draw, gameState]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="block bg-black image-pixelated"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};

export default GameCanvas;
