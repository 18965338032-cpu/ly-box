export enum GameState {
  BOOTING = 'BOOTING',
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export enum SystemState {
  OFF = 'OFF',
  BOOT_LOGO = 'BOOT_LOGO',
  XMB = 'XMB',
  GAME_BOOT = 'GAME_BOOT',
  GAME_RUNNING = 'GAME_RUNNING',
}

export enum PlayerAction {
  IDLE = 'IDLE',
  WALK_FORWARD = 'WALK_FORWARD',
  WALK_BACKWARD = 'WALK_BACKWARD',
  JUMP = 'JUMP',
  CROUCH = 'CROUCH',
  PUNCH = 'PUNCH',
  KICK = 'KICK',
  BLOCK = 'BLOCK',
  HIT = 'HIT',
  KO = 'KO',
  WIN = 'WIN',
}

export interface EntityState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  direction: 1 | -1; // 1 = facing right, -1 = facing left
  action: PlayerAction;
  actionFrame: number;
  isGrounded: boolean;
  width: number;
  height: number;
}

export interface ButtonState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  triangle: boolean; // Kick
  circle: boolean; // Special
  cross: boolean; // Jump
  square: boolean; // Punch
  start: boolean;
  select: boolean;
}