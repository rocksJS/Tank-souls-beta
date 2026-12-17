import { TileType } from './types';

export const TILE_SIZE = 32;
export const GRID_WIDTH = 26; // Widened from 13
export const GRID_HEIGHT = 20; // Increased from 13 to make the game taller
export const CANVAS_WIDTH = GRID_WIDTH * TILE_SIZE;
export const CANVAS_HEIGHT = GRID_HEIGHT * TILE_SIZE;

export const PLAYER_SPEED = 2;
export const ENEMY_SPEED = 0.375;
// Атакспид ахахаха. ( attack speed)

// Поменял геймплей одним обновлением.

// можно сделать как настройку easy / realistic hard
export const PLAYER_BULLET_SPEED = 33.75;
export const ENEMY_BULLET_SPEED = 33.25;
export const TANK_SIZE = 28;
export const BULLET_SIZE = 4;
export const SHOOT_COOLDOWN = 30;

// Player Constants
export const PLAYER_MAX_HP = 3;

// Boss Constants
export const BOSS_SIZE = 48; // Bigger tank
export const BOSS_HP = 30;
export const BOSS_SPEED = 0.45; // Increased by 20% (0.375 * 1.2)
export const BOSS_SHOOT_COOLDOWN = 80; // Increased fire rate by another 50% (120 / 1.5)
// Updated: Boss bullet speed equals Player movement speed
export const BOSS_BULLET_SPEED = PLAYER_SPEED;

// Sally Boss (Level 3) - Formerly Prophet
export const SALLY_SIZE = TANK_SIZE * 3.5; // ~98
export const SALLY_HP = 30; // REDUCED BY 50% (was 60)
export const SALLY_SPEED = 0.5;
export const SALLY_BULLET_SPEED = BOSS_BULLET_SPEED * 0.85; // Reduced by 15%
export const SALLY_SNAKE_BULLET_SPEED = SALLY_BULLET_SPEED * 0.5; // 50% of normal bullet

// Bloodseeker Boss (Level 4)
export const BLOODSEEKER_HP = 40;
export const BLOODSEEKER_SIZE = 40;
export const BLOODSEEKER_BASE_SPEED = 1.0;
export const BLOODSEEKER_MAX_SPEED = 3.5; // Very fast when low HP
export const BLOOD_POOL_DURATION = 150; // Reduced to 2.5 seconds (60fps * 2.5) -> Then explodes
export const BLOOD_POOL_DROP_RATE = 40;
export const BLOODSEEKER_BITE_RANGE = 180; // Doubled (was 90)
export const BLOODSEEKER_PRE_BITE_DURATION = 72; // 1.2s
export const BLOODSEEKER_BITE_DURATION = 20; // Lunge duration
export const BLOODSEEKER_BITE_COOLDOWN = 90; // Reduced to 1.5 seconds (was 330)
export const BLOODSEEKER_DRIFT_DURATION = 90; // 1.5 seconds inertia
export const BLOODSEEKER_RETREAT_DURATION = 20; // 0.33s retreat
export const BLOODSEEKER_HUNT_RADIUS = 160; // Distance to maintain while circling
export const BLOODSEEKER_WIRE_TOLERANCE = 120; // 2 seconds allowed in wire before rage
export const BLOODSEEKER_RAGE_DURATION = 240; // 4 seconds speed buff
export const BLOODSEEKER_MISSILE_SPEED = PLAYER_BULLET_SPEED / 1.5; // 1.5x slower than player bullet
export const BLOODSEEKER_BIG_POOL_DURATION = 300; // 5 seconds
export const BLOODSEEKER_BIG_POOL_COOLDOWN = 480; // 8 seconds
export const BLOODSEEKER_BIG_POOL_RADIUS = 240; // 10x standard ~24 radius
export const BLOODSEEKER_TENTACLE_COUNT = 5;
export const BLOODSEEKER_TENTACLE_MAX_LENGTH = 100; // ~3 blocks

// Venom Boss (Level 5)
export const VENOM_SIZE = TANK_SIZE * 3.5; // ~98
export const VENOM_HP = 30; // REDUCED BY 50% (was 60)
export const VENOM_SPEED = 0.5;
export const VENOM_BULLET_SPEED = BOSS_BULLET_SPEED * 0.85; // Reduced by 15%
export const VENOM_BULLET_SIZE = BULLET_SIZE + 2;
// Overall attack speed reduced by 15% (cooldowns are stretched by 1 / 0.85)
export const VENOM_ATTACK_SPEED_MULT = 0.85;
export const VENOM_SHOOT_COOLDOWN = Math.round(100 / VENOM_ATTACK_SPEED_MULT); // ~118
export const VENOM_PHASE2_SHOOT_COOLDOWN = Math.round(65 / VENOM_ATTACK_SPEED_MULT); // ~76
export const VENOM_SPREAD_COUNT = 5;
export const VENOM_PHASE2_EXTRA_SHOTS = 2;
export const VENOM_SPREAD_STEP = Math.PI / 12; // 15 degrees between shots
export const VENOM_RING_COUNT = 12;
export const VENOM_RING_COOLDOWN = Math.round(150 / VENOM_ATTACK_SPEED_MULT); // ~176
export const VENOM_POOL_DURATION = 180; // 3 seconds
export const VENOM_POOL_DROP_RATE = Math.round(140 / VENOM_ATTACK_SPEED_MULT); // ~165
export const VENOM_POOL_RADIUS = 36;
export const VENOM_PHASE2_SPEED_MULT = 1.5;
// Phase 2 chaotic movement (random directions, speed bursts and feints)
export const VENOM_CHAOS_MIN_INTERVAL = 18;
export const VENOM_CHAOS_MAX_INTERVAL = 50;
export const VENOM_CHAOS_SPEED_MIN = 0.8;
export const VENOM_CHAOS_SPEED_MAX = 2.0;
export const VENOM_CHAOS_DASH_SPEED_MIN = 2.2;
export const VENOM_CHAOS_DASH_SPEED_MAX = 2.7;
export const VENOM_CHAOS_DASH_CHANCE = 0.3;
export const VENOM_CHAOS_AIM_CHANCE = 0.25;
// Phase 2 Black Hole event (every 15 seconds)
export const VENOM_BLACKHOLE_INTERVAL = 15 * 60; // 15 seconds at 60 FPS
export const VENOM_BLACKHOLE_CAPTURE_DURATION = 45; // 0.75s to pull projectiles into orbit
export const VENOM_BLACKHOLE_ORBIT_DURATION = 135; // 2.25s orbiting before launch
export const VENOM_BLACKHOLE_ORBIT_RADIUS = 82;
export const VENOM_BLACKHOLE_ORBIT_SPEED = 0.075; // Radians per frame
export const VENOM_BLACKHOLE_LAUNCH_TURN_RATE = 0.055; // Curved flight steering speed
export const VENOM_BLACKHOLE_LAUNCH_ARC_OFFSET = 1.05; // Initial curve offset in radians
export const VENOM_BLACKHOLE_LAUNCH_STAGGER = 2; // Frames between each projectile launch

// Pudge Tank Boss (Level 6) - Butcher tank with Meat Hook, Rot and Dismember
export const PUDGE_SIZE = 88;
export const PUDGE_HP = 50;
export const PUDGE_SPEED = 0.55;
export const PUDGE_PHASE2_SPEED_MULT = 1.45;
// Meat Hook
export const PUDGE_HOOK_COOLDOWN = 170;
export const PUDGE_PHASE2_HOOK_COOLDOWN = 115;
export const PUDGE_HOOK_WINDUP = 48;
export const PUDGE_PHASE2_HOOK_WINDUP = 32;
export const PUDGE_HOOK_SPEED = 12;
export const PUDGE_HOOK_RETRACT_SPEED = 20;
export const PUDGE_HOOK_MAX_LENGTH = 430;
export const PUDGE_PHASE2_HOOK_MAX_LENGTH = 540;
export const PUDGE_HOOK_HIT_RADIUS = 12;
export const PUDGE_HOOK_PULL_DURATION = 22; // frames to drag the player in
export const PUDGE_HOOK_INVULN = 55; // grace frames after hook connects
// Rot (toxic aura around the tank)
export const PUDGE_ROT_RADIUS = 76;
export const PUDGE_PHASE2_ROT_RADIUS = 98;
export const PUDGE_ROT_SLOW_MULT = 0.65;
// Dismember (close-range grinder bite)
export const PUDGE_DISMEMBER_RANGE = 104; // center-to-center trigger distance
export const PUDGE_DISMEMBER_RADIUS = 116;
export const PUDGE_PHASE2_DISMEMBER_RADIUS = 136;
export const PUDGE_DISMEMBER_WINDUP = 40;
export const PUDGE_PHASE2_DISMEMBER_WINDUP = 28;
export const PUDGE_DISMEMBER_BITE_DURATION = 14;
export const PUDGE_DISMEMBER_COOLDOWN = 150;
export const PUDGE_PHASE2_DISMEMBER_COOLDOWN = 105;
export const PUDGE_DISMEMBER_KNOCKBACK = 88;
// Phase 2 toxic nova
export const PUDGE_NOVA_COOLDOWN = 260;
export const PUDGE_NOVA_BULLET_COUNT = 10;
export const PUDGE_NOVA_BULLET_SPEED = 2.2;
export const PUDGE_NOVA_BULLET_SIZE = 6;

// Boss Phase 2 - Glasscannon Ability
export const GLASSCANNON_COOLDOWN = 12 * 60; // 12 seconds * 60 FPS
export const GLASSCANNON_SIZE = BULLET_SIZE * 3;
export const GLASSCANNON_SPEED_FACTOR = 0.5; // 50% of owner's bullet speed
export const BOSS_RAGE_SPEED_MULT = 3.0; // 3x speed in rage mode dashes

// Sally Mechanics
export const SALLY_AWAKEN_DURATION = 240; // 4 seconds (60fps)
export const SALLY_PETRIFY_DURATION = 480; // 8 seconds (60fps) - Phase 2
export const SALLY_PHASE_4_BASE_SPEED = 4.0;
export const SALLY_BACKSTAB_DURATION = 300; // 5 seconds stun (was 120/2s)
export const SALLY_BACKSTAB_COOLDOWN = 600; // 10 seconds cooldown (5s stun + 5s immunity)

// Sally Laser Ability
export const SALLY_LASER_COOLDOWN = 180; // 3 seconds between cycles
export const SALLY_PRE_CHARGE = 6; // 0.1 seconds
export const SALLY_CHARGE = 78; // 1.3 seconds
export const SALLY_LASER_DURATION = 30; // 0.5 seconds firing
export const SALLY_LASER_WIDTH = 16;
export const SALLY_LASER_TRACE_DURATION = 120; // 2 seconds

// Sally Shotgun Ability
export const SALLY_SHOTGUN_BURST_DELAY = 12; // 0.2 seconds between bursts
export const SALLY_SHOTGUN_BULLET_COUNT = 15; // REDUCED BY 25% (was 20)

// Sally Phase 2 Moon Disc
export const SALLY_MOON_DISC_SPEED = 2.1; // Reduced by 40% (was 3.5)
export const SALLY_MOON_DISC_COOLDOWN = 90; // 1.5 seconds
export const SALLY_MOON_DISC_SIZE = 8;
export const SALLY_MOON_DISC_BOUNCES = 2; // Bounces 2 times then disappears

export const COLORS = {
  BACKGROUND: '#000000',
  BRICK: '#808080', // Gray Stone/Brick
  STEEL: '#888888', // Old steel
  WATER: '#0044CC',
  GRASS: '#006400',
  BASE: '#DAA520', // Golden
  PLAYER: '#FFD700', // Gold (Chosen Undead)
  ENEMY: '#A9A9A9', // Silver/Hollows
  BOSS: '#8B0000', // Dark Red
  BOSS_DETAIL: '#FF0000',
  BULLET: '#FFFFFF',
  WIRE: '#CCCCCC', // Light gray for wire
};

// Level 0: Infinity Generation Mode
// Эксперимент. Я подумал сделать инфинити генерацию мира, сейчас попробую.
// При выборе уровня - выбираем номер уровня в массиве LEVELS

// Мне впадлу разбираться где менять number на number | string, там где-то вылетает ошибка, поэтому
// я решил исправить нолик на мод на бесконечную генерацию.

// Функция генерации рандомной карты.

export const generateRandomMap = () => {
  console.log('Map generated');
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
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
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
};

const LEVEL_0 = [
  // Top section (filled cavity)
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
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

// Level 1: Standard layout (Extended height)
const LEVEL_1 = [
  // Top section (filled cavity)
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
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

// Helper to create empty row filled with value
const row = (val: number) => Array(GRID_WIDTH).fill(val);
// Helper to create pillar row: fog everywhere except pillars at 4,5 and 20,21
const pillarRow = (val: number, pillarVal: number) => {
  const r = Array(GRID_WIDTH).fill(val);
  r[4] = pillarVal;
  r[5] = pillarVal;
  r[20] = pillarVal;
  r[21] = pillarVal;
  return r;
};

// Level 2: Boss Arena with Fog Blocks
// Rows 0-15 filled with Fog (11) where empty, covering top AND bottom pillars
const LEVEL_2 = [
  row(11),
  row(11),
  pillarRow(11, 2),
  pillarRow(11, 2),
  row(11),
  row(11),
  row(11),
  row(11),
  row(11),
  row(11),
  row(11),
  row(11),
  row(11),
  row(11),
  row(11),
  row(11),
  pillarRow(11, 2),
  pillarRow(11, 2),
  row(0),
  row(0), // Removed Fog from bottom 2 rows
];

// Level 3: Sally Arena (Filled with Fog for intro, except bottom)
const LEVEL_3 = [];
for (let y = 0; y < GRID_HEIGHT; y++) {
  if (y >= GRID_HEIGHT - 2) {
    LEVEL_3.push(row(0)); // Removed Fog from bottom 2 rows
  } else {
    LEVEL_3.push(row(11)); // Filled with FOG (11)
  }
}

// Level 4: Barbed Wire Arena (Wire on sides, 4 Steel pillars in center)
const LEVEL_4 = [];
const WIRE = 12;
const STEEL = 2;
const FOG = 11;

for (let y = 0; y < GRID_HEIGHT; y++) {
  const r = Array(GRID_WIDTH).fill(FOG); // Start with FOG

  // Wire on sides (Outer Walls)
  r[0] = WIRE;
  r[GRID_WIDTH - 1] = WIRE;

  // Clear Fog at bottom for player spawn area
  if (y >= GRID_HEIGHT - 2) {
    for (let x = 1; x < GRID_WIDTH - 1; x++) {
      r[x] = 0;
    }
  }

  // 4 Central Pillars (Steel 2x2 blocks)
  // Pillar X: 10,11 and 14,15
  if (y === 7 || y === 8 || y === 12 || y === 13) {
    r[10] = STEEL;
    r[11] = STEEL;
    r[14] = STEEL;
    r[15] = STEEL;

    // Add Wire Traps Flanking the Pillars (For baiting)
    // Left of Left Pillar
    r[7] = WIRE;
    // Right of Right Pillar
    r[18] = WIRE;
  }

  // Добавляем еще 2 блока из металла симметрично
  if (y === 15) {
    r[8] = STEEL;
    r[17] = STEEL;
  }

  LEVEL_4.push(r);
}

const LEVEL_5 = [];
for (let y = 0; y < GRID_HEIGHT; y++) {
  if (y >= GRID_HEIGHT - 2) {
    LEVEL_5.push(row(0)); // Removed Fog from bottom 2 rows
  } else {
    LEVEL_5.push(row(11)); // Filled with FOG (11)
  }
}

// Level 6: Pudge Butcher Arena
// Fog-covered slaughterhouse arena with steel pillars and destructible brick cover.
const LEVEL_6 = [];
for (let y = 0; y < GRID_HEIGHT; y++) {
  const r = Array(GRID_WIDTH).fill(FOG);

  // Clear Fog at bottom for player spawn area
  if (y >= GRID_HEIGHT - 2) {
    for (let x = 0; x < GRID_WIDTH; x++) r[x] = 0;
  }

  // Outer steel pillars
  if (y === 5 || y === 6 || y === 13 || y === 14) {
    r[3] = STEEL;
    r[4] = STEEL;
    r[21] = STEEL;
    r[22] = STEEL;
  }

  // Central steel pillars (leave wide lanes on both sides and in the center)
  if (y === 10 || y === 11) {
  }

  // Destructible brick stacks near the bottom corners
  if (y === 16 || y === 17) {
    r[6] = 1;
    r[7] = 1;
    r[18] = 1;
    r[19] = 1;
  }

  LEVEL_6.push(r);
}

// Это карта, нолики - воздух, единички это кирпичи.

export const LEVELS = [LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4, LEVEL_5, LEVEL_6, LEVEL_0]; // Infinity Generation Mode is always LAST

export function getLastItemInArray<T>(arr: T[]): T | undefined {
  return arr.length ? arr[arr.length - 1] : undefined;
}

// Для тех кто спрашивает трашивает почему ЛЕВЕЛ_0 в конце - массив подтягивается по порядку отсюда.
