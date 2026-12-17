import {
  GRID_WIDTH,
  TILE_SIZE,
  VENOM_HP,
  VENOM_SIZE,
  VENOM_SPEED,
  PUDGE_HP,
  PUDGE_SIZE,
  PUDGE_SPEED,
  PUDGE_HOOK_COOLDOWN,
} from '@/constants';
import { Direction, Tank } from '@/types';

export const VENOM: Tank = {
  x: (GRID_WIDTH / 2) * TILE_SIZE - VENOM_SIZE / 2,
  y: TILE_SIZE * 2, // Starts at landing spot
  width: VENOM_SIZE,
  height: VENOM_SIZE,
  direction: Direction.DOWN,
  speed: VENOM_SPEED,
  id: 'VENOM',
  type: 'boss',
  isDead: false,

  // это не интерфейс, это буквальный босс в данный момент, при отрисовке - хп берутся именно отсюда.
  // кто скажет что так не делается тому в рот дам, ибо этот интерфейс бы нигде более не использовался бы.

  // 08.04.2026 ща буду доделывать движок

  hp: VENOM_HP,
  maxHp: VENOM_HP,
  // основные параметры
  cooldown: 60,
  introState: 'DORMANT', // Waiting for fog clear спящий мод
  introOffsetY: 0,
  introTimer: 0,
  // Venom Mechanics
  venomPhase: 1,
  venomPoolTimer: 0,
  venomBurstTimer: 0,
  venomMoveTimer: 0,
  venomMoveVx: 0,
  venomMoveVy: 0,
  venomEventTimer: 0,
  venomEventActive: false,
  venomEventElapsed: 0,
};

export const PUDGE: Tank = {
  x: (GRID_WIDTH / 2) * TILE_SIZE - PUDGE_SIZE / 2,
  y: TILE_SIZE * 2,
  width: PUDGE_SIZE,
  height: PUDGE_SIZE,
  direction: Direction.DOWN,
  speed: PUDGE_SPEED,
  id: 'PUDGE',
  type: 'boss',
  isDead: false,
  hp: PUDGE_HP,
  maxHp: PUDGE_HP,
  cooldown: 0,
  introState: 'DORMANT',
  introOffsetY: 0,
  introTimer: 0,
  // Pudge Tank Mechanics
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
};
